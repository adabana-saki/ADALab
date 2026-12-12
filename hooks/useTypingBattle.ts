'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { getDeviceId } from './useDeviceId';
import { BATTLE_PING_INTERVAL_MS, CONNECTION_LOST_MESSAGE, battleErrorMessage, closeSocket, resolveMyId, setBattleConnection, watchSocket } from './battleSocket';

// Streak attack types
export type TypingAttackType = 'blurWord' | 'scrambleWord' | 'addExtraWord' | 'speedUpTimer' | 'hideLetters';

// Types matching the server
export interface PlayerInfo {
  id: string;
  nickname: string;
  isReady: boolean;
}

export interface OpponentProgress {
  id: string;
  nickname: string;
  wordIndex: number;
  wpm: number;
  accuracy: number;
  isFinished: boolean;
  streak?: number;
}

// 相手のリアルタイム入力状態
export interface OpponentInput {
  id: string;
  wordIndex: number;
  currentInput: string;
}

export interface GameSettings {
  wordCount: number;
  language: 'en' | 'ja';
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface GameResult {
  id: string;
  nickname: string;
  wpm: number;
  accuracy: number;
  finishTime?: number;
  maxStreak?: number;
  attacksSent?: number;
}

export interface StreakAttack {
  type: TypingAttackType;
  duration?: number;
  senderId: string;
  senderStreak: number;
  receivedAt: number;
}

export type GameStatus = 'disconnected' | 'connecting' | 'waiting' | 'countdown' | 'playing' | 'finished';

interface UseTypingBattleOptions {
  onGameStart?: (seed: number, settings: GameSettings) => void;
  onOpponentInput?: (input: OpponentInput) => void;
  onOpponentProgress?: (progress: OpponentProgress) => void;
  onOpponentFinished?: (id: string, wpm: number, accuracy: number) => void;
  onGameEnd?: (winnerId: string, winnerNickname: string, results: GameResult[]) => void;
  onStreakAttack?: (attack: StreakAttack) => void;
  onStreakMilestone?: (playerId: string, streak: number) => void;
  onStreakBroken?: (playerId: string, previousStreak: number) => void;
  onError?: (message: string) => void;
}

const BATTLE_WORKER_URL = process.env.NEXT_PUBLIC_BATTLE_WORKER_URL || 'https://tetris-battle.info-adalabtech.workers.dev';

export function useTypingBattle(options: UseTypingBattleOptions = {}) {
  const [gameStatus, setGameStatus] = useState<GameStatus>('disconnected');
  const [roomId, setRoomId] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [players, setPlayers] = useState<PlayerInfo[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [opponent, setOpponent] = useState<OpponentProgress | null>(null);
  const [settings, setSettings] = useState<GameSettings>({
    wordCount: 20,
    language: 'en',
    difficulty: 'medium',
  });
  const [winner, setWinner] = useState<{ id: string; nickname: string } | null>(null);
  const [results, setResults] = useState<GameResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [activeAttacks, setActiveAttacks] = useState<StreakAttack[]>([]);
  const [myStreak, setMyStreak] = useState(0);
  const [opponentInput, setOpponentInput] = useState<OpponentInput | null>(null);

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
          setOpponent(prev => prev ? { ...prev, wordIndex: 0, wpm: 0, accuracy: 100, isFinished: false } : null);
          setOpponentInput(null); // リセット
          const gameSettings: GameSettings = {
            wordCount: data.wordCount,
            language: data.language,
            difficulty: data.difficulty,
          };
          setSettings(gameSettings);
          optionsRef.current.onGameStart?.(data.seed, gameSettings);
          break;

        case 'opponent_input':
          setOpponentInput({
            id: data.id,
            wordIndex: data.wordIndex,
            currentInput: data.currentInput,
          });
          optionsRef.current.onOpponentInput?.({
            id: data.id,
            wordIndex: data.wordIndex,
            currentInput: data.currentInput,
          });
          break;

        case 'opponent_progress':
          setOpponent(prev => ({
            id: data.id,
            nickname: prev?.nickname || knownNamesRef.current[data.id] || '相手',
            wordIndex: data.wordIndex,
            wpm: data.wpm,
            accuracy: data.accuracy,
            isFinished: false,
            streak: data.streak,
          }));
          optionsRef.current.onOpponentProgress?.({
            id: data.id,
            nickname: knownNamesRef.current[data.id] || '相手',
            wordIndex: data.wordIndex,
            wpm: data.wpm,
            accuracy: data.accuracy,
            isFinished: false,
            streak: data.streak,
          });
          break;

        case 'opponent_finished':
          setOpponent(prev => prev ? { ...prev, isFinished: true, wpm: data.finalWpm, accuracy: data.finalAccuracy } : null);
          optionsRef.current.onOpponentFinished?.(data.id, data.finalWpm, data.finalAccuracy);
          break;

        case 'streak_attack': {
          const attack: StreakAttack = {
            type: data.attackType,
            duration: data.duration,
            senderId: data.senderId,
            senderStreak: data.senderStreak,
            receivedAt: Date.now(),
          };
          setActiveAttacks(prev => [...prev, attack]);
          optionsRef.current.onStreakAttack?.(attack);

          // Auto-remove timed attacks
          if (data.duration) {
            setTimeout(() => {
              setActiveAttacks(prev => prev.filter(a => a.receivedAt !== attack.receivedAt));
            }, data.duration);
          }
          break;
        }

        case 'streak_milestone':
          optionsRef.current.onStreakMilestone?.(data.playerId, data.streak);
          break;

        case 'streak_broken':
          optionsRef.current.onStreakBroken?.(data.playerId, data.previousStreak);
          break;

        case 'game_end':
          setGameStatus('finished');
          // サーバー側では準備状態がリセットされる（通知はない）ので合わせる
          setPlayers(prev => prev.map(p => ({ ...p, isReady: false })));
          setWinner({ id: data.winner, nickname: data.winnerNickname });
          setResults(data.results);
          setActiveAttacks([]);
          setMyStreak(0);
          optionsRef.current.onGameEnd?.(data.winner, data.winnerNickname, data.results);
          break;

        case 'error':
          setError(battleErrorMessage(data.message));
          optionsRef.current.onError?.(data.message);
          break;

        case 'pong':
          // Connection alive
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
        // Send join or create message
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
      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/typing/create`, {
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

      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/typing/join`, {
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
  const quickMatch = useCallback(async (nickname: string, matchSettings?: Partial<GameSettings>) => {
    setGameStatus('connecting');
    setError(null);
    const playerId = getDeviceId();

    // マッチング用の設定を準備
    const settingsForMatch = matchSettings ? {
      wordCount: matchSettings.wordCount,
      language: matchSettings.language,
      difficulty: matchSettings.difficulty,
    } : undefined;

    try {
      const response = await fetch(`${BATTLE_WORKER_URL}/api/battle/typing/queue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, playerId, settings: settingsForMatch }),
      });

      const data = await response.json();

      if (data.success && data.matched) {
        // マッチした場合はjoinモードで接続（ルームは既にサーバーで初期化済み）
        await connectToRoom(data.wsUrl, nickname, false, data.settings || matchSettings);
      } else if (data.success && !data.matched) {
        // ポーリング開始
        const pollForMatch = async () => {
          try {
            const pollResponse = await fetch(`${BATTLE_WORKER_URL}/api/battle/typing/queue`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ nickname, playerId, settings: settingsForMatch }),
            });

            const pollData = await pollResponse.json();

            if (pollData.success && pollData.matched) {
              // マッチした場合はjoinモードで接続（ルームは既にサーバーで初期化済み）
              await connectToRoom(pollData.wsUrl, nickname, false, pollData.settings || matchSettings);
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

  // Send input update (リアルタイム入力更新)
  const sendInputUpdate = useCallback((wordIndex: number, currentInput: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'input_update',
        wordIndex,
        currentInput,
      }));
    }
  }, []);

  // Send word complete event
  const sendWordComplete = useCallback((wordIndex: number, correct: boolean, wpm: number, accuracy: number, correctChars: number, totalChars: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'word_complete',
        wordIndex,
        correct,
        wpm,
        accuracy,
        correctChars,
        totalChars,
      }));
    }
  }, []);

  // Send game finished event
  const sendGameFinished = useCallback((finalWpm: number, finalAccuracy: number, finishTime: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'game_finished',
        finalWpm,
        finalAccuracy,
        finishTime,
      }));
    }
  }, []);

  // 再戦（WebSocket接続を維持したまま待機状態に戻す）
  const rematch = useCallback(() => {
    setGameStatus('waiting');
    setWinner(null);
    setResults([]);
    setOpponent(null);
    setActiveAttacks([]);
    setMyStreak(0);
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
    opponentInput,
    settings,
    winner,
    results,
    error,
    myPlayerId,
    activeAttacks,
    myStreak,

    // Actions
    createRoom,
    joinRoom,
    quickMatch,
    setReady,
    sendInputUpdate,
    sendWordComplete,
    sendGameFinished,
    rematch,
    leave,
  };
}
