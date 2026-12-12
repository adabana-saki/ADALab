'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { enqueueDirection, stepSnake, type Direction, type Position } from '@/lib/snake-engine';

export type { Direction, Position } from '@/lib/snake-engine';

export interface GameState {
  snake: Position[];
  food: Position;
  direction: Direction;
  /** 次以降に曲がる方向（最大 2 件） */
  dirQueue: Direction[];
  score: number;
  highScore: number;
  gameOver: boolean;
  isPaused: boolean;
  speed: number;
}

const GRID_SIZE = 20;
const INITIAL_SPEED = 150; // ms per move
const SPEED_INCREASE = 5; // ms faster per food eaten
const MIN_SPEED = 50;

const HIGH_SCORE_KEY = 'adalab-snake-high-score';

// ランダムな位置を生成
const getRandomPosition = (exclude: Position[] = []): Position => {
  let pos: Position;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (exclude.some(p => p.x === pos.x && p.y === pos.y));
  return pos;
};

// 初期スネーク
const getInitialSnake = (): Position[] => {
  const centerX = Math.floor(GRID_SIZE / 2);
  const centerY = Math.floor(GRID_SIZE / 2);
  return [
    { x: centerX, y: centerY },
    { x: centerX - 1, y: centerY },
    { x: centerX - 2, y: centerY },
  ];
};

export interface UseSnakeGameOptions {
  onScoreChange?: (score: number) => void;
  onGameOver?: (score: number) => void;
  onEat?: () => void;
}

export function useSnakeGame(options: UseSnakeGameOptions = {}) {
  const { onScoreChange, onGameOver, onEat } = options;

  // SSR と初回描画を一致させるため、乱数とハイスコアはマウント後に反映する
  const [gameState, setGameState] = useState<GameState>(() => ({
    snake: getInitialSnake(),
    food: { x: Math.floor(GRID_SIZE * 0.75), y: Math.floor(GRID_SIZE / 2) },
    direction: 'right',
    dirQueue: [],
    score: 0,
    highScore: 0,
    gameOver: false,
    isPaused: true,
    speed: INITIAL_SPEED,
  }));
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let highScore = 0;
    try {
      const stored = localStorage.getItem(HIGH_SCORE_KEY);
      if (stored) highScore = parseInt(stored, 10) || 0;
    } catch {
      // ignore
    }
    setGameState((prev) => ({ ...prev, highScore, food: getRandomPosition(prev.snake) }));
    setIsReady(true);
  }, []);

  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  // プレイ時間（ポーズ中は数えない）
  const playMsRef = useRef(0);

  // ハイスコアを保存
  useEffect(() => {
    if (!isReady) return;
    try {
      localStorage.setItem(HIGH_SCORE_KEY, gameState.highScore.toString());
    } catch {
      // ignore
    }
  }, [gameState.highScore, isReady]);

  // プレイ時間の計測（動いている間だけ加算）
  useEffect(() => {
    if (gameState.isPaused || gameState.gameOver) return;
    const since = performance.now();
    return () => {
      playMsRef.current += performance.now() - since;
    };
  }, [gameState.isPaused, gameState.gameOver]);

  const getPlayTimeSeconds = useCallback(() => Math.floor(playMsRef.current / 1000), []);

  // ゲームループ
  const gameLoop = useCallback((timestamp: number) => {
    if (gameState.isPaused || gameState.gameOver) {
      gameLoopRef.current = null;
      return;
    }

    if (timestamp - lastUpdateRef.current < gameState.speed) {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    lastUpdateRef.current = timestamp;

    setGameState(prev => {
      if (prev.gameOver || prev.isPaused) return prev;

      const [direction = prev.direction, ...restQueue] = prev.dirQueue;
      const result = stepSnake(prev.snake, direction, prev.food, GRID_SIZE);

      // 壁・自分自身との衝突
      if (result.type === 'dead') {
        onGameOver?.(prev.score);
        return { ...prev, gameOver: true, direction, dirQueue: [] };
      }

      const newSnake = result.snake;
      let newFood = prev.food;
      let newScore = prev.score;
      let newSpeed = prev.speed;

      if (result.ate) {
        newScore = prev.score + 10;
        newFood = getRandomPosition(newSnake);
        newSpeed = Math.max(MIN_SPEED, prev.speed - SPEED_INCREASE);
        onEat?.();
        onScoreChange?.(newScore);
      }

      const newHighScore = Math.max(prev.highScore, newScore);

      return {
        ...prev,
        snake: newSnake,
        food: newFood,
        score: newScore,
        highScore: newHighScore,
        direction,
        dirQueue: restQueue,
        speed: newSpeed,
      };
    });

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameState.isPaused, gameState.gameOver, gameState.speed, onGameOver, onEat, onScoreChange]);

  // ゲームループの開始/停止
  useEffect(() => {
    if (!gameState.isPaused && !gameState.gameOver) {
      lastUpdateRef.current = performance.now();
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState.isPaused, gameState.gameOver, gameLoop]);

  // 方向を変更
  const changeDirection = useCallback((newDirection: Direction) => {
    setGameState(prev => {
      // 反対方向・同じ方向は無視し、素早い連続入力は 2 件までためる
      const dirQueue = enqueueDirection(prev.dirQueue, prev.direction, newDirection);
      if (dirQueue === prev.dirQueue) return prev;
      return { ...prev, dirQueue };
    });
  }, []);

  // ゲーム開始
  const startGame = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: false }));
  }, []);

  // ゲーム一時停止
  const pauseGame = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: true }));
  }, []);

  // ゲーム再開
  const resumeGame = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver) return prev;
      return { ...prev, isPaused: false };
    });
  }, []);

  // 一時停止/再開トグル
  const togglePause = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver) return prev;
      return { ...prev, isPaused: !prev.isPaused };
    });
  }, []);

  // 新しいゲーム
  const newGame = useCallback(() => {
    const snake = getInitialSnake();
    playMsRef.current = 0;
    setGameState(prev => ({
      snake,
      food: getRandomPosition(snake),
      direction: 'right',
      dirQueue: [],
      score: 0,
      highScore: prev.highScore,
      gameOver: false,
      isPaused: true,
      speed: INITIAL_SPEED,
    }));
  }, []);

  // キーボード操作
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.gameOver) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          changeDirection('up');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          changeDirection('down');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          changeDirection('left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          changeDirection('right');
          break;
        case ' ':
        case 'p':
        case 'P':
          e.preventDefault();
          togglePause();
          break;
        case 'Escape':
          e.preventDefault();
          pauseGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.gameOver, changeDirection, togglePause, pauseGame]);

  // タブ切り替え・フォーカス喪失で自動ポーズ
  useEffect(() => {
    if (gameState.isPaused || gameState.gameOver) return;
    const onBlur = () => pauseGame();
    const onVisibility = () => {
      if (document.hidden) pauseGame();
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [gameState.isPaused, gameState.gameOver, pauseGame]);

  return {
    // State
    snake: gameState.snake,
    food: gameState.food,
    direction: gameState.direction,
    score: gameState.score,
    highScore: gameState.highScore,
    gameOver: gameState.gameOver,
    isPaused: gameState.isPaused,
    gridSize: GRID_SIZE,

    // Actions
    startGame,
    pauseGame,
    resumeGame,
    togglePause,
    newGame,
    changeDirection,
    getPlayTimeSeconds,
  };
}
