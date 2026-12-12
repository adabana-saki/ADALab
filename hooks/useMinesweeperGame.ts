'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  createEmptyBoard,
  cloneBoard,
  generateBoard,
  revealFrom,
  getChordTargets,
} from '@/lib/minesweeper-board';

// セルの状態
export interface Cell {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
}

// 難易度設定
export type Difficulty = 'beginner' | 'intermediate' | 'expert';

export const DIFFICULTIES: Record<Difficulty, { width: number; height: number; mines: number }> = {
  beginner: { width: 9, height: 9, mines: 10 },
  intermediate: { width: 16, height: 16, mines: 40 },
  expert: { width: 30, height: 16, mines: 99 },
};

// ゲーム状態
export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export interface GameState {
  board: Cell[][];
  difficulty: Difficulty;
  width: number;
  height: number;
  mineCount: number;
  flagCount: number;
  revealedCount: number;
  gameStatus: GameStatus;
  startTime: number | null;
  endTime: number | null;
  isFirstClick: boolean;
}

export interface MinesweeperStats {
  time: number;
  difficulty: Difficulty;
  flagsUsed: number;
  cellsRevealed: number;
}

interface UseMinesweeperGameOptions {
  initialDifficulty?: Difficulty;
  seed?: number; // 対戦モード用シード値
  onWin?: (stats: MinesweeperStats) => void;
  onLose?: () => void;
  onReveal?: (x: number, y: number) => void;
  onFlag?: (x: number, y: number) => void;
}

