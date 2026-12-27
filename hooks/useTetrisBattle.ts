import { useState, useCallback, useRef, useEffect } from 'react';
import { getDeviceId } from './useDeviceId';
import { TetrisCpuRoom } from '@/lib/tetris-cpu';
import type { CpuLevel } from '@/lib/arcade-cpu';
import type { AttackType } from '@/lib/tetris-battle-rules';
import { BATTLE_PING_INTERVAL_MS, CONNECTION_LOST_MESSAGE, battleErrorMessage, closeSocket, resolveMyId, setBattleConnection, watchSocket } from './battleSocket';

// Types matching the server
export interface PlayerInfo {
  id: string;
  nickname: string;
  isReady: boolean;
}

export interface OpponentState {
  id: string;
  nickname: string;
  field: number[][];
  score: number;
  lines: number;
  level: number;
}

export type GameStatus = 'disconnected' | 'connecting' | 'waiting' | 'countdown' | 'playing' | 'finished';

export type { AttackType };

interface UseTetrisBattleOptions {
  onGameStart?: (seed: number) => void;
  onReceiveGarbage?: (lines: number) => void;
  onOpponentUpdate?: (state: OpponentState) => void;
  onOpponentAttack?: (lines: number, attackType: AttackType) => void;
  onOpponentGameOver?: () => void;
  onGameEnd?: (winnerId: string, winnerNickname: string) => void;
  onError?: (message: string) => void;
}

// Worker URL - will be configured based on environment
const BATTLE_WORKER_URL = process.env.NEXT_PUBLIC_BATTLE_WORKER_URL || 'https://tetris-battle.info-adalabtech.workers.dev';

