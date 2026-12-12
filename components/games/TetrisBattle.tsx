'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { isShareableRoomCode } from '@/hooks/battleSocket';
import { AttackType, OpponentState } from '@/hooks/useTetrisBattle';
import { TetrisOpponentField } from './TetrisOpponentField';
import { TetrisGarbageMeter } from './TetrisGarbageMeter';
import { ArrowLeft, ArrowRight, ArrowDown, RotateCw, RotateCcw, ChevronsDown, Square, Volume2, VolumeX } from 'lucide-react';

import {
  FIELD_COL,
  FIELD_ROW,
  TETRO_SIZE,
  TETRO_TYPES,
  SPAWN_X,
  getPieceMatrix,
  tryRotatePiece,
  isTSpinPosition,
} from '@/lib/tetris-engine';

// ゲーム設定
const BLOCK_SIZE = 24; // 対戦用に少し小さく
const LOCK_DELAY = 500;
const PREVIEW_BLOCK_SIZE = 14;

// レベル速度
const LEVEL_SPEEDS = [800, 720, 640, 560, 480, 400, 320, 240, 160, 100, 80, 60, 50, 40, 30];

const EMPTY_OPPONENT_FIELD: number[][] = Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));

// カラー
const COLORS = [
  '#1a1a2e', '#06b6d4', '#f97316', '#3b82f6', '#a855f7', '#eab308', '#ef4444', '#22c55e', '#6b7280'
];

// 攻撃テーブル
const ATTACK_TABLE: Record<string, number> = {
  single: 0,
  double: 1,
  triple: 2,
  tetris: 4,
  tspinSingle: 2,
  tspinDouble: 4,
  tspinTriple: 6,
  perfectClear: 10,
};

export interface TetrisBattleProps {
  roomId: string;
  /** 表示用のルームコード（6 桁） */
  roomCode?: string | null;
  nickname: string;
  /** 対戦相手のニックネーム（相手の盤面データが届く前の表示用） */
  opponentNickname?: string;
  seed: number;
  myPlayerId: string | null;
  onLeave: () => void;
  onRematch: () => void;
  sendFieldUpdate: (field: number[][], score: number, lines: number, level: number) => void;
  sendAttack: (attackType: AttackType, combo: number, b2b: boolean) => void;
  consumeGarbage: (lines: number) => void;
  sendGameOver: () => void;
  pendingGarbageFromServer: number;
  opponentFromServer: OpponentState | null;
  opponentAliveFromServer: boolean;
  winnerFromServer: { id: string; nickname: string } | null;
}

type TetroType = number[][];

// シード付き乱数生成
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

