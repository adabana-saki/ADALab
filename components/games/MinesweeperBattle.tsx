'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Timer, Flag, Bomb, Trophy, XCircle, Skull, Zap } from 'lucide-react';
import { Difficulty, DIFFICULTIES, Cell } from '@/hooks/useMinesweeperGame';
import { OpponentProgress, GameResult } from '@/hooks/useMinesweeperBattle';
import {
  cloneBoard,
  createBattleBoard,
  revealFrom,
  getChordTargets,
} from '@/lib/minesweeper-board';
import { BATTLE_STAGE, isPhone, isYoko, useBattleStage } from '@/components/games/battle/useBattleStage';
import { NextGames } from '@/components/games/NextGames';

interface MinesweeperBattleProps {
  nickname: string;
  opponentNickname: string;
  difficulty: Difficulty;
  seed: number;
  timeRemaining: number;
  opponentProgress: OpponentProgress;
  opponentStatus: 'playing' | 'lost' | 'finished';
  opponentFinishTime: number | null;
  winner: { id: string; nickname: string } | null;
  myPlayerId: string | null;
  onProgress: (revealed: number, flagged: number, totalNonMines: number) => void;
  onFinished: (time: number) => void;
  onLost: () => void;
  onLeave: () => void;
  onRematch: () => void;
  results: GameResult[];
}

