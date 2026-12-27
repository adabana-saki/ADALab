'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BATTLE_PING_INTERVAL_MS,
  CONNECTION_LOST_MESSAGE,
  battleErrorMessage,
  closeSocket,
  setBattleConnection,
  watchSocket,
} from './battleSocket';
import { getDeviceId } from './useDeviceId';
import { CpuRoom } from '@/lib/cpu-room';
import type { CpuLevel, CreateCpu } from '@/lib/arcade-cpu';

/**
 * 共通の対戦の土台（workers/tetris-battle/src/framework/BattleRoom.ts）につなぐフック。
 * 部屋の作成・参加・クイックマッチ・準備・カウントダウン・制限時間・決着をここで扱い、
 * ゲーム固有のメッセージ（相手の盤面など）は onMessage でそのまま渡す。
 * CPU 対戦（startCpu）はサーバーにつながず、同じ形のメッセージを lib/cpu-room.ts から受け取る。
 */

const WORKER_URL = process.env.NEXT_PUBLIC_BATTLE_WORKER_URL || 'https://tetris-battle.info-adalabtech.workers.dev';

export type BattleStatus = 'idle' | 'connecting' | 'queueing' | 'waiting' | 'countdown' | 'playing' | 'finished' | 'disconnected';

export interface BattlePlayer {
  id: string;
  nickname: string;
  isReady: boolean;
}

export type BattleResultRow = { id: string; nickname: string; score: number } & Record<string, unknown>;

export interface BattleResult {
  winner: string;
  winnerNickname: string;
  reason: 'time_up' | 'all_finished' | 'decided' | 'opponent_quit';
  results: BattleResultRow[];
}

export interface GameStart {
  seed: number;
  timeLimit: number;
  [key: string]: unknown;
}

type Msg = { type: string } & Record<string, unknown>;

interface Options {
  /** URL の名前（例: '2048-tetris'） */
  game: string;
  /** CPU 対戦の制限時間（秒）。人との対戦はサーバーが決める */
  cpuTimeLimit: number;
  createCpu: CreateCpu;
  onGameStart?: (start: GameStart) => void;
  /** 共通以外のメッセージ（opponent_state など）。fromMe は自分自身について届いた知らせか */
  onMessage?: (msg: Msg, fromMe: boolean) => void;
  onGameEnd?: (result: BattleResult) => void;
}