// シード付き乱数生成器 (Mulberry32)
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function useMinesweeperGame(options: UseMinesweeperGameOptions = {}) {
  const {
    initialDifficulty = 'beginner',
    seed,
    onWin,
    onLose,
    onReveal,
    onFlag,
  } = options;

  const [state, setState] = useState<GameState>(() => {
    const { width, height, mines } = DIFFICULTIES[initialDifficulty];
    return {
      board: createEmptyBoard(width, height),
      difficulty: initialDifficulty,
      width,
      height,
      mineCount: mines,
      flagCount: 0,
      revealedCount: 0,
      gameStatus: 'idle',
      startTime: null,
      endTime: null,
      isFirstClick: true,
    };
  });

  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const randomRef = useRef<() => number>(seed ? mulberry32(seed) : Math.random);

  // タイマー管理
  useEffect(() => {
    if (state.gameStatus === 'playing' && state.startTime) {
      timerRef.current = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - state.startTime!) / 1000));
      }, 100);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [state.gameStatus, state.startTime]);

  // 新しいゲームを開始
  const newGame = useCallback((difficulty?: Difficulty) => {
    const diff = difficulty || state.difficulty;
    const { width, height, mines } = DIFFICULTIES[diff];

    // シードをリセット（対戦モードでない場合）
    if (!seed) {
      randomRef.current = Math.random;
    } else {
      randomRef.current = mulberry32(seed);
    }

    setState({
      board: createEmptyBoard(width, height),
      difficulty: diff,
      width,
      height,
      mineCount: mines,
      flagCount: 0,
      revealedCount: 0,
      gameStatus: 'idle',
      startTime: null,
      endTime: null,
      isFirstClick: true,
    });
    setElapsedTime(0);
  }, [state.difficulty, seed]);

  // 指定セル群を開く共通処理（通常クリック・コード共通）
  const applyReveal = useCallback((prev: GameState, targets: [number, number][], firstClick?: [number, number]): GameState => {
    let newBoard = cloneBoard(prev.board);
    let newGameStatus: GameStatus = prev.gameStatus;
    let startTime = prev.startTime;
    let endTime = prev.endTime;
    let isFirstClick = prev.isFirstClick;

    // 最初のクリック時に解ける盤面を生成
    if (isFirstClick && firstClick) {
      const [fx, fy] = firstClick;
      newBoard = generateBoard(prev.width, prev.height, prev.mineCount, fx, fy, randomRef.current).board;
      startTime = Date.now();
      newGameStatus = 'playing';
      isFirstClick = false;
    }

    const { revealed, hitMine } = revealFrom(newBoard, targets);
    const newRevealedCount = prev.revealedCount + revealed;

    if (hitMine) {
      // すべての地雷を表示
      for (const row of newBoard) {
        for (const c of row) {
          if (c.isMine) c.isRevealed = true;
        }
      }
      newGameStatus = 'lost';
      endTime = Date.now();
      onLose?.();
    } else {
      const totalSafeCells = prev.width * prev.height - prev.mineCount;
      if (newRevealedCount === totalSafeCells) {
        newGameStatus = 'won';
        endTime = Date.now();
        const time = Math.floor((endTime - startTime!) / 1000);
        onWin?.({
          time,
          difficulty: prev.difficulty,
          flagsUsed: prev.flagCount,
          cellsRevealed: newRevealedCount,
        });
      }
    }

    return {
      ...prev,
      board: newBoard,
      revealedCount: newRevealedCount,
      gameStatus: newGameStatus,
      startTime,
      endTime,
      isFirstClick,
    };
  }, [onWin, onLose]);

  // セルを開示（連鎖開示含む）
  const revealCell = useCallback((x: number, y: number) => {
    setState((prev) => {
      if (prev.gameStatus === 'won' || prev.gameStatus === 'lost') return prev;
      if (x < 0 || x >= prev.width || y < 0 || y >= prev.height) return prev;
      const cell = prev.board[y][x];
      if (cell.isRevealed || cell.isFlagged) return prev;
      const next = applyReveal(prev, [[x, y]], prev.isFirstClick ? [x, y] : undefined);
      onReveal?.(x, y);
      return next;
    });
  }, [applyReveal, onReveal]);

  // フラグを切り替え
  const toggleFlag = useCallback((x: number, y: number) => {
    setState((prev) => {
      if (prev.gameStatus === 'won' || prev.gameStatus === 'lost') return prev;
      if (prev.gameStatus === 'idle') return prev; // 最初のクリック前はフラグ不可
      if (x < 0 || x >= prev.width || y < 0 || y >= prev.height) return prev;

      const cell = prev.board[y][x];
      if (cell.isRevealed) return prev;

      const newBoard = cloneBoard(prev.board);
      newBoard[y][x].isFlagged = !newBoard[y][x].isFlagged;

      const newFlagCount = prev.flagCount + (newBoard[y][x].isFlagged ? 1 : -1);

      onFlag?.(x, y);

      return {
        ...prev,
        board: newBoard,
        flagCount: newFlagCount,
      };
    });
  }, [onFlag]);

  /**
   * コード：開いた数字のセルで、周囲の旗の数が数字と一致したら残りを一括で開く
   * @returns 開く対象があったか
   */
  const chord = useCallback((x: number, y: number) => {
    setState((prev) => {
      if (prev.gameStatus !== 'playing') return prev;
      const targets = getChordTargets(prev.board, x, y);
      if (targets.length === 0) return prev;
      const next = applyReveal(prev, targets);
      for (const [tx, ty] of targets) onReveal?.(tx, ty);
      return next;
    });
  }, [applyReveal, onReveal]);

  // 難易度変更
  const setDifficulty = useCallback((difficulty: Difficulty) => {
    newGame(difficulty);
  }, [newGame]);

  // シード値を設定（対戦モード用）
  const setSeed = useCallback((newSeed: number) => {
    randomRef.current = mulberry32(newSeed);
  }, []);

  return {
    // 状態
    board: state.board,
    difficulty: state.difficulty,
    width: state.width,
    height: state.height,
    mineCount: state.mineCount,
    flagCount: state.flagCount,
    remainingMines: state.mineCount - state.flagCount,
    revealedCount: state.revealedCount,
    gameStatus: state.gameStatus,
    elapsedTime,
    isFirstClick: state.isFirstClick,

    // アクション
    newGame,
    revealCell,
    toggleFlag,
    chord,
    setDifficulty,
    setSeed,
  };
}
