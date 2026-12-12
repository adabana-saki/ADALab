'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { getDeviceId } from './useDeviceId';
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
  score: number;
  maxTile: number;
  moves: number;
  isFinished: boolean;
  reachedTarget: boolean;
  grid?: (number | null)[][]; // 相手の盤面
  forceEndCountdown?: number; // 強制終了カウントダウン（秒）
}

export interface GameSettings {
  timeLimit: number;
  targetTile: number;
}

export interface GameResult {
  id: string;
  nickname: string;
  score: number;
  maxTile: number;
}

export type GameStatus = 'disconnected' | 'connecting' | 'waiting' | 'countdown' | 'playing' | 'finished';

interface Use2048BattleOptions {
  onGameStart?: (seed: number, settings: GameSettings) => void;
  onOpponentUpdate?: (state: OpponentState) => void;
  onOpponentReachedTarget?: (id: string, score: number) => void;
  onOpponentGameOver?: (id: string, score: number) => void;
  onTimeUpdate?: (remaining: number) => void;
  onGameEnd?: (winnerId: string, winnerNickname: string, reason: string, results: GameResult[]) => void;
  onError?: (message: string) => void;
}

const BATTLE_WORKER_URL = process.env.NEXT_PUBLIC_BATTLE_WORKER_URL || 'https://tetris-battle.info-adalabtech.workers.dev';