export function MinesweeperBattle({
  nickname,
  opponentNickname,
  difficulty,
  seed,
  timeRemaining,
  opponentProgress,
  opponentStatus,
  opponentFinishTime,
  winner,
  myPlayerId,
  onProgress,
  onFinished,
  onLost,
  onLeave,
  onRematch,
  results,
}: MinesweeperBattleProps) {
  const config = DIFFICULTIES[difficulty];
  const { width, height, mines } = config;
  const totalCells = width * height;
  const totalNonMines = totalCells - mines;

  // Game state
  useBattleStage(!winner);
  const [board, setBoard] = useState<Cell[][]>([]);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [revealedCount, setRevealedCount] = useState(0);
  const [flagCount, setFlagCount] = useState(0);
  const [startTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 長押しで旗を立てた直後のクリック（指を離したとき）を無視する
  const longPressFiredRef = useRef(false);
  const [flagMode, setFlagMode] = useState(false);

  // シードから盤面を生成（CPU 対戦の CPU も同じ盤面を開ける）
  useEffect(() => {
    const { board: generated, revealed } = createBattleBoard(seed, width, height, mines);
    setBoard(generated);
    setRevealedCount(revealed);
    setFlagCount(0);
    setGameStatus('playing');
  }, [seed, width, height, mines]);

  // Timer
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 100);

    return () => clearInterval(timer);
  }, [gameStatus, startTime]);

  // Report progress
  useEffect(() => {
    if (gameStatus === 'playing') {
      onProgress(revealedCount, flagCount, totalNonMines);
    }
  }, [revealedCount, flagCount, totalNonMines, gameStatus, onProgress]);

  // セル群を開く（通常クリック・コード共通）
  const revealTargets = useCallback(
    (targets: [number, number][]) => {
      if (gameStatus !== 'playing' || board.length === 0 || targets.length === 0) return;
      const newBoard = cloneBoard(board);
      const { revealed, hitMine } = revealFrom(newBoard, targets);

      if (hitMine) {
        for (const row of newBoard) {
          for (const c of row) {
            if (c.isMine) c.isRevealed = true;
          }
        }
        setBoard(newBoard);
        setGameStatus('lost');
        onLost();
        return;
      }

      setBoard(newBoard);
      const count = revealedCount + revealed;
      setRevealedCount(count);
      if (count === totalNonMines) {
        setGameStatus('won');
        onFinished(Math.floor((Date.now() - startTime) / 1000));
      }
    },
    [board, gameStatus, revealedCount, totalNonMines, startTime, onLost, onFinished]
  );

  const revealCell = useCallback(
    (x: number, y: number) => {
      const cell = board[y]?.[x];
      if (!cell || cell.isRevealed || cell.isFlagged) return;
      revealTargets([[x, y]]);
    },
    [board, revealTargets]
  );

  const toggleFlag = useCallback(
    (x: number, y: number) => {
      if (gameStatus !== 'playing' || board.length === 0) return;
      const cell = board[y]?.[x];
      if (!cell || cell.isRevealed) return;

      const newBoard = cloneBoard(board);
      newBoard[y][x].isFlagged = !newBoard[y][x].isFlagged;
      setBoard(newBoard);
      setFlagCount(newBoard.flat().filter((c) => c.isFlagged).length);
    },
    [board, gameStatus]
  );

  const chord = useCallback(
    (x: number, y: number) => {
      if (gameStatus !== 'playing' || board.length === 0) return;
      revealTargets(getChordTargets(board, x, y));
    },
    [board, gameStatus, revealTargets]
  );

  // 開いた数字のセルはクリック（タップ）でもコード
  const handleCellClick = (x: number, y: number) => {
    if (longPressFiredRef.current) {
      longPressFiredRef.current = false;
      return;
    }
    const cell = board[y]?.[x];
    if (!cell) return;
    if (cell.isRevealed) {
      chord(x, y);
      return;
    }
    if (flagMode) {
      toggleFlag(x, y);
      return;
    }
    revealCell(x, y);
  };

  const handleCellDoubleClick = (x: number, y: number) => {
    chord(x, y);
  };

  const handleTouchStart = (x: number, y: number) => {
    longPressFiredRef.current = false;
    longPressTimerRef.current = setTimeout(() => {
      longPressFiredRef.current = true;
      toggleFlag(x, y);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(20);
    }, 450);
  };

  const handleTouchEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate cell size (SSR-safe)
  const [cellSize, setCellSize] = useState(20);

  useEffect(() => {
    const calculateCellSize = () => {
      const phone = isPhone();
      // マスの間の線（1px）と外枠の分を先に引く
      const fitWidth = Math.floor((Math.min(window.innerWidth - (isYoko() ? 268 : 0), 600) - (phone ? 16 : 32) - 2 + 1) / width) - 1;
      const fitHeight = Math.floor((window.innerHeight - (phone ? 220 : 280)) / height) - 1;
      if (window.matchMedia('(pointer: coarse)').matches) {
        // タッチ端末は押しやすさを優先する。横に収まるなら全体を見せ、小さくなりすぎるなら盤面の中で横スクロール
        setCellSize(fitWidth >= 20 ? Math.max(20, Math.min(fitWidth, Math.max(fitHeight, 24), 34)) : 24);
      } else {
        setCellSize(Math.max(14, Math.min(fitWidth, fitHeight, 24)));
      }
    };

    calculateCellSize();
    window.addEventListener('resize', calculateCellSize);
    return () => window.removeEventListener('resize', calculateCellSize);
  }, [width, height]);

  const getCellColor = (cell: Cell) => {
    if (!cell.isRevealed) {
      return cell.isFlagged ? 'bg-yellow-500/20' : 'bg-muted hover:bg-muted/80';
    }
    if (cell.isMine) {
      return 'bg-red-500';
    }
    return 'bg-card';
  };

  const getNumberColor = (num: number) => {
    const colors = ['', 'text-blue-500', 'text-green-500', 'text-red-500', 'text-purple-500', 'text-orange-500', 'text-cyan-500', 'text-pink-500', 'text-gray-500'];
    return colors[num] || '';
  };

  const myProgress = Math.round((revealedCount / totalNonMines) * 100);

  // Result screen
  if (winner) {
    const isDraw = !winner.id; // 時間切れで、開いた数も同じ
    const isWinner = !isDraw && winner.id === myPlayerId;
    const myResult = results.find((r) => r.id === myPlayerId);
    const opponentResult = results.find((r) => r.id !== myPlayerId);

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className={`text-6xl ${isWinner ? 'text-yellow-500' : 'text-muted-foreground'}`}>{isDraw ? '🤝' : isWinner ? '🏆' : '😢'}</div>
          <div>
            <h2 className={`text-3xl font-bold mb-2 ${isWinner ? 'text-yellow-500' : 'text-foreground'}`}>{isDraw ? 'DRAW' : isWinner ? 'WIN!' : 'LOSE...'}</h2>
            <p className="text-muted-foreground">{isDraw ? '引き分け（時間切れ・同じ数）' : `勝者: ${winner.nickname}`}</p>
          </div>

          {myResult && opponentResult && (
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-medium mb-3">結果</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-left">
                  <div className="font-medium">あなた</div>
                  <div className={myResult.status === 'won' ? 'text-green-500' : 'text-red-500'}>
                    {myResult.status === 'won' ? `${myResult.time !== null ? `${myResult.time.toFixed(1)}秒 ` : ''}🏆` : myResult.status === 'lost' ? '💀 地雷を踏んだ' : '⏰ タイムアップ'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-muted-foreground">{opponentResult.nickname}</div>
                  <div className={opponentResult.status === 'won' ? 'text-green-500' : 'text-red-500'}>
                    {opponentResult.status === 'won' ? `${opponentResult.time !== null ? `${opponentResult.time.toFixed(1)}秒 ` : ''}🏆` : opponentResult.status === 'lost' ? '💀 地雷を踏んだ' : '⏰ タイムアップ'}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <button onClick={onRematch} className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90">
              再戦する
            </button>
            <button onClick={onLeave} className="w-full px-6 py-3 bg-card border border-border rounded-lg font-medium hover:bg-muted">
              ロビーに戻る
            </button>
          </div>
          <NextGames from="minesweeper" className="mt-5" />
        </div>
      </div>
    );
  }

  return (
    <div className={`${BATTLE_STAGE} flex min-h-screen flex-col items-center p-4 phone:p-2 yoko:grid yoko:grid-cols-[16rem_1fr] yoko:grid-rows-[auto_auto_1fr] yoko:items-start yoko:gap-x-3`}>
      {/* Header */}
      <div className="w-full max-w-lg mb-4 phone:mb-2">
        <div className="flex items-center justify-between mb-4 phone:mb-2">
          <button onClick={onLeave} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            退出
          </button>
          <div className="flex items-center gap-2 text-lg font-mono">
            <Timer className="w-5 h-5 text-muted-foreground" />
            <span className={timeRemaining <= 30 ? 'text-red-500' : ''}>{formatTime(timeRemaining)}</span>
          </div>
        </div>

        {/* Progress comparison */}
        <div className="bg-card border border-border rounded-lg p-4 space-y-3 phone:space-y-1.5 phone:p-2.5">
          {/* 自分の進捗 */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="font-medium">{nickname}</span>
              {nickname !== 'あなた' && <span className="text-xs text-muted-foreground">(あなた)</span>}
              {gameStatus === 'lost' && <Skull className="w-3.5 h-3.5 text-red-500" />}
              {gameStatus === 'won' && <Trophy className="w-3.5 h-3.5 text-yellow-500" />}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{revealedCount}/{totalNonMines}</span>
              <span className="text-primary font-bold">{myProgress}%</span>
            </div>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div className="h-full bg-primary" initial={{ width: 0 }} animate={{ width: `${myProgress}%` }} transition={{ duration: 0.3 }} />
          </div>

          <div className="border-t border-border/50 my-1" />

          {/* 相手の進捗 */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="font-medium text-orange-400">{opponentNickname}</span>
              {opponentStatus === 'lost' && (
                <span className="flex items-center gap-1 text-xs text-red-500">
                  <Skull className="w-3.5 h-3.5" />
                  地雷を踏んだ
                </span>
              )}
              {opponentStatus === 'finished' && (
                <span className="flex items-center gap-1 text-xs text-yellow-500">
                  <Zap className="w-3.5 h-3.5" />
                  クリア{opponentFinishTime !== null ? ` (${opponentFinishTime.toFixed(1)}秒)` : ''}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {opponentStatus === 'playing' && (
                <span className="text-xs text-muted-foreground">
                  {opponentProgress.revealed > 0 && <><Flag className="w-3 h-3 inline" /> {opponentProgress.flagged}</>}
                </span>
              )}
              <span className={`font-bold ${opponentStatus === 'lost' ? 'text-red-500 line-through' : 'text-orange-400'}`}>
                {opponentProgress.percentage}%
              </span>
            </div>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${opponentStatus === 'lost' ? 'bg-red-500/50' : opponentStatus === 'finished' ? 'bg-yellow-500' : 'bg-orange-500'}`}
              initial={{ width: 0 }}
              animate={{ width: `${opponentProgress.percentage}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* Game status */}
      <AnimatePresence>
        {gameStatus === 'lost' && !winner && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="fixed inset-0 flex items-center justify-center bg-black/50 z-10">
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-red-500 mb-2">GAME OVER</h2>
              <p className="text-muted-foreground">地雷を踏んでしまいました...</p>
              <p className="text-sm text-muted-foreground mt-2">
                {opponentStatus === 'finished' ? `${opponentNickname}はクリア済み` :
                 opponentStatus === 'lost' ? `${opponentNickname}も地雷を踏みました` :
                 `${opponentNickname}の結果を待っています...`}
              </p>
            </div>
          </motion.div>
        )}
        {gameStatus === 'won' && !winner && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="fixed inset-0 flex items-center justify-center bg-black/50 z-10">
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-yellow-500 mb-2">CLEAR!</h2>
              <p className="text-muted-foreground">タイム: {elapsedTime}秒</p>
              <p className="text-sm text-muted-foreground mt-2">
                {opponentStatus === 'finished' ? `${opponentNickname}もクリア済み - 判定中...` :
                 opponentStatus === 'lost' ? '勝利確定！' :
                 `${opponentNickname}の結果を待っています...`}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mine counter and timer */}
      <div className="flex items-center justify-between w-full max-w-lg mb-2 px-2">
        <div className="flex items-center gap-2 text-lg font-mono">
          <Bomb className="w-5 h-5" />
          {mines - flagCount}
        </div>
        <button
          type="button"
          onClick={() => setFlagMode((v) => !v)}
          aria-pressed={flagMode}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
            flagMode ? 'bg-red-500/15 border-red-500 text-red-500' : 'bg-muted border-border'
          }`}
        >
          <Flag className="w-4 h-4" />
          {flagMode ? '旗モード' : '開くモード'}
        </button>
        <div className="flex items-center gap-2 text-lg font-mono">
          <Timer className="w-5 h-5" />
          {formatTime(elapsedTime)}
        </div>
      </div>

      {/* Board */}
      <div className="max-w-full shrink-0 overflow-x-auto yoko:col-start-2 yoko:row-span-3 yoko:row-start-1 yoko:justify-self-center">
      <div
        className="grid gap-[1px] bg-border p-[1px] rounded-lg select-none [-webkit-touch-callout:none] [touch-action:manipulation]"
        style={{
          gridTemplateColumns: `repeat(${width}, ${cellSize}px)`,
        }}
      >
        {board.map((row, y) =>
          row.map((cell, x) => (
            <div
              key={`${x}-${y}`}
              className={`flex items-center justify-center border border-border/50 cursor-pointer transition-colors ${getCellColor(cell)}`}
              style={{ width: cellSize, height: cellSize, fontSize: Math.max(cellSize - 6, 8) }}
              onClick={() => handleCellClick(x, y)}
              onDoubleClick={() => handleCellDoubleClick(x, y)}
              onContextMenu={(e) => {
                e.preventDefault();
                // Android は長押しで contextmenu も出す。指で立てた旗をもう一度切り替えて消さない
                if (longPressTimerRef.current || longPressFiredRef.current) return;
                toggleFlag(x, y);
              }}
              onTouchStart={() => handleTouchStart(x, y)}
              onTouchEnd={handleTouchEnd}
              onTouchMove={handleTouchEnd}
            >
              {cell.isRevealed ? (
                cell.isMine ? (
                  <Bomb className="w-3/4 h-3/4 text-white" />
                ) : cell.adjacentMines > 0 ? (
                  <span className={`font-bold ${getNumberColor(cell.adjacentMines)}`}>{cell.adjacentMines}</span>
                ) : null
              ) : cell.isFlagged ? (
                <Flag className="w-3/4 h-3/4 text-red-500" />
              ) : null}
            </div>
          ))
        )}
      </div>
      </div>

      {/* Instructions */}
      <div className="mt-4 phone:mt-2 text-xs text-muted-foreground text-center">
        <p>タップ/クリックで開く・右クリック/長押しで旗・開いた数字をタップで周囲を開く</p>
      </div>
    </div>
  );
}