export function useArcadeBattle({ game, cpuTimeLimit, createCpu, onGameStart, onMessage, onGameEnd }: Options) {
  const [status, setStatus] = useState<BattleStatus>('idle');
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [players, setPlayers] = useState<BattlePlayer[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [result, setResult] = useState<BattleResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selfUnstable, setSelfUnstable] = useState(false);
  const [opponentUnstable, setOpponentUnstable] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const pingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** 「やめる」の後に、待っていた返事で部屋に入ってしまわないための番号 */
  const queueRun = useRef(0);
  const cpuRef = useRef<CpuRoom | null>(null);
  const stopWatchRef = useRef<(() => void) | null>(null);
  const handlers = useRef({ onGameStart, onMessage, onGameEnd });
  const myIdRef = useRef<string | null>(null);
  handlers.current = { onGameStart, onMessage, onGameEnd };

  // 画面上部の「通信が不安定」の表示
  useEffect(() => {
    setBattleConnection({ selfUnstable, opponentUnstable });
  }, [selfUnstable, opponentUnstable]);
  useEffect(() => () => setBattleConnection({ selfUnstable: false, opponentUnstable: false }), []);

  const cleanup = useCallback(() => {
    queueRun.current++;
    cpuRef.current?.close();
    cpuRef.current = null;
    if (pingRef.current) clearInterval(pingRef.current);
    if (pollRef.current) clearTimeout(pollRef.current);
    pingRef.current = null;
    pollRef.current = null;
    stopWatchRef.current?.();
    stopWatchRef.current = null;
    closeSocket(wsRef.current);
    wsRef.current = null;
    setSelfUnstable(false);
    setOpponentUnstable(false);
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const send = useCallback((msg: Msg) => {
    if (cpuRef.current) {
      cpuRef.current.receive(msg);
      return;
    }
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  }, []);

  const handle = useCallback((msg: Msg) => {
    switch (msg.type) {
      case 'pong':
        return;
      case 'room_joined':
        setRoomCode((msg.roomCode as string) ?? null);
        setMyId((msg.yourId as string) ?? null);
        myIdRef.current = (msg.yourId as string) ?? null;
        setPlayers((msg.players as BattlePlayer[]) ?? []);
        setStatus('waiting');
        return;
      case 'player_joined':
        setPlayers((p) => [...p.filter((x) => x.id !== msg.id), { id: msg.id as string, nickname: msg.nickname as string, isReady: false }]);
        return;
      case 'player_left':
        setPlayers((p) => p.filter((x) => x.id !== msg.id));
        setOpponentUnstable(false);
        return;
      case 'player_ready':
        setPlayers((p) => p.map((x) => (x.id === msg.id ? { ...x, isReady: msg.isReady as boolean } : x)));
        return;
      case 'player_connection':
        setOpponentUnstable(Boolean(msg.unstable));
        return;
      case 'countdown':
        setCountdown(msg.seconds as number);
        setStatus('countdown');
        return;
      case 'countdown_cancelled':
        setCountdown(null);
        setStatus('waiting');
        return;
      case 'game_start':
        setCountdown(null);
        setResult(null);
        setTimeLeft(msg.timeLimit as number);
        setStatus('playing');
        handlers.current.onGameStart?.(msg as unknown as GameStart);
        return;
      case 'time_update':
        setTimeLeft(msg.remaining as number);
        return;
      case 'game_end': {
        const r = msg as unknown as BattleResult;
        setResult(r);
        setTimeLeft(0);
        setPlayers((p) => p.map((x) => ({ ...x, isReady: false })));
        setStatus('finished');
        handlers.current.onGameEnd?.(r);
        return;
      }
      case 'error':
        setError(battleErrorMessage(msg.message as string));
        return;
      default:
        handlers.current.onMessage?.(msg, typeof msg.id === 'string' && msg.id === myIdRef.current);
    }
  }, []);

  const connect = useCallback(
    (wsUrl: string, first: Msg) => {
      cleanup();
      setStatus('connecting');
      setError(null);
      const ws = new WebSocket(`${WORKER_URL}${wsUrl}`);
      wsRef.current = ws;
      ws.onopen = () => {
        ws.send(JSON.stringify(first));
        pingRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'ping' }));
        }, BATTLE_PING_INTERVAL_MS);
      };
      ws.onmessage = (e) => {
        try {
          handle(JSON.parse(e.data) as Msg);
        } catch {
          // 壊れたメッセージは捨てる
        }
      };
      stopWatchRef.current = watchSocket(ws, {
        onUnstable: setSelfUnstable,
        onDead: () => {
          cleanup();
          setError(CONNECTION_LOST_MESSAGE);
          setStatus('disconnected');
        },
      });
      ws.onerror = () => {
        setError((prev) => prev ?? battleErrorMessage('Connection error'));
        setStatus('disconnected');
      };
      ws.onclose = () => {
        if (pingRef.current) clearInterval(pingRef.current);
        stopWatchRef.current?.();
        stopWatchRef.current = null;
        setSelfUnstable(false);
        setError((prev) => prev ?? CONNECTION_LOST_MESSAGE);
        setStatus('disconnected');
      };
    },
    [cleanup, handle],
  );

  const api = useCallback(
    async (path: string, body: Record<string, unknown>) => {
      const r = await fetch(`${WORKER_URL}/api/battle/${game}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return (await r.json()) as { success?: boolean; matched?: boolean; wsUrl?: string; roomCode?: string; error?: string };
    },
    [game],
  );

  const fail = useCallback((message?: string) => {
    setError(battleErrorMessage(message));
    setStatus('disconnected');
  }, []);

  const createRoom = useCallback(
    async (nickname: string) => {
      setStatus('connecting');
      setError(null);
      try {
        const d = await api('create', { nickname });
        if (!d.success || !d.wsUrl) return fail(d.error || 'Failed to create room');
        connect(d.wsUrl, { type: 'create_room', nickname });
      } catch {
        fail('Failed to create room');
      }
    },
    [api, connect, fail],
  );

  const joinRoom = useCallback(
    async (code: string, nickname: string) => {
      setStatus('connecting');
      setError(null);
      const roomCodeUpper = code.trim().toUpperCase();
      try {
        const d = await api('join', { roomCode: roomCodeUpper });
        if (!d.success || !d.wsUrl) return fail(d.error || 'Failed to join room');
        connect(d.wsUrl, { type: 'join', nickname, roomCode: roomCodeUpper });
      } catch {
        fail('Failed to join room');
      }
    },
    [api, connect, fail],
  );

  const quickMatch = useCallback(
    async (nickname: string) => {
      setStatus('queueing');
      setError(null);
      const playerId = getDeviceId();
      const run = ++queueRun.current;
      const poll = async () => {
        try {
          const d = await api('queue', { nickname, playerId });
          if (run !== queueRun.current) return;
          if (d.matched && d.wsUrl) {
            connect(d.wsUrl, { type: 'join', nickname });
            return;
          }
          if (d.success === false || d.error) return fail(d.error || 'Matchmaking failed');
        } catch {
          // 一時的な失敗は次で取り直す
        }
        if (run !== queueRun.current) return;
        pollRef.current = setTimeout(poll, 1000);
      };
      await poll();
    },
    [api, connect, fail],
  );

  const setReady = useCallback((ready: boolean) => send({ type: ready ? 'ready' : 'unready' }), [send]);

  const startCpu = useCallback(
    (nickname: string, level: CpuLevel) => {
      cleanup();
      setError(null);
      setResult(null);
      const room = new CpuRoom({ nickname, level, timeLimit: cpuTimeLimit, createCpu, emit: handle });
      cpuRef.current = room;
      room.open();
    },
    [cleanup, cpuTimeLimit, createCpu, handle],
  );

  /** 結果画面から待機室に戻る（接続はそのまま）。CPU 対戦はすぐ次を始める */
  const rematch = useCallback(() => {
    setResult(null);
    if (cpuRef.current) {
      cpuRef.current.countdown();
      return;
    }
    setStatus('waiting');
  }, []);

  const leave = useCallback(() => {
    if (status === 'queueing') {
      api('queue/cancel', { playerId: getDeviceId() }).catch(() => {});
    }
    send({ type: 'leave' });
    cleanup();
    setStatus('idle');
    setRoomCode(null);
    setPlayers([]);
    setMyId(null);
    setCountdown(null);
    setTimeLeft(null);
    setResult(null);
    setError(null);
  }, [api, cleanup, send, status]);

  return {
    status,
    roomCode,
    players,
    myId,
    countdown,
    timeLeft,
    result,
    error,
    createRoom,
    joinRoom,
    quickMatch,
    startCpu,
    setReady,
    send,
    rematch,
    leave,
  };
}