export function useTetrisBattle(options: UseTetrisBattleOptions = {}) {
  const [gameStatus, setGameStatus] = useState<GameStatus>('disconnected');
  const [roomId, setRoomId] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [players, setPlayers] = useState<PlayerInfo[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [opponent, setOpponent] = useState<OpponentState | null>(null);
  const [pendingGarbage, setPendingGarbage] = useState(0);
  const [winner, setWinner] = useState<{ id: string; nickname: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  /** CPU 対戦の部屋（サーバーにはつながない） */
  const cpuRef = useRef<TetrisCpuRoom | null>(null);
  /** 相手を探しているか。やめたあとに届いた返事で部屋に入らないよう、番号も変える */
  const queueingRef = useRef(false);
  const queueRun = useRef(0);
  // 回線の状態（自分の通信が不安定 / 相手の通信が不安定）
  const stopWatchRef = useRef<(() => void) | null>(null);
  const [connectionUnstable, setConnectionUnstable] = useState(false);
  const [opponentUnstable, setOpponentUnstable] = useState(false);
  useEffect(() => {
    setBattleConnection({ selfUnstable: connectionUnstable, opponentUnstable });
  }, [connectionUnstable, opponentUnstable]);
  useEffect(() => () => setBattleConnection({ selfUnstable: false, opponentUnstable: false }), []);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const optionsRef = useRef(options);
  const gameStatusRef = useRef(gameStatus);
  // handleMessage は接続時の版が使われ続けるので、最新値は ref で参照する
  const playersRef = useRef<PlayerInfo[]>([]);
  const knownNamesRef = useRef<Record<string, string>>({});
  const myPlayerIdRef = useRef<string | null>(null);

  useEffect(() => {
    playersRef.current = players;
    // 退出したプレイヤーの名前も覚えておく（結果画面で「相手」にならないように）
    players.forEach((p) => {
      knownNamesRef.current[p.id] = p.nickname;
    });
  }, [players]);

  useEffect(() => {
    myPlayerIdRef.current = myPlayerId;
  }, [myPlayerId]);

  // Keep refs updated
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => {
    gameStatusRef.current = gameStatus;
  }, [gameStatus]);

  const cleanup = useCallback(() => {
    queueRun.current++;
    if (queueingRef.current) {
      queueingRef.current = false;
      // 待ち行列に名前が残ると、次に来た人が、いない相手と組まされる
      fetch(`${BATTLE_WORKER_URL}/api/battle/queue/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: getDeviceId() }),
        keepalive: true,
      }).catch(() => {});
    }
    cpuRef.current?.close();
    cpuRef.current = null;
    closeSocket(wsRef.current);
    wsRef.current = null;
    stopWatchRef.current?.();
    stopWatchRef.current = null;
    setConnectionUnstable(false);
    setOpponentUnstable(false);
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- サーバーと CPU の部屋から届く、形の違うメッセージ
  const handleData = useCallback((data: any) => {
      switch (data.type) {
        case 'player_connection':
          // サーバーから: 相手の通信が途切れている / 回復した
          setOpponentUnstable(!!data.unstable);
          break;
        case 'room_joined':
          setRoomId(data.roomId);
          setRoomCode(data.roomCode || null);
          setPlayers(data.players);
          setMyPlayerId(resolveMyId(data));
          setGameStatus('waiting');
          break;

        case 'player_joined':
          setPlayers(prev => [...prev, { id: data.id, nickname: data.nickname, isReady: false }]);
          break;

        case 'player_left':
          setOpponentUnstable(false);
          setPlayers(prev => prev.filter(p => p.id !== data.id));
          // 対戦中に相手が抜けたら残った側の勝ち。
          // 旧サーバーはこの場合 game_end を送らず、対戦が終わらなかったためクライアントでも確定させる。
          if (gameStatusRef.current === 'playing' || gameStatusRef.current === 'countdown') {
            const me = myPlayerIdRef.current;
            const self = playersRef.current.find(p => p.id === me);
            setCountdown(null);
            if (gameStatusRef.current === 'playing' && me) {
              gameStatusRef.current = 'finished';
              setGameStatus('finished');
              setWinner({ id: me, nickname: self?.nickname || '' });
              optionsRef.current.onGameEnd?.(me, self?.nickname || '');
            } else {
              gameStatusRef.current = 'waiting';
              setGameStatus('waiting');
            }
          }
          break;

        case 'player_ready':
          setPlayers(prev =>
            prev.map(p => (p.id === data.id ? { ...p, isReady: data.isReady } : p))
          );
          break;

        case 'countdown':
          setCountdown(data.seconds);
          setGameStatus('countdown');
          break;

        case 'game_start':
          setCountdown(null);
          setGameStatus('playing');
          setPendingGarbage(0);
          optionsRef.current.onGameStart?.(data.seed);
          break;

        case 'opponent_update':
          setOpponent({
            id: data.id,
            nickname: knownNamesRef.current[data.id] || '相手',
            field: data.field,
            score: data.score,
            lines: data.lines,
            level: data.level,
          });
          optionsRef.current.onOpponentUpdate?.(data);
          break;

        case 'receive_garbage':
          setPendingGarbage(prev => prev + data.lines);
          optionsRef.current.onReceiveGarbage?.(data.lines);
          break;

        case 'opponent_attacked':
          optionsRef.current.onOpponentAttack?.(data.lines, data.attackType);
          break;

        case 'opponent_game_over':
          optionsRef.current.onOpponentGameOver?.();
          break;

        case 'game_end':
          gameStatusRef.current = 'finished';
          setGameStatus('finished');
          // サーバー側では準備状態がリセットされる（通知はない）ので合わせる
          setPlayers(prev => prev.map(p => ({ ...p, isReady: false })));
          setWinner({ id: data.winner, nickname: data.winnerNickname });
          optionsRef.current.onGameEnd?.(data.winner, data.winnerNickname);
          break;

        case 'error':
          setError(battleErrorMessage(data.message));
          optionsRef.current.onError?.(data.message);
          break;

        case 'pong':
          // Heartbeat response received
          break;
      }
  }, []);

  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      handleData(JSON.parse(event.data));
    } catch (e) {
      console.error('Failed to parse message:', e);
    }
  }, [handleData]);

  const connect = useCallback((wsUrl: string, nickname: string, action: 'create' | 'join', roomCodeToJoin?: string) => {
    cleanup();
    setGameStatus('connecting');
    setError(null);

    const fullUrl = `${BATTLE_WORKER_URL}${wsUrl}`;
    const ws = new WebSocket(fullUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      // Send join/create message
      if (action === 'create') {
        ws.send(JSON.stringify({ type: 'create_room', nickname }));
      } else {
        ws.send(JSON.stringify({ type: 'join', nickname, roomCode: roomCodeToJoin }));
      }

      // Start ping interval
      pingIntervalRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' }));
        }
      }, BATTLE_PING_INTERVAL_MS);
    };

    ws.onmessage = handleMessage;
    stopWatchRef.current = watchSocket(ws, {
      onUnstable: setConnectionUnstable,
      onDead: () => {
        // close が届かないまま通信が途絶えた（回線断など）
        cleanup();
        setError(CONNECTION_LOST_MESSAGE);
        setGameStatus('disconnected');
      },
    });

    ws.onclose = () => {
        stopWatchRef.current?.();
        stopWatchRef.current = null;
        setConnectionUnstable(false);
        setError((prev) => prev ?? CONNECTION_LOST_MESSAGE);
      setGameStatus('disconnected');
      cleanup();
    };

    ws.onerror = () => {
      setError(battleErrorMessage('Connection failed'));
      setGameStatus('disconnected');
    };
  }, [cleanup, handleMessage]);

  // Create a private room
  const createRoom = useCallback(async (nickname: string) => {
    try {
      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname }),
      });

      const data = await response.json();
      if (data.success) {
        connect(data.wsUrl, nickname, 'create');
      } else {
        setError(battleErrorMessage(data.error || 'Failed to create room'));
      }
    } catch (e) {
      setError(battleErrorMessage('Failed to create room'));
    }
  }, [connect]);

  // Join a room by code
  const joinRoom = useCallback(async (roomCodeInput: string, nickname: string) => {
    try {
      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomCode: roomCodeInput, nickname }),
      });

      const data = await response.json();
      if (data.success) {
        connect(data.wsUrl, nickname, 'join', roomCodeInput);
      } else {
        setError(battleErrorMessage(data.error || 'Failed to join room'));
      }
    } catch (e) {
      setError(battleErrorMessage('Failed to join room'));
    }
  }, [connect]);

  // Quick match (random matchmaking)
  const quickMatch = useCallback(async (nickname: string) => {
    setGameStatus('connecting');
    setError(null);
    const run = ++queueRun.current;
    queueingRef.current = true;

    try {
      const playerId = getDeviceId();
      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/queue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, playerId }),
      });

      const data = await response.json();
      if (run !== queueRun.current) return;
      if (data.success) {
        if (data.matched) {
          // Matched! Connect to room
          queueingRef.current = false;
          connect(data.wsUrl, nickname, 'join');
        } else {
          // Still waiting, poll for match
          setGameStatus('waiting');
          pollForMatch(nickname, playerId, run);
        }
      } else {
        queueingRef.current = false;
        setError(battleErrorMessage(data.error || 'Matchmaking failed'));
        setGameStatus('disconnected');
      }
    } catch (e) {
      if (run !== queueRun.current) return;
      queueingRef.current = false;
      setError(battleErrorMessage('Matchmaking failed'));
      setGameStatus('disconnected');
    }
  }, [connect]);

  // Poll for matchmaking result (1秒間隔でポーリング)
  const pollForMatch = useCallback((nickname: string, playerId: string, run: number) => {
    const poll = async () => {
      if (run !== queueRun.current) return;

      try {
        const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/queue`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nickname, playerId }),
        });

        const data = await response.json();
        if (run !== queueRun.current) return;
        if (data.success && data.matched) {
          queueingRef.current = false;
          connect(data.wsUrl, nickname, 'join');
        } else {
          reconnectTimeoutRef.current = setTimeout(poll, 1000);
        }
      } catch (e) {
        if (run === queueRun.current) {
          reconnectTimeoutRef.current = setTimeout(poll, 1000);
        }
      }
    };

    // 最初のポーリングを即座に開始
    reconnectTimeoutRef.current = setTimeout(poll, 500);
  }, [connect]);

  /** CPU と対戦する。サーバーにはつながず、同じ形のメッセージをブラウザの中で受け取る */
  const startCpu = useCallback((nickname: string, level: CpuLevel) => {
    cleanup();
    setError(null);
    setWinner(null);
    setOpponent(null);
    const room = new TetrisCpuRoom(nickname, level, handleData);
    cpuRef.current = room;
    room.open();
  }, [cleanup, handleData]);

  // Send ready status
  const setReady = useCallback((ready: boolean) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: ready ? 'ready' : 'unready' }));
    }
  }, []);

  // Send field update to opponent
  const sendFieldUpdate = useCallback((field: number[][], score: number, lines: number, level: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN && gameStatus === 'playing') {
      wsRef.current.send(JSON.stringify({
        type: 'field_update',
        field,
        score,
        lines,
        level,
      }));
    }
  }, [gameStatus]);

  // Send attack to opponent
  const sendAttack = useCallback((attackType: AttackType, combo: number, b2b: boolean) => {
    cpuRef.current?.attack(attackType, combo, b2b);
    if (wsRef.current?.readyState === WebSocket.OPEN && gameStatus === 'playing') {
      wsRef.current.send(JSON.stringify({
        type: 'attack',
        attackType,
        combo,
        b2b,
      }));
    }
  }, [gameStatus]);

  // Consume pending garbage。landed は、相殺ではなく盤面に積まれたとき。
  // 伝えないと、送る側が「まだ受けていない分」と数え続けて、次の攻撃がその分だけ消える
  const consumeGarbage = useCallback((lines: number, landed: boolean) => {
    setPendingGarbage(prev => Math.max(0, prev - lines));
    if (!landed) return;
    cpuRef.current?.landed(lines);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'receive_garbage_done', lines }));
    }
  }, []);

  // Send game over
  const sendGameOver = useCallback(() => {
    cpuRef.current?.gameOver();
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'game_over' }));
    }
  }, []);

  // 再戦（WebSocket接続を維持したまま待機状態に戻す）
  const rematch = useCallback(() => {
    setGameStatus('waiting');
    setWinner(null);
    setOpponent(null);
    setPendingGarbage(0);
    cpuRef.current?.countdown();
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'unready' }));
    }
  }, []);

  // Leave room
  const leave = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'leave' }));
    }
    cleanup();
    setGameStatus('disconnected');
    setRoomId(null);
    setRoomCode(null);
    setPlayers([]);
    setOpponent(null);
    setPendingGarbage(0);
    setWinner(null);
  }, [cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    connectionUnstable,
    opponentUnstable,
    // State
    gameStatus,
    roomId,
    roomCode,
    players,
    countdown,
    opponent,
    pendingGarbage,
    winner,
    error,
    myPlayerId,

    // Actions
    createRoom,
    joinRoom,
    quickMatch,
    startCpu,
    setReady,
    sendFieldUpdate,
    sendAttack,
    consumeGarbage,
    sendGameOver,
    rematch,
    leave,
  };
}