export function use2048Battle(options: Use2048BattleOptions = {}) {
  const [gameStatus, setGameStatus] = useState<GameStatus>('disconnected');
  const [roomId, setRoomId] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [players, setPlayers] = useState<PlayerInfo[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [opponent, setOpponent] = useState<OpponentState | null>(null);
  const [settings, setSettings] = useState<GameSettings>({
    timeLimit: 180,
    targetTile: 2048,
  });
  const [timeRemaining, setTimeRemaining] = useState<number>(180);
  const [winner, setWinner] = useState<{ id: string; nickname: string } | null>(null);
  const [results, setResults] = useState<GameResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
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
  const forceEndTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const optionsRef = useRef(options);
  // handleMessage は接続時の版が使われ続けるので、最新のプレイヤー一覧は ref で参照する
  const playersRef = useRef<PlayerInfo[]>([]);
  const knownNamesRef = useRef<Record<string, string>>({});
  useEffect(() => {
    playersRef.current = players;
    // 退出したプレイヤーの名前も覚えておく（結果画面で「相手」にならないように）
    players.forEach((p) => {
      knownNamesRef.current[p.id] = p.nickname;
    });
  }, [players]);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const cleanup = useCallback(() => {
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
    if (forceEndTimerRef.current) {
      clearInterval(forceEndTimerRef.current);
      forceEndTimerRef.current = null;
    }
  }, []);

  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case 'player_connection':
          // サーバーから: 相手の通信が途切れている / 回復した
          setOpponentUnstable(!!data.unstable);
          break;
        case 'room_joined':
          setRoomId(data.roomId);
          setRoomCode(data.roomCode || null);
          setPlayers(data.players);
          if (data.settings) {
            setSettings(data.settings);
            setTimeRemaining(data.settings.timeLimit);
          }
          setMyPlayerId(resolveMyId(data));
          setGameStatus('waiting');
          break;

        case 'player_joined':
          setPlayers(prev => [...prev, { id: data.id, nickname: data.nickname, isReady: false }]);
          break;

        case 'player_left':
          setOpponentUnstable(false);
          setPlayers(prev => prev.filter(p => p.id !== data.id));
          setOpponent(null);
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
          setTimeRemaining(data.timeLimit);
          setOpponent(prev => prev ? {
            ...prev,
            score: 0,
            maxTile: 0,
            moves: 0,
            isFinished: false,
            reachedTarget: false,
          } : null);
          const gameSettings: GameSettings = {
            timeLimit: data.timeLimit,
            targetTile: data.targetTile,
          };
          setSettings(gameSettings);
          optionsRef.current.onGameStart?.(data.seed, gameSettings);
          break;

        case 'time_update':
          setTimeRemaining(data.remaining);
          optionsRef.current.onTimeUpdate?.(data.remaining);
          break;

        case 'opponent_update':
          setOpponent(prev => ({
            id: data.id,
            nickname: prev?.nickname || knownNamesRef.current[data.id] || '相手',
            score: data.score,
            maxTile: data.maxTile,
            moves: data.moves,
            isFinished: prev?.isFinished || false,
            reachedTarget: prev?.reachedTarget || false,
            grid: data.grid, // 相手の盤面
          }));
          optionsRef.current.onOpponentUpdate?.({
            id: data.id,
            nickname: knownNamesRef.current[data.id] || '相手',
            score: data.score,
            maxTile: data.maxTile,
            moves: data.moves,
            isFinished: false,
            reachedTarget: false,
            grid: data.grid,
          });
          break;

        case 'opponent_reached_target':
          setOpponent(prev => prev ? { ...prev, reachedTarget: true, score: data.score } : null);
          optionsRef.current.onOpponentReachedTarget?.(data.id, data.score);
          break;

        case 'opponent_game_over':
          setOpponent(prev => prev ? {
            ...prev,
            isFinished: true,
            score: data.score,
            forceEndCountdown: data.forceEndIn || 5,
          } : null);
          // 強制終了カウントダウン開始
          if (data.forceEndIn && forceEndTimerRef.current === null) {
            let remaining = data.forceEndIn;
            forceEndTimerRef.current = setInterval(() => {
              remaining--;
              setOpponent(prev => prev ? { ...prev, forceEndCountdown: remaining } : null);
              if (remaining <= 0 && forceEndTimerRef.current) {
                clearInterval(forceEndTimerRef.current);
                forceEndTimerRef.current = null;
              }
            }, 1000);
          }
          optionsRef.current.onOpponentGameOver?.(data.id, data.score);
          break;

        case 'game_end':
          setGameStatus('finished');
          // サーバー側では準備状態がリセットされる（通知はない）ので合わせる
          setPlayers(prev => prev.map(p => ({ ...p, isReady: false })));
          setWinner({ id: data.winner, nickname: data.winnerNickname });
          setResults(data.results);
          optionsRef.current.onGameEnd?.(data.winner, data.winnerNickname, data.reason, data.results);
          break;

        case 'error':
          setError(battleErrorMessage(data.message));
          optionsRef.current.onError?.(data.message);
          break;

        case 'pong':
          break;
      }
    } catch (e) {
      console.error('Failed to parse message:', e);
    }
  }, []);

  const connectToRoom = useCallback(async (wsUrl: string, nickname: string, isCreate: boolean, createSettings?: Partial<GameSettings>) => {
    cleanup();
    setGameStatus('connecting');
    setError(null);

    try {
      const fullUrl = `${BATTLE_WORKER_URL}${wsUrl}`;
      const ws = new WebSocket(fullUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (isCreate) {
          ws.send(JSON.stringify({
            type: 'create_room',
            nickname,
            settings: createSettings,
          }));
        } else {
          ws.send(JSON.stringify({
            type: 'join',
            nickname,
            roomCode: roomCode,
          }));
        }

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

      ws.onerror = () => {
        setError(battleErrorMessage('Connection error'));
        setGameStatus('disconnected');
      };

      ws.onclose = () => {
        stopWatchRef.current?.();
        stopWatchRef.current = null;
        setConnectionUnstable(false);
        setError((prev) => prev ?? CONNECTION_LOST_MESSAGE);
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
        }
        setGameStatus('disconnected');
      };
    } catch (e) {
      console.error('WebSocket connection error:', e);
      setError(battleErrorMessage('Failed to connect'));
      setGameStatus('disconnected');
    }
  }, [cleanup, handleMessage, roomCode]);

  // Create a new room
  const createRoom = useCallback(async (nickname: string, createSettings?: Partial<GameSettings>) => {
    try {
      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/2048/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname }),
      });

      const data = await response.json();

      if (data.success && data.wsUrl) {
        await connectToRoom(data.wsUrl, nickname, true, createSettings);
      } else {
        setError(battleErrorMessage(data.error || 'Failed to create room'));
      }
    } catch (e) {
      console.error('Create room error:', e);
      setError(battleErrorMessage('Failed to create room'));
    }
  }, [connectToRoom]);

  // Join an existing room
  const joinRoom = useCallback(async (code: string, nickname: string) => {
    try {
      setRoomCode(code.toUpperCase());

      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/2048/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomCode: code }),
      });

      const data = await response.json();

      if (data.success && data.wsUrl) {
        await connectToRoom(data.wsUrl, nickname, false);
      } else {
        setError(battleErrorMessage(data.error || 'Failed to join room'));
      }
    } catch (e) {
      console.error('Join room error:', e);
      setError(battleErrorMessage('Failed to join room'));
    }
  }, [connectToRoom]);

  // Quick match
  const quickMatch = useCallback(async (nickname: string) => {
    setGameStatus('connecting');
    setError(null);
    const playerId = getDeviceId();

    try {
      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/2048/queue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, playerId }),
      });

      const data = await response.json();

      if (data.success && data.matched) {
        await connectToRoom(data.wsUrl, nickname, false);
      } else if (data.success && !data.matched) {
        // ポーリング開始
        const pollForMatch = async () => {
          try {
            const pollResponse = await fetch(`${BATTLE_WORKER_URL}/api/battle/2048/queue`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ nickname, playerId }),
            });

            const pollData = await pollResponse.json();

            if (pollData.success && pollData.matched) {
              await connectToRoom(pollData.wsUrl, nickname, false);
            } else {
              reconnectTimeoutRef.current = setTimeout(pollForMatch, 1000);
            }
          } catch {
            reconnectTimeoutRef.current = setTimeout(pollForMatch, 1000);
          }
        };

        reconnectTimeoutRef.current = setTimeout(pollForMatch, 500);
      } else {
        setError(battleErrorMessage(data.error || 'Matchmaking failed'));
        setGameStatus('disconnected');
      }
    } catch (e) {
      console.error('Quick match error:', e);
      setError(battleErrorMessage('Matchmaking failed'));
      setGameStatus('disconnected');
    }
  }, [connectToRoom]);

  // Set ready status
  const setReady = useCallback((ready: boolean) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: ready ? 'ready' : 'unready' }));
    }
  }, []);

  // Send move update
  const sendMoveUpdate = useCallback((score: number, maxTile: number, moves: number, grid?: (number | null)[][]) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'move_update',
        score,
        maxTile,
        moves,
        grid,
      }));
    }
  }, []);

  // Send reached target event
  const sendReachedTarget = useCallback((score: number, maxTile: number, moves: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'reached_target',
        score,
        maxTile,
        moves,
      }));
    }
  }, []);

  // Send game over event
  const sendGameOver = useCallback((score: number, maxTile: number, moves: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'game_over',
        score,
        maxTile,
        moves,
      }));
    }
  }, []);

  // 再戦（WebSocket接続を維持したまま待機状態に戻す）
  const rematch = useCallback(() => {
    setGameStatus('waiting');
    setWinner(null);
    setResults([]);
    setOpponent(null);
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
    setWinner(null);
    setResults([]);
  }, [cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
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
    settings,
    timeRemaining,
    winner,
    results,
    error,
    myPlayerId,

    // Actions
    createRoom,
    joinRoom,
    quickMatch,
    setReady,
    sendMoveUpdate,
    sendReachedTarget,
    sendGameOver,
    rematch,
    leave,
  };
}