// 7-bag生成
function generateBag(random: () => number): number[] {
  const bag = [1, 2, 3, 4, 5, 6, 7];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

export function TetrisBattle({
  roomId: _roomId,
  roomCode,
  nickname,
  opponentNickname,
  seed,
  myPlayerId,
  onLeave,
  onRematch,
  sendFieldUpdate,
  sendAttack,
  consumeGarbage,
  sendGameOver,
  pendingGarbageFromServer,
  opponentFromServer,
  opponentAliveFromServer,
  winnerFromServer,
}: TetrisBattleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ghostEnabled, setGhostEnabled] = useState(true);
  const hasInitialized = useRef(false);

  // ゲーム状態
  const gameStateRef = useRef({
    field: Array(FIELD_ROW).fill(null).map(() => Array(FIELD_COL).fill(0)),
    tetro: TETRO_TYPES[1] as TetroType,
    tetroType: 1,
    rotation: 0,
    lastRotation: false,
    tetroX: SPAWN_X,
    tetroY: 0,
    score: 0,
    lines: 0,
    level: 1,
    combo: 0,
    b2b: false,
    bag: [] as number[],
    nextQueue: [] as number[],
    holdPiece: null as number | null,
    canHold: true,
    gameOver: false,
    seed: 0,
    random: (() => Math.random()) as () => number,
    lockTimer: null as ReturnType<typeof setTimeout> | null,
    lockMoves: 0,
    lastClearWasTetris: false,
  });

  const [localPendingGarbage, setLocalPendingGarbage] = useState(0);
  const [, forceUpdate] = useState({});
  const [nextPieces, setNextPieces] = useState<number[]>([]);
  const [holdPieceDisplay, setHoldPieceDisplay] = useState<number | null>(null);
  const [canHoldDisplay, setCanHoldDisplay] = useState(true);

  // タッチ端末（スマホ・タブレット）用レイアウト: 画面サイズから盤面のマスの大きさを決める
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [isTouch, setIsTouch] = useState(false);
  useEffect(() => {
    const update = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      // 幅だけで判定すると iPad（820px）や横向きのスマホで操作ボタンが出なかった
      setIsTouch(window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);
  const compact = viewport.w > 0 && isTouch;
  const landscape = compact && viewport.w > viewport.h;
  // 縦: 上部バー 44 + スコア行 28 + 操作ボタン 72 + 余白、右カラム 84 + メーター 14
  // 横: 盤面は高さいっぱい、左右に操作カラム（各 176）
  const blockSize = !compact
    ? BLOCK_SIZE
    : landscape
      ? Math.max(10, Math.min(40, Math.floor(Math.min((viewport.h - 16) / FIELD_ROW, (viewport.w - 2 * 176 - 24) / FIELD_COL))))
      : Math.max(10, Math.min(40, Math.floor(Math.min((viewport.h - 44 - 28 - 72 - 20) / FIELD_ROW, (viewport.w - 84 - 14 - 24) / FIELD_COL))));

  // サーバーからのpendingGarbageを同期
  useEffect(() => {
    setLocalPendingGarbage(pendingGarbageFromServer);
  }, [pendingGarbageFromServer]);

  // 初期化（seedを受け取ったら一度だけ実行）
  useEffect(() => {
    if (seed && !hasInitialized.current) {
      hasInitialized.current = true;
      initGame(seed);
      setIsPlaying(true);
    }
  }, [seed]);

  // ゲーム初期化
  const initGame = useCallback((seed: number) => {
    const random = seededRandom(seed);
    const state = gameStateRef.current;

    state.field = Array(FIELD_ROW).fill(null).map(() => Array(FIELD_COL).fill(0));
    state.score = 0;
    state.lines = 0;
    state.level = 1;
    state.combo = 0;
    state.b2b = false;
    state.holdPiece = null;
    state.canHold = true;
    state.gameOver = false;
    state.seed = seed;
    state.random = random;
    state.lockMoves = 0;
    state.lastClearWasTetris = false;

    // 7-bag初期化
    state.bag = generateBag(random);
    state.nextQueue = [];
    for (let i = 0; i < 3; i++) {
      if (state.bag.length === 0) {
        state.bag = generateBag(random);
      }
      state.nextQueue.push(state.bag.pop()!);
    }

    // 最初のピース
    spawnPiece();
    setLocalPendingGarbage(0);
    forceUpdate({});
  }, []);

  // ピース生成
  const spawnPiece = useCallback(() => {
    const state = gameStateRef.current;

    if (state.bag.length === 0) {
      state.bag = generateBag(state.random);
    }
    state.nextQueue.push(state.bag.pop()!);
    const nextType = state.nextQueue.shift()!;

    state.tetroType = nextType;
    state.rotation = 0;
    state.lastRotation = false;
    state.tetro = getPieceMatrix(nextType, 0);
    state.tetroX = SPAWN_X;
    state.tetroY = 0;
    state.canHold = true;
    state.lockMoves = 0;

    // NEXT表示を更新
    setNextPieces([...state.nextQueue.slice(0, 3)]);
    setCanHoldDisplay(true);

    // 衝突チェック
    if (checkCollision(0, 0)) {
      state.gameOver = true;
      sendGameOver();
    }
  }, [sendGameOver]);

  // 衝突判定
  const checkCollision = useCallback((mx: number, my: number, newTetro?: TetroType): boolean => {
    const state = gameStateRef.current;
    const tetro = newTetro || state.tetro;

    for (let y = 0; y < TETRO_SIZE; y++) {
      for (let x = 0; x < TETRO_SIZE; x++) {
        if (tetro[y]?.[x]) {
          const nx = state.tetroX + x + mx;
          const ny = state.tetroY + y + my;
          if (ny < 0 || nx < 0 || ny >= FIELD_ROW || nx >= FIELD_COL) return true;
          if (state.field[ny]?.[nx]) return true;
        }
      }
    }
    return false;
  }, []);

  // ピース移動
  const movePiece = useCallback((dx: number, dy: number): boolean => {
    if (!checkCollision(dx, dy)) {
      gameStateRef.current.tetroX += dx;
      gameStateRef.current.tetroY += dy;
      gameStateRef.current.lastRotation = false;
      gameStateRef.current.lockMoves++;
      forceUpdate({});
      return true;
    }
    return false;
  }, [checkCollision]);

  // 回転
  const rotatePiece = useCallback((clockwise: boolean) => {
    const state = gameStateRef.current;
    // ソロと同じ SRS 回転（O ミノは回転しない）
    const result = tryRotatePiece(state.field, state.tetroType, state.rotation, state.tetroX, state.tetroY, clockwise ? 1 : -1);
    if (!result) return false;
    state.tetro = result.matrix;
    state.rotation = result.rotation;
    state.tetroX = result.x;
    state.tetroY = result.y;
    state.lastRotation = true;
    state.lockMoves++;
    forceUpdate({});
    return true;
  }, []);

  // ハードドロップ
  const hardDrop = useCallback(() => {
    const state = gameStateRef.current;
    let dropDistance = 0;

    while (!checkCollision(0, 1)) {
      state.tetroY++;
      dropDistance++;
    }

    state.score += dropDistance * 2;
    lockPiece();
  }, [checkCollision]);

  // ピース固定
  const lockPiece = useCallback(() => {
    const state = gameStateRef.current;

    // フィールドに固定
    for (let y = 0; y < TETRO_SIZE; y++) {
      for (let x = 0; x < TETRO_SIZE; x++) {
        if (state.tetro[y]?.[x]) {
          const ny = state.tetroY + y;
          const nx = state.tetroX + x;
          if (ny >= 0 && ny < FIELD_ROW && nx >= 0 && nx < FIELD_COL) {
            state.field[ny][nx] = state.tetroType;
          }
        }
      }
    }

    // T スピン判定（3 コーナールール。最後の操作が回転のときのみ）
    const isTSpinPlacement =
      state.tetroType === 4 && state.lastRotation && isTSpinPosition(state.field, state.tetroX, state.tetroY);

    // ライン消去チェック（昇順で収集 - splice/unshiftが正しく動作するため）
    const clearedLines: number[] = [];
    for (let y = 0; y < FIELD_ROW; y++) {
      if (state.field[y].every((cell) => cell !== 0)) {
        clearedLines.push(y);
      }
    }

    if (clearedLines.length > 0) {
      // ライン消去
      for (const line of clearedLines) {
        state.field.splice(line, 1);
        state.field.unshift(Array(FIELD_COL).fill(0));
      }

      // スコア計算
      const lineScores = [0, 100, 300, 500, 800];
      let points = lineScores[clearedLines.length] || 0;

      // Tスピン判定（簡易版）
      const isTSpin = isTSpinPlacement;
      let attackType: AttackType = 'single';

      if (clearedLines.length === 1) attackType = isTSpin ? 'tspinSingle' : 'single';
      else if (clearedLines.length === 2) attackType = isTSpin ? 'tspinDouble' : 'double';
      else if (clearedLines.length === 3) attackType = isTSpin ? 'tspinTriple' : 'triple';
      else if (clearedLines.length === 4) attackType = 'tetris';

      // B2Bチェック
      const isTetrisOrTSpin = clearedLines.length === 4 || isTSpin;
      if (isTetrisOrTSpin && state.lastClearWasTetris) {
        points = Math.floor(points * 1.5);
        state.b2b = true;
      } else {
        state.b2b = false;
      }
      state.lastClearWasTetris = isTetrisOrTSpin;

      // コンボ
      state.combo++;
      points += state.combo * 50;

      // パーフェクトクリア
      const isPerfectClear = state.field.every((row) => row.every((cell) => cell === 0));
      if (isPerfectClear) {
        points += 3000;
        attackType = 'perfectClear';
      }

      state.score += points * state.level;
      state.lines += clearedLines.length;

      // レベルアップ
      const newLevel = Math.floor(state.lines / 10) + 1;
      if (newLevel > state.level && newLevel <= 15) {
        state.level = newLevel;
      }

      // 攻撃送信
      sendAttack(attackType, state.combo, state.b2b);

      // おじゃま相殺
      const attackLines = ATTACK_TABLE[attackType] + (state.combo > 1 ? state.combo - 1 : 0) + (state.b2b ? 1 : 0);
      if (localPendingGarbage > 0 && attackLines > 0) {
        const offset = Math.min(localPendingGarbage, attackLines);
        const remaining = localPendingGarbage - offset;
        setLocalPendingGarbage(0);
        consumeGarbage(offset);
        // 相殺後に残ったお邪魔を即座に追加
        if (remaining > 0) {
          addGarbageLines(remaining);
          consumeGarbage(remaining);
        }
      }
    } else {
      state.combo = 0;

      // おじゃまブロック追加
      if (localPendingGarbage > 0) {
        const linesToAdd = localPendingGarbage;  // 先に値を保存
        addGarbageLines(linesToAdd);
        setLocalPendingGarbage(0);
        consumeGarbage(linesToAdd);  // 保存した値を使用
      }
    }

    // フィールド更新を送信
    sendFieldUpdate(state.field, state.score, state.lines, state.level);

    // ゲームオーバー判定: 一番上の行(row 0)にブロックがあったら負け
    if (state.field[0].some((cell) => cell !== 0)) {
      state.gameOver = true;
      sendGameOver();
      return;
    }

    // 次のピース
    spawnPiece();
    forceUpdate({});
  }, [sendAttack, sendFieldUpdate, consumeGarbage, spawnPiece, localPendingGarbage, sendGameOver]);

  // おじゃまブロック追加（ぷよテト仕様: 70%で同じ穴位置を継続）
  const addGarbageLines = useCallback((lines: number) => {
    const state = gameStateRef.current;
    let holePos = Math.floor(state.random() * FIELD_COL);

    for (let i = 0; i < lines; i++) {
      state.field.shift();
      const garbageLine = Array(FIELD_COL).fill(8); // 8 = garbage color
      garbageLine[holePos] = 0;
      state.field.push(garbageLine);

      // ぷよテト仕様: 70%の確率で同じ穴位置、30%で変更
      if (state.random() > 0.7) {
        holePos = Math.floor(state.random() * FIELD_COL);
      }
    }
  }, []);

  // ホールド
  const holdPiece = useCallback(() => {
    const state = gameStateRef.current;
    if (!state.canHold) return;

    const currentType = state.tetroType;
    if (state.holdPiece === null) {
      state.holdPiece = currentType;
      spawnPiece();
    } else {
      const holdType = state.holdPiece;
      state.holdPiece = currentType;
      state.tetroType = holdType;
      state.rotation = 0;
      state.lastRotation = false;
      state.tetro = getPieceMatrix(holdType, 0);
      state.tetroX = SPAWN_X;
      state.tetroY = 0;
    }
    state.canHold = false;
    setHoldPieceDisplay(state.holdPiece);
    setCanHoldDisplay(false);
    forceUpdate({});
  }, [spawnPiece]);

  // タッチ操作（スマホ）: ボタンとキーボードで同じ処理を使う
  type TouchAction = 'left' | 'right' | 'down' | 'rotate' | 'rotateCcw' | 'hardDrop' | 'hold';
  const doAction = (action: TouchAction) => {
    if (!isPlaying || gameStateRef.current.gameOver) return;
    switch (action) {
      case 'left':
        movePiece(-1, 0);
        break;
      case 'right':
        movePiece(1, 0);
        break;
      case 'down':
        if (movePiece(0, 1)) gameStateRef.current.score += 1;
        break;
      case 'rotate':
        rotatePiece(true);
        break;
      case 'rotateCcw':
        rotatePiece(false);
        break;
      case 'hardDrop':
        hardDrop();
        break;
      case 'hold':
        holdPiece();
        break;
    }
    forceUpdate({});
  };
  const doActionRef = useRef(doAction);
  doActionRef.current = doAction;

  // 左右・下は押しっぱなしで連続移動
  const repeatRef = useRef<{ delay: ReturnType<typeof setTimeout> | null; timer: ReturnType<typeof setInterval> | null }>({ delay: null, timer: null });
  const stopRepeat = useCallback(() => {
    if (repeatRef.current.delay) clearTimeout(repeatRef.current.delay);
    if (repeatRef.current.timer) clearInterval(repeatRef.current.timer);
    repeatRef.current = { delay: null, timer: null };
  }, []);
  const pressAction = (action: TouchAction) => {
    stopRepeat();
    doActionRef.current(action);
    if (action === 'left' || action === 'right' || action === 'down') {
      repeatRef.current.delay = setTimeout(() => {
        repeatRef.current.timer = setInterval(() => doActionRef.current(action), action === 'down' ? 50 : 70);
      }, 170);
    }
  };
  useEffect(() => stopRepeat, [stopRepeat]);
  useEffect(() => {
    if (!isPlaying) stopRepeat();
  }, [isPlaying, stopRepeat]);

  // 盤面のタップ = 回転、左右ドラッグ = 指に合わせて移動、下へ素早くスワイプ = ハードドロップ
  const touchStartRef = useRef<{ x: number; y: number; t: number; lastX: number; moved: boolean } | null>(null);
  const handleBoardTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, t: Date.now(), lastX: t.clientX, moved: false };
  };
  const handleBoardTouchMove = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    if (!start) return;
    const t = e.touches[0];
    const step = Math.max(blockSize, 16);
    // ドラッグ中に 1 マス分動くごとに移動する
    while (t.clientX - start.lastX >= step) {
      doActionRef.current('right');
      start.lastX += step;
      start.moved = true;
    }
    while (start.lastX - t.clientX >= step) {
      doActionRef.current('left');
      start.lastX -= step;
      start.moved = true;
    }
  };
  const handleBoardTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const min = 30;
    if (!start.moved && Date.now() - start.t < 250 && Math.abs(dx) < min && Math.abs(dy) < min) doActionRef.current('rotate');
    else if (!start.moved && dy > min * 2 && dy > Math.abs(dx)) doActionRef.current('hardDrop');
    else if (!start.moved && dy > min && dy > Math.abs(dx)) doActionRef.current('down');
  };

  // スマホのプレイ中はページのスクロールを止める
  useEffect(() => {
    if (!compact) return;
    const { body, documentElement } = document;
    const prevOverflow = body.style.overflow;
    const prevOverscroll = documentElement.style.overscrollBehavior;
    body.style.overflow = 'hidden';
    documentElement.style.overscrollBehavior = 'none';
    return () => {
      body.style.overflow = prevOverflow;
      documentElement.style.overscrollBehavior = prevOverscroll;
    };
  }, [compact]);

  // キー入力（ソロモードと同じe.codeを使用）
  useEffect(() => {
    if (!isPlaying || gameStateRef.current.gameOver) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // ゲーム操作キーはすべてデフォルト動作を防止（スクロール等）
      const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space', 'KeyX', 'KeyZ', 'KeyC', 'ShiftLeft', 'ShiftRight'];
      if (gameKeys.includes(e.code)) {
        e.preventDefault();
      }

      switch (e.code) {
        case 'ArrowLeft':
          movePiece(-1, 0);
          break;
        case 'ArrowRight':
          movePiece(1, 0);
          break;
        case 'ArrowDown':
          // ソフトドロップ: スコア+1（ソロモードと同じ）
          if (movePiece(0, 1)) {
            gameStateRef.current.score += 1;
          }
          break;
        case 'ArrowUp':
        case 'KeyX':
          rotatePiece(true);
          break;
        case 'KeyZ':
          rotatePiece(false);
          break;
        case 'Space':
          hardDrop();
          break;
        case 'KeyC':
        case 'ShiftLeft':
        case 'ShiftRight':
          holdPiece();
          break;
        case 'KeyG':
          setGhostEnabled(g => !g);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, movePiece, rotatePiece, hardDrop, holdPiece]);

  // 自動落下
  useEffect(() => {
    if (!isPlaying || gameStateRef.current.gameOver) return;

    const speed = LEVEL_SPEEDS[Math.min(gameStateRef.current.level - 1, LEVEL_SPEEDS.length - 1)];
    const interval = setInterval(() => {
      if (!movePiece(0, 1)) {
        // 接地
        if (!gameStateRef.current.lockTimer) {
          gameStateRef.current.lockTimer = setTimeout(() => {
            if (checkCollision(0, 1)) {
              lockPiece();
            }
            gameStateRef.current.lockTimer = null;
          }, LOCK_DELAY);
        }
      } else {
        if (gameStateRef.current.lockTimer) {
          clearTimeout(gameStateRef.current.lockTimer);
          gameStateRef.current.lockTimer = null;
        }
      }
    }, speed);

    return () => clearInterval(interval);
  }, [isPlaying, movePiece, checkCollision, lockPiece]);

  // 描画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = gameStateRef.current;
    // 高解像度の画面でもくっきり描く（内部解像度を devicePixelRatio 倍にする）
    const W = FIELD_COL * blockSize;
    const H = FIELD_ROW * blockSize;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const pw = Math.round(W * dpr);
    const ph = Math.round(H * dpr);
    if (canvas.width !== pw) canvas.width = pw;
    if (canvas.height !== ph) canvas.height = ph;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 背景
    ctx.fillStyle = '#0f0f1a';
    ctx.fillRect(0, 0, W, H);

    // グリッド
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 1;
    for (let y = 0; y <= FIELD_ROW; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * blockSize);
      ctx.lineTo(FIELD_COL * blockSize, y * blockSize);
      ctx.stroke();
    }
    for (let x = 0; x <= FIELD_COL; x++) {
      ctx.beginPath();
      ctx.moveTo(x * blockSize, 0);
      ctx.lineTo(x * blockSize, FIELD_ROW * blockSize);
      ctx.stroke();
    }

    // 危険ライン
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(0, 2 * blockSize);
    ctx.lineTo(FIELD_COL * blockSize, 2 * blockSize);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // フィールド
    for (let y = 0; y < FIELD_ROW; y++) {
      for (let x = 0; x < FIELD_COL; x++) {
        if (state.field[y][x]) {
          drawBlock(ctx, x, y, state.field[y][x]);
        }
      }
    }

    // ゴーストピース
    if (ghostEnabled) {
      let ghostY = state.tetroY;
      while (!checkCollisionAt(state.tetroX, ghostY + 1, state.tetro)) {
        ghostY++;
      }
      ctx.globalAlpha = 0.3;
      for (let y = 0; y < TETRO_SIZE; y++) {
        for (let x = 0; x < TETRO_SIZE; x++) {
          if (state.tetro[y]?.[x]) {
            drawBlock(ctx, state.tetroX + x, ghostY + y, state.tetroType);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    // 現在のピース
    for (let y = 0; y < TETRO_SIZE; y++) {
      for (let x = 0; x < TETRO_SIZE; x++) {
        if (state.tetro[y]?.[x]) {
          drawBlock(ctx, state.tetroX + x, state.tetroY + y, state.tetroType);
        }
      }
    }

    // ゲームオーバー
    if (state.gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('K.O.', W / 2, H / 2);
    }

    function drawBlock(ctx: CanvasRenderingContext2D, x: number, y: number, type: number) {
      const color = COLORS[type] || COLORS[8];
      ctx.fillStyle = color;
      ctx.fillRect(x * blockSize + 1, y * blockSize + 1, blockSize - 2, blockSize - 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(x * blockSize + 1, y * blockSize + 1, blockSize - 2, 2);
      ctx.fillRect(x * blockSize + 1, y * blockSize + 1, 2, blockSize - 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(x * blockSize + 1, y * blockSize + blockSize - 3, blockSize - 2, 2);
      ctx.fillRect(x * blockSize + blockSize - 3, y * blockSize + 1, 2, blockSize - 2);
    }

    function checkCollisionAt(x: number, y: number, tetro: TetroType): boolean {
      for (let ty = 0; ty < TETRO_SIZE; ty++) {
        for (let tx = 0; tx < TETRO_SIZE; tx++) {
          if (tetro[ty]?.[tx]) {
            const nx = x + tx;
            const ny = y + ty;
            if (ny < 0 || nx < 0 || ny >= FIELD_ROW || nx >= FIELD_COL) return true;
            if (state.field[ny]?.[nx]) return true;
          }
        }
      }
      return false;
    }
  });

  // HOLD/NEXT描画
  const drawPreview = useCallback((canvasId: string, type: number | null, size: number = PREVIEW_BLOCK_SIZE) => {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f0f1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (type === null || type === 0) return;

    const tetro = TETRO_TYPES[type];
    const color = COLORS[type];

    for (let y = 0; y < TETRO_SIZE; y++) {
      for (let x = 0; x < TETRO_SIZE; x++) {
        if (tetro[y]?.[x]) {
          ctx.fillStyle = color;
          ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.fillRect(x * size + 1, y * size + 1, size - 2, 2);
          ctx.fillRect(x * size + 1, y * size + 1, 2, size - 2);
        }
      }
    }
  }, []);

  // HOLD/NEXT描画更新
  useEffect(() => {
    drawPreview('battle-hold-canvas', holdPieceDisplay, 16);
    nextPieces.forEach((piece, index) => {
      drawPreview(`battle-next-canvas-${index}`, piece, 14);
    });
  }, [holdPieceDisplay, nextPieces, drawPreview, compact]);

  const handleLeave = () => {
    onLeave();
  };

  // 相手がゲームオーバーになったらisPlayingをfalseに
  useEffect(() => {
    if (!opponentAliveFromServer && isPlaying && !gameStateRef.current.gameOver) {
      // 相手が負けたので勝利
      setIsPlaying(false);
    }
  }, [opponentAliveFromServer, isPlaying]);

  // 勝敗が決まったら
  useEffect(() => {
    if (winnerFromServer) {
      setIsPlaying(false);
    }
  }, [winnerFromServer]);

  const isWinner = !!winnerFromServer && (myPlayerId ? winnerFromServer.id === myPlayerId : winnerFromServer.nickname === nickname);

  const state = gameStateRef.current;
  const opponentField = opponentFromServer?.field ?? EMPTY_OPPONENT_FIELD;
  const opponentName = opponentFromServer?.nickname || opponentNickname || '相手';

  // 勝敗表示（ニックネームが同じでも判定できるよう ID で比較）
  const resultOverlay = winnerFromServer && (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[110] p-4">
      <div className="text-center space-y-6 w-full max-w-xs">
        <div className="text-6xl">{isWinner ? '🏆' : '😢'}</div>
        <h2 className={`text-4xl font-bold ${isWinner ? 'text-yellow-500' : 'text-white'}`}>
          {isWinner ? 'WIN!' : 'LOSE'}
        </h2>
        <p className="text-gray-300 break-all">勝者: {winnerFromServer.nickname}</p>
        <div className="space-y-3">
          <button
            onClick={onRematch}
            className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90"
          >
            再戦する
          </button>
          <button
            onClick={handleLeave}
            className="w-full px-6 py-3 bg-card border border-border rounded-lg font-medium hover:bg-accent"
          >
            ロビーに戻る
          </button>
        </div>
      </div>
    </div>
  );

  const soundButton = (
    <button
      onClick={() => setSoundEnabled(!soundEnabled)}
      className="p-2 hover:bg-accent rounded"
      aria-label={soundEnabled ? '効果音をオフ' : '効果音をオン'}
    >
      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
    </button>
  );

  if (compact) {
    const controlButton = (action: TouchAction, label: string, icon: React.ReactNode, className = 'bg-muted') => (
      <button
        type="button"
        key={action}
        aria-label={label}
        onPointerDown={(e) => {
          e.preventDefault();
          pressAction(action);
        }}
        onPointerUp={stopRepeat}
        onPointerLeave={stopRepeat}
        onPointerCancel={stopRepeat}
        onContextMenu={(e) => e.preventDefault()}
        className={`flex items-center justify-center w-11 h-11 rounded-xl active:scale-95 transition-transform ${className}`}
      >
        {icon}
      </button>
    );
    const holdBtn = controlButton('hold', 'ホールド', <Square size={20} className="text-purple-500" />, 'bg-purple-500/20');
    const leftBtn = controlButton('left', '左へ移動', <ArrowLeft size={22} />);
    const downBtn = controlButton('down', '下へ移動', <ArrowDown size={22} />);
    const rightBtn = controlButton('right', '右へ移動', <ArrowRight size={22} />);
    const ccwBtn = controlButton('rotateCcw', '左回転', <RotateCcw size={22} className="text-primary" />, 'bg-primary/20');
    const cwBtn = controlButton('rotate', '回転', <RotateCw size={22} className="text-primary" />, 'bg-primary/20');
    const dropBtn = controlButton('hardDrop', 'ハードドロップ', <ChevronsDown size={22} className="text-yellow-500" />, 'bg-yellow-500/20');

    const boardW = FIELD_COL * blockSize;
    const boardH = FIELD_ROW * blockSize;
    const garbageFill = Math.min(100, (localPendingGarbage / 12) * 100);

    const garbageMeter = (
      <div
        className="relative w-2.5 bg-card border border-border rounded overflow-hidden shrink-0"
        style={{ height: boardH + 4 }}
        aria-label={`おじゃま ${localPendingGarbage}`}
      >
        <div
          className={`absolute bottom-0 w-full ${localPendingGarbage >= 8 ? 'bg-red-500' : localPendingGarbage >= 4 ? 'bg-orange-500' : 'bg-yellow-500'}`}
          style={{ height: `${garbageFill}%` }}
        />
      </div>
    );
    const board = (
      <canvas
        ref={canvasRef}
        data-testid="tetris-battle-board"
        className="border-2 border-primary rounded shrink-0"
        style={{ imageRendering: 'pixelated', width: boardW + 4, height: boardH + 4 }}
        onTouchStart={handleBoardTouchStart}
        onTouchMove={handleBoardTouchMove}
        onTouchEnd={handleBoardTouchEnd}
      />
    );
    const scoreRow = (
      <div className="flex gap-4 text-center leading-tight">
        <div>
          <div className="text-[10px] text-muted-foreground">スコア</div>
          <div className="text-xs font-bold tabular-nums text-primary">{state.score.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground">ライン</div>
          <div className="text-xs font-bold tabular-nums">{state.lines}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground">レベル</div>
          <div className="text-xs font-bold tabular-nums">{state.level}</div>
        </div>
      </div>
    );
    const holdBox = (
      <div className="flex flex-col items-center">
        <span className="text-[10px] text-muted-foreground">ホールド</span>
        <canvas id="battle-hold-canvas" width={64} height={64} className={`rounded w-9 h-9 ${!canHoldDisplay ? 'opacity-40' : ''}`} />
      </div>
    );
    const nextBox = (
      <div className="flex flex-col items-center">
        <span className="text-[10px] text-muted-foreground">ネクスト</span>
        <div className="flex flex-col items-center gap-0.5">
          {[0, 1, 2].map((index) => (
            <canvas
              key={index}
              id={`battle-next-canvas-${index}`}
              width={56}
              height={56}
              className={`rounded ${index === 0 ? 'w-9 h-9' : 'w-6 h-6 opacity-60'}`}
            />
          ))}
        </div>
      </div>
    );
    const opponentMini = (
      <TetrisOpponentField
        field={opponentField}
        nickname={opponentName}
        score={opponentFromServer?.score ?? 0}
        lines={opponentFromServer?.lines ?? 0}
        level={opponentFromServer?.level ?? 1}
        isAlive={opponentAliveFromServer}
        scale={landscape ? 0.26 : 0.22}
        compact
      />
    );
    const leaveButton = (
      <button onClick={handleLeave} className="flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowLeft className="w-4 h-4" />
        退出
      </button>
    );

    if (landscape) {
      // 横向き: 盤面を高さいっぱいに中央へ、左右に操作ボタン
      return (
        <div
          data-testid="tetris-battle-mobile"
          className="fixed inset-0 z-[100] bg-background flex items-center justify-center gap-3 px-2 touch-none select-none overscroll-none"
          style={{ height: '100dvh' }}
        >
          {resultOverlay}
          <div className="flex flex-col items-center justify-between h-full py-2 shrink-0" style={{ width: 176 }}>
            <div className="w-full flex items-center justify-between">
              {leaveButton}
              {soundButton}
            </div>
            <div className="flex items-start gap-3">
              {holdBox}
              {scoreRow}
            </div>
            <div data-testid="tetris-battle-controls" className="grid grid-cols-3 gap-2">
              {holdBtn}
              {downBtn}
              <span />
              {leftBtn}
              <span />
              {rightBtn}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {garbageMeter}
            {board}
          </div>
          <div className="flex flex-col items-center justify-between h-full py-2 shrink-0" style={{ width: 176 }}>
            <div className="flex items-start gap-3">
              {nextBox}
              <div style={{ width: 80 }}>{opponentMini}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ccwBtn}
              {cwBtn}
              <span />
              {dropBtn}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        data-testid="tetris-battle-mobile"
        className="fixed inset-0 z-[100] bg-background flex flex-col touch-none select-none overscroll-none"
        style={{ height: '100dvh' }}
      >
        {resultOverlay}
        {/* 上部バー */}
        <div className="flex items-center justify-between px-2 shrink-0" style={{ height: 44 }}>
          {leaveButton}
          <div className="text-xs text-muted-foreground font-mono truncate">
            {isShareableRoomCode(roomCode) ? `ルーム ${roomCode}` : ''}
          </div>
          {soundButton}
        </div>

        {/* 盤面 + 右カラム */}
        <div className="flex-1 min-h-0 flex items-center justify-center gap-1.5 px-2">
          {garbageMeter}
          <div className="flex flex-col items-center gap-1 shrink-0">
            {board}
            {scoreRow}
          </div>
          <div className="flex flex-col items-center gap-1.5 shrink-0" style={{ width: 72 }}>
            {holdBox}
            {nextBox}
            {opponentMini}
          </div>
        </div>

        {/* 操作ボタン */}
        <div
          data-testid="tetris-battle-controls"
          className="flex items-center justify-center gap-1.5 shrink-0 pb-[env(safe-area-inset-bottom)]"
          style={{ height: 72 }}
        >
          {holdBtn}
          {leftBtn}
          {downBtn}
          {rightBtn}
          {ccwBtn}
          {cwBtn}
          {dropBtn}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center bg-background p-4">
      {/* ヘッダー */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-4">
        <button
          onClick={handleLeave}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          退出
        </button>
        <div className="text-sm text-muted-foreground font-mono">
          {isShareableRoomCode(roomCode) ? `ルーム ${roomCode}` : ''}
        </div>
        {soundButton}
      </div>

      {resultOverlay}

      {/* ゲームエリア */}
      <div className="flex items-start gap-4">
        {/* 左パネル - ホールド */}
        <div className="flex flex-col gap-2">
          <div className="bg-card border border-border rounded-lg p-2">
            <div className="text-xs text-muted-foreground tracking-wider mb-1">ホールド</div>
            <canvas
              id="battle-hold-canvas"
              width={64}
              height={64}
              className={`rounded w-16 h-16 ${!canHoldDisplay ? 'opacity-40' : ''}`}
            />
          </div>
        </div>

        {/* 自分のフィールド */}
        <div className="flex gap-2">
          <TetrisGarbageMeter
            pendingGarbage={localPendingGarbage}
            height={FIELD_ROW * BLOCK_SIZE}
          />
          <div className="flex flex-col items-center gap-2">
            <div className="max-w-[16rem] truncate text-lg font-bold" title={nickname}>{nickname} (あなた)</div>
            <canvas
              ref={canvasRef}
              className="border-4 border-primary rounded-lg"
              style={{ imageRendering: 'pixelated', width: FIELD_COL * BLOCK_SIZE + 8, height: FIELD_ROW * BLOCK_SIZE + 8 }}
            />
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xs text-muted-foreground">スコア</div>
                <div className="font-mono font-bold">{state.score.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">ライン</div>
                <div className="font-mono font-bold">{state.lines}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">レベル</div>
                <div className="font-mono font-bold">{state.level}</div>
              </div>
            </div>
          </div>
        </div>

        {/* ネクスト */}
        <div className="flex flex-col gap-2">
          <div className="bg-card border border-border rounded-lg p-2">
            <div className="text-xs text-muted-foreground tracking-wider mb-1">ネクスト</div>
            <div className="flex flex-col gap-1">
              {[0, 1, 2].map((index) => (
                <canvas
                  key={index}
                  id={`battle-next-canvas-${index}`}
                  width={56}
                  height={56}
                  className={`rounded w-14 h-14 ${index === 0 ? '' : 'opacity-60'}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* VS */}
        <div className="flex flex-col items-center justify-center self-center">
          <div className="text-4xl font-bold text-primary">VS</div>
        </div>

        {/* 相手のフィールド（盤面がまだ届いていないときは空の盤面） */}
        <div className="flex flex-col items-center">
          <TetrisOpponentField
            field={opponentField}
            nickname={opponentName}
            score={opponentFromServer?.score ?? 0}
            lines={opponentFromServer?.lines ?? 0}
            level={opponentFromServer?.level ?? 1}
            isAlive={opponentAliveFromServer}
            scale={0.7}
          />
        </div>
      </div>

      {/* 操作説明 */}
      <div className="mt-6 text-xs text-muted-foreground text-center">
        ← → 移動 | ↓ 落下 | ↑/X 回転 | Z 逆回転 | SPACE ハードドロップ | C/Shift ホールド | G ゴースト
      </div>
    </div>
  );
}
