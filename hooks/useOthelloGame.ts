'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Board,
  CellState,
  Difficulty,
  createInitialBoard,
  getValidMoves,
  getFlips,
  applyMove,
  countPieces,
  getAIMove,
} from '@/lib/othello-ai';

export type { Board, CellState, Difficulty } from '@/lib/othello-ai';

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost' | 'draw';

export interface OthelloGameState {
  board: Board;
  currentPlayer: CellState; // 1=黒(人間), 2=白(AI)
  gameStatus: GameStatus;
  blackCount: number;
  whiteCount: number;
  validMoves: [number, number][];
  lastMove: [number, number] | null;
  lastFlips: [number, number][];
  difficulty: Difficulty;
  isAIThinking: boolean;
  passCount: number;
}

interface UseOthelloGameOptions {
  onWin?: (info: { allCorners: boolean; wasLosingBy10: boolean }) => void;
  onLose?: () => void;
  onDraw?: () => void;
}

/** パス表示の時間 */
const PASS_NOTICE_MS = 1600;
/** あなたがパスした後、相手が続けて打つまでの待ち時間 */
const AFTER_HUMAN_PASS_DELAY = 1200;

export function useOthelloGame(options: UseOthelloGameOptions = {}) {
  const [board, setBoard] = useState<Board>(createInitialBoard);
  const [currentPlayer, setCurrentPlayer] = useState<CellState>(1);
  const [gameStatus, setGameStatus] = useState<GameStatus>('idle');
  const [difficulty, setDifficultyState] = useState<Difficulty>('normal');
  const [lastMove, setLastMove] = useState<[number, number] | null>(null);
  const [lastFlips, setLastFlips] = useState<[number, number][]>([]);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [passCount, setPassCount] = useState(0);
  // パスのお知らせ（1=あなた, 2=相手）。key は同じプレイヤーの連続パスでも再表示するため
  const [passNotice, setPassNotice] = useState<{ player: 1 | 2; key: number } | null>(null);
  const passNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showPassNotice = useCallback((player: 1 | 2) => {
    setPassNotice({ player, key: Date.now() });
    if (passNoticeTimerRef.current) clearTimeout(passNoticeTimerRef.current);
    passNoticeTimerRef.current = setTimeout(() => setPassNotice(null), PASS_NOTICE_MS);
  }, []);

  // 実績用トラッキング: ゲーム中の最大ビハインド
  const worstDeficitRef = useRef(0);

  const aiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const pieces = countPieces(board);
  const validMoves = currentPlayer === 1 && (gameStatus === 'playing' || gameStatus === 'idle')
    ? getValidMoves(board, 1)
    : [];

  // ゲーム終了判定
  const checkGameEnd = useCallback((b: Board) => {
    const blackMoves = getValidMoves(b, 1);
    const whiteMoves = getValidMoves(b, 2);

    if (blackMoves.length === 0 && whiteMoves.length === 0) {
      const { black, white } = countPieces(b);
      if (black > white) {
        // 角の所有チェック
        const corners: [number, number][] = [[0, 0], [0, 7], [7, 0], [7, 7]];
        const allCorners = corners.every(([r, c]) => b[r][c] === 1);
        const wasLosingBy10 = worstDeficitRef.current >= 10;
        setGameStatus('won');
        optionsRef.current.onWin?.({ allCorners, wasLosingBy10 });
      } else if (white > black) {
        setGameStatus('lost');
        optionsRef.current.onLose?.();
      } else {
        setGameStatus('draw');
        optionsRef.current.onDraw?.();
      }
      return true;
    }
    return false;
  }, []);

  // AI の手番を実行
  const executeAIMove = useCallback((b: Board, diff: Difficulty, consecutivePasses: number) => {
    setIsAIThinking(true);

    // AIの思考にわずかな遅延を入れてUXを改善
    const delay = diff === 'hard' ? 200 : 100;
    aiTimerRef.current = setTimeout(() => {
      const aiMoves = getValidMoves(b, 2);

      if (aiMoves.length === 0) {
        // AIパス
        const newPassCount = consecutivePasses + 1;
        setPassCount(newPassCount);
        if (newPassCount >= 2) {
          // 連続パス2回 → ゲーム終了
          checkGameEnd(b);
          setIsAIThinking(false);
          return;
        }
        // 相手のパスを知らせて人間のターンに戻す
        showPassNotice(2);
        setCurrentPlayer(1);
        setIsAIThinking(false);
        return;
      }

      const move = getAIMove(b, 2, diff);
      if (!move) {
        setCurrentPlayer(1);
        setIsAIThinking(false);
        return;
      }

      const [r, c] = move;
      const flips = getFlips(b, r, c, 2);
      const newBoard = applyMove(b, r, c, 2);

      setBoard(newBoard);
      setLastMove([r, c]);
      setLastFlips(flips);
      setPassCount(0);

      // ビハインドトラッキング（実績用）
      const piecesAfterAI = countPieces(newBoard);
      const deficit = piecesAfterAI.white - piecesAfterAI.black;
      if (deficit > worstDeficitRef.current) {
        worstDeficitRef.current = deficit;
      }

      if (checkGameEnd(newBoard)) {
        setIsAIThinking(false);
        return;
      }

      // 人間に有効手があるかチェック
      const humanMoves = getValidMoves(newBoard, 1);
      if (humanMoves.length === 0) {
        // 人間パス → 知らせてから AI がもう一回（連続で打つときは間を空ける）
        setPassCount(1);
        showPassNotice(1);
        aiTimerRef.current = setTimeout(() => {
          executeAIMove(newBoard, diff, 1);
        }, AFTER_HUMAN_PASS_DELAY);
        return;
      }

      setCurrentPlayer(1);
      setIsAIThinking(false);
    }, delay);
  }, [checkGameEnd, showPassNotice]);

  // 人間が駒を置く
  const placePiece = useCallback((row: number, col: number) => {
    if (gameStatus !== 'playing' && gameStatus !== 'idle') return false;
    if (currentPlayer !== 1) return false;
    if (isAIThinking) return false;

    const currentBoard = board;
    const flips = getFlips(currentBoard, row, col, 1);
    if (flips.length === 0) return false;

    // ゲーム開始
    const newStatus = gameStatus === 'idle' ? 'playing' : gameStatus;
    if (newStatus !== gameStatus) setGameStatus('playing');

    const newBoard = applyMove(currentBoard, row, col, 1);
    setBoard(newBoard);
    setLastMove([row, col]);
    setLastFlips(flips);
    setPassCount(0);

    if (checkGameEnd(newBoard)) return true;

    // AIのターン
    setCurrentPlayer(2);
    executeAIMove(newBoard, difficulty, 0);
    return true;
  }, [board, gameStatus, currentPlayer, isAIThinking, difficulty, checkGameEnd, executeAIMove]);

  // 新しいゲーム
  const newGame = useCallback((diff?: Difficulty) => {
    if (aiTimerRef.current) {
      clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    const d = diff ?? difficulty;
    setDifficultyState(d);
    setBoard(createInitialBoard());
    setCurrentPlayer(1);
    setGameStatus('idle');
    setLastMove(null);
    setLastFlips([]);
    setIsAIThinking(false);
    setPassCount(0);
    setPassNotice(null);
    worstDeficitRef.current = 0;
  }, [difficulty]);

  // 難易度変更
  const setDifficulty = useCallback((diff: Difficulty) => {
    newGame(diff);
  }, [newGame]);

  // クリーンアップ
  useEffect(() => {
    return () => {
      if (aiTimerRef.current) {
        clearTimeout(aiTimerRef.current);
      }
      if (passNoticeTimerRef.current) {
        clearTimeout(passNoticeTimerRef.current);
      }
    };
  }, []);

  return {
    board,
    currentPlayer,
    gameStatus,
    blackCount: pieces.black,
    whiteCount: pieces.white,
    validMoves,
    lastMove,
    lastFlips,
    difficulty,
    isAIThinking,
    passCount,
    passNotice,
    placePiece,
    newGame,
    setDifficulty,
  };
}
