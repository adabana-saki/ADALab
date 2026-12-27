'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTetrisLeaderboard, LEADERBOARD_PERIOD_LABELS, type LeaderboardPeriod } from '@/hooks/useTetrisLeaderboard';
import { useGameAchievements } from '@/hooks/useGameAchievements';
import {
  RotateCw,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  Play,
  RotateCcw,
  ChevronsDown,
  Square,
  Pause,
  Trophy,
  Zap,
  Flame,
  Clock,
  Volume2,
  VolumeX,
  Medal,
  X,
  Ghost,
  Music,
  Palette,
  Timer,
  Infinity,
  Settings,
  Award,
  BarChart3,
  Calendar,
} from 'lucide-react';
import { AchievementToast } from './AchievementToast';
import { AchievementPanel } from './AchievementPanel';
import { StatsPanel } from './StatsPanel';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { ShareButton } from './ShareButton';
import { useAuth } from '@/contexts/AuthContext';
import { AuthModal } from '@/components/auth/AuthModal';
import {
  FIELD_COL,
  FIELD_ROW,
  TETRO_SIZE,
  TETRO_TYPES,
  SPAWN_X,
  getPieceMatrix,
  tryRotatePiece,
  clearFullLines,
  isTSpinPosition,
} from '@/lib/tetris-engine';
import { useGameTracking } from '@/hooks/useGameTracking';
import { NextGames } from '@/components/games/NextGames';

// ゲーム設定
const BLOCK_SIZE = 28;
const BOARD_W = FIELD_COL * BLOCK_SIZE;
const BOARD_H = FIELD_ROW * BLOCK_SIZE;
const PREVIEW_BLOCK_SIZE = 16;
const NEXT_COUNT = 3;

// 時間経過による加速設定
const TIME_ACCELERATION_INTERVAL = 30000;
const TIME_ACCELERATION_AMOUNT = 50;
const MIN_SPEED = 50;

// ロック遅延
const LOCK_DELAY = 500; // 500ms
const MAX_LOCK_MOVES = 15; // 最大移動回数

// パーフェクトクリアボーナス
const PERFECT_CLEAR_BONUS = 3000;

// ゲームモード
type GameMode = 'endless' | 'sprint' | 'timeAttack';
const SPRINT_LINES = 40;
const TIME_ATTACK_DURATION = 120; // 2分（秒）

// キーバインド設定
interface KeyBindings {
  moveLeft: string[];
  moveRight: string[];
  softDrop: string[];
  hardDrop: string[];
  rotateClockwise: string[];
  rotateCounterClockwise: string[];
  hold: string[];
  pause: string[];
}

const DEFAULT_KEY_BINDINGS: KeyBindings = {
  moveLeft: ['ArrowLeft'],
  moveRight: ['ArrowRight'],
  softDrop: ['ArrowDown'],
  hardDrop: ['Space'],
  rotateClockwise: ['ArrowUp', 'KeyX'],
  rotateCounterClockwise: ['KeyZ'],
  hold: ['KeyC', 'ShiftLeft', 'ShiftRight'],
  pause: ['KeyP', 'Escape'],
};

const KEY_BINDING_LABELS: Record<keyof KeyBindings, string> = {
  moveLeft: '左移動',
  moveRight: '右移動',
  softDrop: 'ソフトドロップ',
  hardDrop: 'ハードドロップ',
  rotateClockwise: '右回転',
  rotateCounterClockwise: '左回転',
  hold: 'ホールド',
  pause: 'ポーズ',
};

// レベルごとの落下速度（ミリ秒）
const LEVEL_SPEEDS = [800, 720, 640, 560, 480, 400, 320, 240, 160, 100, 80, 60, 50, 40, 30];

// BGMトラック
type BgmTrack = 'none' | 'block-dance-1' | 'block-dance-2';
const BGM_TRACKS: { id: BgmTrack; label: string; src?: string }[] = [
  { id: 'none', label: 'OFF' },
  { id: 'block-dance-1', label: 'BGM 1', src: '/audio/block-dance-1.mp3' },
  { id: 'block-dance-2', label: 'BGM 2', src: '/audio/block-dance-2.mp3' },
];

// テーマ
type ThemeType = 'classic' | 'neon' | 'pastel' | 'monochrome';
const THEMES: Record<ThemeType, { colors: string[]; bg: string; grid: string }> = {
  classic: {
    colors: ['#1a1a2e', '#06b6d4', '#f97316', '#3b82f6', '#a855f7', '#eab308', '#ef4444', '#22c55e'],
    bg: '#0f0f1a',
    grid: '#1a1a2e',
  },
  neon: {
    colors: ['#0a0a0f', '#00ffff', '#ff6600', '#0066ff', '#ff00ff', '#ffff00', '#ff0066', '#00ff66'],
    bg: '#0a0a0f',
    grid: '#1a1a2e',
  },
  pastel: {
    colors: ['#f5f5f5', '#87ceeb', '#ffb347', '#89cff0', '#dda0dd', '#f0e68c', '#ffb6c1', '#98fb98'],
    bg: '#2a2a3a',
    grid: '#3a3a4a',
  },
  monochrome: {
    colors: ['#1a1a1a', '#ffffff', '#cccccc', '#999999', '#666666', '#e0e0e0', '#b0b0b0', '#808080'],
    bg: '#0a0a0a',
    grid: '#2a2a2a',
  },
};

type TetroType = number[][];

interface GameStats {
  score: number;
  lines: number;
  level: number;
  combo: number;
  highScore: number;
  backToBack: number;
  tSpins: number;
  tetrises: number;
  playTime: number;
  piecesPlaced: number;
  perfectClears: number;
}

// LeaderboardEntry is imported from useTetrisLeaderboard hook

interface LineClearAnimation {
  lines: number[];
  frame: number;
  maxFrames: number;
}

// Leaderboard is now managed by useTetrisLeaderboard hook

// サウンドエンジン（BGM対応）
class SoundEngine {
  private audioContext: AudioContext | null = null;
  private enabled: boolean = true;
  private seVolume: number = 0.5;
  private bgmEnabled: boolean = true;
  private bgmPlaying: boolean = false;
  private bgmTrack: BgmTrack = 'none';
  private audioElement: HTMLAudioElement | null = null;
  private bgmVolume: number = 0.5;

  init() {
    if (typeof window !== 'undefined' && !this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  setSeVolume(volume: number) {
    this.seVolume = Math.max(0, Math.min(1, volume));
  }

  getSeVolume() {
    return this.seVolume;
  }

  setBgmEnabled(enabled: boolean) {
    this.bgmEnabled = enabled;
    if (!enabled) {
      this.stopBgm();
    }
  }

  setBgmTrack(track: BgmTrack) {
    const wasPlaying = this.bgmPlaying;
    this.stopBgm();
    this.bgmTrack = track;
    if (wasPlaying && track !== 'none') {
      this.startBgm();
    }
  }

  getBgmTrack() {
    return this.bgmTrack;
  }

  setBgmVolume(volume: number) {
    this.bgmVolume = Math.max(0, Math.min(1, volume));
    if (this.audioElement) {
      this.audioElement.volume = this.bgmVolume;
    }
  }

  getBgmVolume() {
    return this.bgmVolume;
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'square', volume: number = 0.1) {
    if (!this.enabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;
    // 効果音音量を適用
    const actualVolume = volume * this.seVolume;
    gainNode.gain.setValueAtTime(actualVolume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  move() { this.playTone(200, 0.05, 'square', 0.05); }
  rotate() { this.playTone(300, 0.08, 'square', 0.08); }
  drop() { this.playTone(150, 0.1, 'square', 0.1); }
  lock() { this.playTone(180, 0.08, 'triangle', 0.08); }

  lineClear(lines: number) {
    const baseFreq = 400;
    for (let i = 0; i < lines; i++) {
      setTimeout(() => this.playTone(baseFreq + i * 100, 0.15, 'sine', 0.15), i * 50);
    }
  }

  tetris() {
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.2), i * 80);
    });
  }

  tSpin() {
    this.playTone(600, 0.1, 'sine', 0.15);
    setTimeout(() => this.playTone(800, 0.15, 'sine', 0.15), 100);
  }

  perfectClear() {
    [523, 659, 784, 880, 1047, 1319].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.25, 'sine', 0.25), i * 100);
    });
  }

  levelUp() {
    [400, 500, 600, 800].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.1, 'sine', 0.1), i * 60);
    });
  }

  gameOver() {
    [400, 350, 300, 250, 200].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.2, 'sawtooth', 0.1), i * 100);
    });
  }

  hold() { this.playTone(250, 0.08, 'triangle', 0.1); }
  countdown() { this.playTone(440, 0.15, 'sine', 0.2); }
  countdownGo() { this.playTone(880, 0.3, 'sine', 0.3); }

  startBgm() {
    if (!this.bgmEnabled || this.bgmPlaying || this.bgmTrack === 'none') return;
    if (typeof document !== 'undefined' && document.hidden) return;

    // MP3ファイル再生
    const track = BGM_TRACKS.find(t => t.id === this.bgmTrack);
    if (!track?.src) return;

    this.audioElement = new Audio(track.src);
    this.audioElement.loop = true; // ループ再生
    this.audioElement.volume = this.bgmVolume;
    this.audioElement.play().catch(() => {
      // 自動再生がブロックされた場合は無視
    });
    this.bgmPlaying = true;
  }

  stopBgm() {
    this.bgmPlaying = false;

    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.audioElement = null;
    }
  }

  pauseBgm() {
    if (this.audioElement) {
      this.audioElement.pause();
    }
  }

  resumeBgm() {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (this.audioElement && this.bgmPlaying) {
      this.audioElement.play().catch(() => {});
    }
  }
}

const soundEngine = new SoundEngine();

// ハイスコアを保存（ライン消去時だけでなく、ハードドロップ等の得点で終わった場合も）
function saveHighScore(stats: { score: number; highScore: number }): void {
  if (stats.score > stats.highScore) {
    stats.highScore = stats.score;
    try {
      localStorage.setItem('tetris-highscore-v2', stats.score.toString());
    } catch {
      // ignore
    }
  }
}

export function TetrisGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stats, setStats] = useState<GameStats>({
    score: 0, lines: 0, level: 1, combo: 0, highScore: 0,
    backToBack: 0, tSpins: 0, tetrises: 0, playTime: 0,
    piecesPlaced: 0, perfectClears: 0,
  });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [nextPieces, setNextPieces] = useState<number[]>([1, 2, 3]);
  const [holdPiece, setHoldPiece] = useState<number | null>(null);
  const [canHold, setCanHold] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [seVolume, setSeVolume] = useState(0.5);
  const [bgmEnabled, setBgmEnabled] = useState(false);
  const [bgmTrack, setBgmTrack] = useState<BgmTrack>('none');
  const [bgmVolume, setBgmVolume] = useState(0.5);
  const [lastAction, setLastAction] = useState<string>('');
  const [timeBonus, setTimeBonus] = useState(0);
  const [showNicknameInput, setShowNicknameInput] = useState(false);
  const [pendingScore, setPendingScore] = useState<{ score: number; lines: number; level: number; time: number } | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // 認証状態
  const { user, profile } = useAuth();

  // 新機能の状態
  const [ghostEnabled, setGhostEnabled] = useState(true);
  const [gameMode, setGameMode] = useState<GameMode>('endless');
  const [showModeSelect, setShowModeSelect] = useState(false);
  const [theme, setTheme] = useState<ThemeType>('classic');
  const [showSettings, setShowSettings] = useState(false);
  const [keyBindings, setKeyBindings] = useState<KeyBindings>(DEFAULT_KEY_BINDINGS);
  const [editingKey, setEditingKey] = useState<keyof KeyBindings | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [lineClearAnim, setLineClearAnim] = useState<LineClearAnimation | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  // ライン消去とタイマーは handleGameOver より前に作られるので、ref ごしに呼ぶ
  const finishRef = useRef<(cleared?: boolean) => void>(() => {});

  // モバイル（タッチ）レイアウト用
  const [isTouch, setIsTouch] = useState(false);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const update = () => {
      setIsTouch(window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  // ページを離れたら BGM を止める（止めないと、ほかのページに移っても流れ続ける）
  // 画面が隠れたとき（スマホで画面を消す・タブを切り替える）も止める。
  // テトリスは隠れるとゲーム自体が一時停止になるので、戻っても BGM はプレイを再開したときに鳴らす
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) soundEngine.pauseBgm();
    };
    const onPageHide = () => soundEngine.stopBgm();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      soundEngine.stopBgm();
    };
  }, []);

  // グローバルリーダーボード（D1 API）
  const {
    leaderboard,
    period: leaderboardPeriod,
    setPeriod: setLeaderboardPeriod,
    isLoading: _leaderboardLoading,
    error: _leaderboardError,
    submitScore,
    isRankingScore,
  } = useTetrisLeaderboard({ mode: gameMode });

  // ゲーム実績・統計システム
  const {
    achievements: userAchievements,
    stats: gameStats,
    recentUnlocks,
    checkAchievements,
    updateStats,
    clearRecentUnlocks,
    getProgress,
    getAllAchievements,
  } = useGameAchievements();

  // 実績・統計パネル表示状態
  const [showAchievements, setShowAchievements] = useState(false);
  const [showStatsPanel, setShowStatsPanel] = useState(false);

  // タッチ操作用
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const gameState = useRef({
    field: [] as number[][],
    tetro: [] as TetroType,
    tetroType: 0,
    rotation: 0,
    tetroX: 0,
    tetroY: 0,
    nextQueue: [] as number[],
    holdType: null as number | null,
    canHold: true,
    stats: { score: 0, lines: 0, level: 1, combo: 0, highScore: 0, backToBack: 0, tSpins: 0, tetrises: 0, playTime: 0, piecesPlaced: 0, perfectClears: 0 },
    gameOver: false,
    isPaused: false,
    lastRotation: false,
    lastKick: false,
    startTime: 0,
    pausedAt: 0,
    timeAcceleration: 0,
    // ロック遅延
    lockTimer: 0,
    lockMoves: 0,
    isLocking: false,
    // ゲームモード
    mode: 'endless' as GameMode,
    randomFunc: Math.random,
  });

  // テーマカラー取得
  const getColors = useCallback(() => THEMES[theme].colors, [theme]);

  // 初期化
  useEffect(() => {
    const savedHighScore = localStorage.getItem('tetris-highscore-v2');
    if (savedHighScore) {
      const highScore = parseInt(savedHighScore, 10);
      gameState.current.stats.highScore = highScore;
      setStats((s) => ({ ...s, highScore }));
    }

    // Leaderboard is now managed by useTetrisLeaderboard hook (D1 API)

    const savedTheme = localStorage.getItem('tetris-theme') as ThemeType;
    if (savedTheme && THEMES[savedTheme]) setTheme(savedTheme);

    const savedGhost = localStorage.getItem('tetris-ghost');
    if (savedGhost !== null) setGhostEnabled(savedGhost === 'true');

    const savedKeyBindings = localStorage.getItem('tetris-keybindings');
    if (savedKeyBindings) {
      try {
        const parsed = JSON.parse(savedKeyBindings) as KeyBindings;
        setKeyBindings(parsed);
      } catch {
        // 無効なデータの場合はデフォルトを使用
      }
    }

    const savedBgmTrack = localStorage.getItem('tetris-bgm-track') as BgmTrack;
    if (savedBgmTrack && BGM_TRACKS.some(t => t.id === savedBgmTrack)) {
      setBgmTrack(savedBgmTrack);
      soundEngine.setBgmTrack(savedBgmTrack);
      if (savedBgmTrack !== 'none') {
        setBgmEnabled(true);
      }
    }

    const savedBgmVolume = localStorage.getItem('tetris-bgm-volume');
    if (savedBgmVolume !== null) {
      const vol = parseFloat(savedBgmVolume);
      if (!isNaN(vol)) {
        setBgmVolume(vol);
        soundEngine.setBgmVolume(vol);
      }
    }

    // 効果音 ON/OFF（以前は保存しておらず、再読み込みすると常に ON に戻っていた）
    const savedSoundEnabled = localStorage.getItem('tetris-sound-enabled');
    if (savedSoundEnabled !== null) setSoundEnabled(savedSoundEnabled === 'true');

    const savedSeVolume = localStorage.getItem('tetris-se-volume');
    if (savedSeVolume !== null) {
      const vol = parseFloat(savedSeVolume);
      if (!isNaN(vol)) {
        setSeVolume(vol);
        soundEngine.setSeVolume(vol);
      }
    }

    soundEngine.init();
  }, []);

  // リーダーボード送信（D1 API経由）
  // ログインユーザーのニックネームを取得
  const userNickname = profile?.displayName || profile?.email?.split('@')[0] || 'ゲスト';

  const submitToLeaderboard = useCallback(async () => {
    if (!pendingScore || !user || !profile || isSubmitting) return;
    setIsSubmitting(true);
    const entry = {
      nickname: userNickname.slice(0, 20),
      score: pendingScore.score,
      lines: pendingScore.lines,
      level: pendingScore.level,
      // 日付だけにすると UTC の日付になり、日本の朝9時までの記録が「今日」に出ない
      date: new Date().toISOString(),
      mode: gameState.current.mode,
      time: pendingScore.time,
    };
    try {
      await submitScore(entry);
      setShowNicknameInput(false);
      setPendingScore(null);
      setShowLeaderboard(true);
    } finally {
      setIsSubmitting(false);
    }
  }, [pendingScore, user, profile, userNickname, submitScore, isSubmitting]);

  // ログイン後にpendingScoreがあればモーダルを再表示
  useEffect(() => {
    if (user && profile && pendingScore && !showNicknameInput) {
      setShowNicknameInput(true);
    }
  }, [user, profile, pendingScore, showNicknameInput]);

  // サウンド設定
  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  // モーダルは Escape で閉じる（ゲームのポーズより優先）
  useEscapeKey(showSettings, () => setShowSettings(false));
  useEscapeKey(showModeSelect, () => setShowModeSelect(false));
  useEscapeKey(showLeaderboard, () => setShowLeaderboard(false));

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('tetris-sound-enabled', String(next));
      return next;
    });
  }, []);

  useEffect(() => {
    soundEngine.setSeVolume(seVolume);
    localStorage.setItem('tetris-se-volume', seVolume.toString());
  }, [seVolume]);

  useEffect(() => {
    soundEngine.setBgmEnabled(bgmEnabled);
    soundEngine.setBgmTrack(bgmTrack);
    if (bgmEnabled && bgmTrack !== 'none' && isStarted && !gameOver && !isPaused) {
      soundEngine.startBgm();
      // ポーズから戻った場合は再開
      soundEngine.resumeBgm();
    } else if (!isStarted || gameOver) {
      soundEngine.stopBgm();
    } else if (isPaused) {
      soundEngine.pauseBgm();
    }
  }, [bgmEnabled, bgmTrack, isStarted, gameOver, isPaused]);

  // BGMトラック変更時に保存
  useEffect(() => {
    localStorage.setItem('tetris-bgm-track', bgmTrack);
  }, [bgmTrack]);

  // BGM音量変更時に保存
  useEffect(() => {
    localStorage.setItem('tetris-bgm-volume', bgmVolume.toString());
    soundEngine.setBgmVolume(bgmVolume);
  }, [bgmVolume]);

  // BGMトラック変更ハンドラ
  const handleBgmTrackChange = useCallback((track: BgmTrack) => {
    setBgmTrack(track);
    if (track !== 'none') {
      setBgmEnabled(true);
    } else {
      setBgmEnabled(false);
    }
  }, []);

  // テーマ保存
  useEffect(() => {
    localStorage.setItem('tetris-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('tetris-ghost', ghostEnabled.toString());
  }, [ghostEnabled]);

  // キーバインド保存
  useEffect(() => {
    localStorage.setItem('tetris-keybindings', JSON.stringify(keyBindings));
  }, [keyBindings]);

  // フィールド初期化
  const initField = useCallback(() => {
    const field: number[][] = [];
    for (let y = 0; y < FIELD_ROW; y++) {
      field[y] = Array(FIELD_COL).fill(0);
    }
    return field;
  }, []);

  // 7-bag方式
  const generateBag = useCallback(() => {
    const bag = [1, 2, 3, 4, 5, 6, 7];
    const rand = gameState.current.randomFunc;
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag;
  }, []);

  const refillQueue = useCallback(() => {
    while (gameState.current.nextQueue.length < NEXT_COUNT + 1) {
      gameState.current.nextQueue.push(...generateBag());
    }
  }, [generateBag]);

  // resetHold=false はホールドからの呼び出し（同じピースで 2 回ホールドできないようにする）
  const spawnTetro = useCallback((resetHold: boolean = true) => {
    refillQueue();
    const type = gameState.current.nextQueue.shift()!;
    gameState.current.tetroType = type;
    gameState.current.rotation = 0;
    gameState.current.tetro = getPieceMatrix(type, 0);
    gameState.current.tetroX = SPAWN_X;
    gameState.current.tetroY = 0;
    if (resetHold) gameState.current.canHold = true;
    gameState.current.lastRotation = false;
    gameState.current.lastKick = false;
    gameState.current.isLocking = false;
    gameState.current.lockMoves = 0;
    gameState.current.lockTimer = 0;
    setNextPieces([...gameState.current.nextQueue.slice(0, NEXT_COUNT)]);
    setCanHold(gameState.current.canHold);
  }, [refillQueue]);

  // 衝突判定
  const checkCollision = useCallback((mx: number, my: number, newTetro?: TetroType) => {
    const { field, tetro, tetroX, tetroY } = gameState.current;
    const checkTetro = newTetro || tetro;
    for (let y = 0; y < TETRO_SIZE; y++) {
      for (let x = 0; x < TETRO_SIZE; x++) {
        if (checkTetro[y]?.[x]) {
          const nx = tetroX + mx + x;
          const ny = tetroY + my + y;
          if (ny < 0 || nx < 0 || ny >= FIELD_ROW || nx >= FIELD_COL || field[ny]?.[nx]) {
            return true;
          }
        }
      }
    }
    return false;
  }, []);

  const getGhostY = useCallback(() => {
    let ghostY = gameState.current.tetroY;
    while (!checkCollision(0, ghostY - gameState.current.tetroY + 1)) {
      ghostY++;
    }
    return ghostY;
  }, [checkCollision]);

  const detectTSpin = useCallback(() => {
    const { tetroType, tetroX, tetroY, field, lastRotation } = gameState.current;
    if (tetroType !== 4 || !lastRotation) return false;
    return isTSpinPosition(field, tetroX, tetroY);
  }, []);

  // SRS 回転（dir: 1 = 右回転, -1 = 左回転）
  const tryRotate = useCallback((dir: 1 | -1 = 1) => {
    const g = gameState.current;
    const result = tryRotatePiece(g.field, g.tetroType, g.rotation, g.tetroX, g.tetroY, dir);
    if (!result) return false;
    g.tetro = result.matrix;
    g.rotation = result.rotation;
    g.tetroX = result.x;
    g.tetroY = result.y;
    g.lastRotation = true;
    g.lastKick = result.kickIndex !== 0;
    // ロック遅延リセット
    if (g.isLocking && g.lockMoves < MAX_LOCK_MOVES) {
      g.lockMoves++;
      g.lockTimer = Date.now();
    }
    soundEngine.rotate();
    return true;
  }, []);

  // パーフェクトクリア判定
  const isPerfectClear = useCallback(() => {
    return gameState.current.field.every(row => row.every(cell => cell === 0));
  }, []);

  const fixTetro = useCallback(() => {
    const { field, tetro, tetroType, tetroX, tetroY, stats } = gameState.current;
    for (let y = 0; y < TETRO_SIZE; y++) {
      for (let x = 0; x < TETRO_SIZE; x++) {
        if (tetro[y]?.[x]) {
          field[tetroY + y][tetroX + x] = tetroType;
        }
      }
    }
    stats.piecesPlaced++;
    soundEngine.lock();
  }, []);

  // ライン消去（フィールドは同期的に更新し、アニメーションは見た目だけ）
  const checkLines = useCallback(() => {
    const { stats, mode } = gameState.current;
    // T スピン判定は消去前のフィールドで行う
    const isTSpin = detectTSpin();
    const { field: clearedField, cleared: linesToClear } = clearFullLines(gameState.current.field);
    const lineCount = linesToClear.length;

    if (lineCount > 0) {
      gameState.current.field = clearedField;
      // 消えた行をフラッシュ表示（見た目のみ）
      setLineClearAnim({ lines: linesToClear, frame: 0, maxFrames: 10 });

      let action = '';
      let basePoints = 0;

      if (isTSpin) {
        stats.tSpins++;
        if (lineCount === 1) { action = 'T-SPIN SINGLE!'; basePoints = 800; }
        else if (lineCount === 2) { action = 'T-SPIN DOUBLE!'; basePoints = 1200; }
        else if (lineCount === 3) { action = 'T-SPIN TRIPLE!'; basePoints = 1600; }
        soundEngine.tSpin();
      } else if (lineCount === 4) {
        action = 'TETRIS!';
        basePoints = 800;
        stats.tetrises++;
        soundEngine.tetris();
      } else {
        basePoints = [0, 100, 300, 500][lineCount] || 0;
        if (lineCount >= 2) action = ['', 'SINGLE', 'DOUBLE', 'TRIPLE'][lineCount];
        soundEngine.lineClear(lineCount);
      }

      // パーフェクトクリア判定
      if (isPerfectClear()) {
        action = 'PERFECT CLEAR!';
        basePoints += PERFECT_CLEAR_BONUS;
        stats.perfectClears++;
        soundEngine.perfectClear();
      }

      // Back-to-Back
      const isSpecial = lineCount === 4 || isTSpin;
      if (isSpecial && stats.backToBack > 0) {
        basePoints = Math.floor(basePoints * 1.5);
        action = 'B2B ' + action;
      }
      stats.backToBack = isSpecial ? stats.backToBack + 1 : 0;

      const points = (basePoints + stats.combo * 50) * stats.level;
      stats.score += points;
      stats.lines += lineCount;
      stats.combo++;

      if (action) {
        setLastAction(action);
        setTimeout(() => setLastAction(''), 1500);
      }

      // レベルアップ
      const newLevel = Math.floor(stats.lines / 10) + 1;
      if (newLevel > stats.level) {
        stats.level = Math.min(newLevel, LEVEL_SPEEDS.length);
        soundEngine.levelUp();
      }

      // ハイスコア
      if (stats.score > stats.highScore) {
        stats.highScore = stats.score;
        localStorage.setItem('tetris-highscore-v2', stats.score.toString());
      }

      setStats({ ...stats });

      // スプリントモードクリア判定
      if (mode === 'sprint' && stats.lines >= SPRINT_LINES) {
        finishRef.current(true);
      }
    } else {
      if (stats.combo > 0) {
        stats.combo = 0;
        setStats({ ...stats });
      }
    }

    return lineCount;
  }, [detectTSpin, isPerfectClear]);

  const holdTetro = useCallback(() => {
    if (!gameState.current.canHold) return;
    const currentType = gameState.current.tetroType;
    const holdType = gameState.current.holdType;
    gameState.current.holdType = currentType;
    gameState.current.canHold = false;
    setHoldPiece(currentType);
    setCanHold(false);
    soundEngine.hold();
    if (holdType) {
      gameState.current.tetroType = holdType;
      gameState.current.rotation = 0;
      gameState.current.tetro = getPieceMatrix(holdType, 0);
      gameState.current.tetroX = SPAWN_X;
      gameState.current.tetroY = 0;
      gameState.current.lastRotation = false;
      gameState.current.isLocking = false;
      gameState.current.lockMoves = 0;
    } else {
      // canHold は false のまま次のピースを出す
      spawnTetro(false);
    }
  }, [spawnTetro]);

  /** ゲームの終わり。cleared はスプリントとタイムアタックを最後までやりきったとき */
  const handleGameOver = useCallback((cleared = false) => {
    if (gameState.current.gameOver) return;
    gameState.current.gameOver = true;
    setGameOver(true);
    setGameComplete(cleared);
    if (cleared) soundEngine.levelUp();
    else soundEngine.gameOver();
    soundEngine.stopBgm();

    const finalStats = gameState.current.stats;
    saveHighScore(finalStats);
    setStats({ ...finalStats });

    // ゲーム統計を更新
    updateStats({
      totalGames: gameStats.totalGames + 1,
      totalLines: gameStats.totalLines + finalStats.lines,
      totalScore: gameStats.totalScore + finalStats.score,
      totalTetris: gameStats.totalTetris + finalStats.tetrises,
      totalTSpins: gameStats.totalTSpins + finalStats.tSpins,
      totalCombo: gameStats.totalCombo + finalStats.combo,
      maxCombo: Math.max(gameStats.maxCombo, finalStats.combo),
      highScore: Math.max(gameStats.highScore, finalStats.score),
      totalPlayTime: gameStats.totalPlayTime + finalStats.playTime,
    });

    // 実績チェック
    checkAchievements({
      totalGames: gameStats.totalGames + 1,
      totalLines: gameStats.totalLines + finalStats.lines,
      highScore: Math.max(gameStats.highScore, finalStats.score),
      maxCombo: Math.max(gameStats.maxCombo, finalStats.combo),
      totalTetris: gameStats.totalTetris + finalStats.tetrises,
      totalTSpins: gameStats.totalTSpins + finalStats.tSpins,
      totalPlayTime: gameStats.totalPlayTime + finalStats.playTime,
    });

    const finalScore = finalStats.score;
    // ライン 0 のゲーム（ハードドロップ点だけ）はランキング入りにしない。
    // スプリントは速さを競うので、クリアしたときだけ
    const eligible = finalStats.lines > 0 && (gameState.current.mode !== 'sprint' || cleared);
    if (eligible && isRankingScore(finalScore, finalStats.playTime)) {
      setPendingScore({
        score: finalScore,
        lines: finalStats.lines,
        level: finalStats.level,
        time: finalStats.playTime,
      });
      setShowNicknameInput(true);
    }
  }, [isRankingScore, updateStats, checkAchievements, gameStats]);
  finishRef.current = handleGameOver;

  const hardDrop = useCallback(() => {
    const ghostY = getGhostY();
    const dropDistance = ghostY - gameState.current.tetroY;
    gameState.current.tetroY = ghostY;
    gameState.current.stats.score += dropDistance * 2;
    gameState.current.lastRotation = false;
    setStats({ ...gameState.current.stats });

    fixTetro();
    checkLines();
    spawnTetro();

    if (checkCollision(0, 0)) {
      handleGameOver();
    }
  }, [getGhostY, fixTetro, checkLines, spawnTetro, checkCollision, handleGameOver]);

  const getCurrentSpeed = useCallback(() => {
    const baseSpeed = LEVEL_SPEEDS[Math.min(gameState.current.stats.level - 1, LEVEL_SPEEDS.length - 1)];
    const timeReduction = gameState.current.timeAcceleration;
    return Math.max(baseSpeed - timeReduction, MIN_SPEED);
  }, []);

  // 描画
  // 高解像度の画面や拡大表示でもくっきり描く: 内部解像度 = 表示倍率 × devicePixelRatio
  const renderScaleRef = useRef(1);
  const prepareCanvas = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    const sc = renderScaleRef.current;
    const pw = Math.round(BOARD_W * sc);
    const ph = Math.round(BOARD_H * sc);
    if (canvas.width !== pw) canvas.width = pw;
    if (canvas.height !== ph) canvas.height = ph;
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    prepareCanvas(canvas, ctx);

    const colors = getColors();
    const { field, tetro, tetroType, tetroX, tetroY, gameOver: isGameOver } = gameState.current;

    // フィールドが初期化されていない場合はカウントダウンのみ描画
    if (!field || field.length === 0) {
      ctx.fillStyle = THEMES[theme].bg;
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);
      if (countdown !== null) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, BOARD_W, BOARD_H);
        ctx.font = 'bold 72px sans-serif';
        ctx.fillStyle = countdown === 0 ? '#22c55e' : '#06b6d4';
        ctx.textAlign = 'center';
        ctx.fillText(countdown === 0 ? 'GO!' : countdown.toString(), BOARD_W / 2, BOARD_H / 2 + 20);
      }
      return;
    }

    // 背景
    ctx.fillStyle = THEMES[theme].bg;
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);

    // グリッド
    ctx.strokeStyle = THEMES[theme].grid;
    ctx.lineWidth = 1;
    for (let y = 0; y <= FIELD_ROW; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK_SIZE);
      ctx.lineTo(FIELD_COL * BLOCK_SIZE, y * BLOCK_SIZE);
      ctx.stroke();
    }
    for (let x = 0; x <= FIELD_COL; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK_SIZE, 0);
      ctx.lineTo(x * BLOCK_SIZE, FIELD_ROW * BLOCK_SIZE);
      ctx.stroke();
    }

    // ゲームオーバー警告ライン（DANGER ZONE）
    // 上から1行目の下に赤い破線を描画
    const dangerLineY = 1 * BLOCK_SIZE;
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(0, dangerLineY);
    ctx.lineTo(FIELD_COL * BLOCK_SIZE, dangerLineY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // フィールド
    for (let y = 0; y < FIELD_ROW; y++) {
      for (let x = 0; x < FIELD_COL; x++) {
        if (field[y][x]) {
          drawBlock(ctx, x, y, field[y][x], BLOCK_SIZE, colors);
        }
      }
    }

    // ライン消去アニメーション（消えた行の位置をフラッシュ。フィールドは消去済み）
    if (lineClearAnim) {
      const alpha = Math.max(0, 1 - lineClearAnim.frame / lineClearAnim.maxFrames) * 0.7;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      for (const y of lineClearAnim.lines) {
        ctx.fillRect(0, y * BLOCK_SIZE, FIELD_COL * BLOCK_SIZE, BLOCK_SIZE);
      }
    }

    // ゴーストピース
    if (!isGameOver && ghostEnabled) {
      const ghostY = getGhostY();
      ctx.globalAlpha = 0.3;
      for (let y = 0; y < TETRO_SIZE; y++) {
        for (let x = 0; x < TETRO_SIZE; x++) {
          if (tetro[y]?.[x]) {
            drawBlock(ctx, tetroX + x, ghostY + y, tetroType, BLOCK_SIZE, colors);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    // 現在のテトロミノ
    for (let y = 0; y < TETRO_SIZE; y++) {
      for (let x = 0; x < TETRO_SIZE; x++) {
        if (tetro[y]?.[x]) {
          drawBlock(ctx, tetroX + x, tetroY + y, tetroType, BLOCK_SIZE, colors);
        }
      }
    }

    // ゲームオーバー/クリア
    if (isGameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);
      ctx.font = 'bold 28px sans-serif';
      ctx.fillStyle = gameComplete ? '#22c55e' : '#ef4444';
      ctx.textAlign = 'center';
      ctx.fillText(gameComplete ? 'クリア！' : 'ゲームオーバー', BOARD_W / 2, BOARD_H / 2 - 30);
      ctx.font = '18px sans-serif';
      ctx.fillStyle = '#eab308';
      ctx.fillText(`スコア ${gameState.current.stats.score.toLocaleString()}`, BOARD_W / 2, BOARD_H / 2 + 10);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(isTouch ? '「もう一度」で再挑戦' : 'SPACE キーでもう一度', BOARD_W / 2, BOARD_H / 2 + 45);
    }

    // カウントダウン
    if (countdown !== null) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);
      ctx.font = 'bold 72px sans-serif';
      ctx.fillStyle = countdown === 0 ? '#22c55e' : '#06b6d4';
      ctx.textAlign = 'center';
      ctx.fillText(countdown === 0 ? 'GO!' : countdown.toString(), BOARD_W / 2, BOARD_H / 2 + 20);
    }
  }, [getGhostY, ghostEnabled, theme, getColors, lineClearAnim, countdown, gameComplete, isTouch]);

  const drawBlock = (ctx: CanvasRenderingContext2D, x: number, y: number, color: number, size: number, colors: string[]) => {
    const px = x * size;
    const py = y * size;
    const inset = size === BLOCK_SIZE ? 2 : 1;
    ctx.fillStyle = colors[color];
    ctx.fillRect(px + inset, py + inset, size - inset * 2, size - inset * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(px + inset, py + inset, size - inset * 2, 3);
    ctx.fillRect(px + inset, py + inset, 3, size - inset * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(px + size - inset - 3, py + inset, 3, size - inset * 2);
    ctx.fillRect(px + inset, py + size - inset - 3, size - inset * 2, 3);
  };

  const drawPreview = useCallback((canvasId: string, type: number | null, size: number = PREVIEW_BLOCK_SIZE) => {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const colors = getColors();
    // キャンバスをクリア（type === null でもクリアする）
    ctx.fillStyle = THEMES[theme].grid;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (type !== null && type > 0) {
      const tetro = TETRO_TYPES[type];
      // 4x4 の枠の中央に寄せる（I: 4x1, O: 列1-2, その他: 3x2 を左上詰め）
      const offsetX = type === 1 || type === 5 ? 0 : 0.5;
      const offsetY = type === 1 ? 0.5 : 1;
      for (let y = 0; y < TETRO_SIZE; y++) {
        for (let x = 0; x < TETRO_SIZE; x++) {
          if (tetro[y][x]) {
            const px = (x + offsetX) * size;
            const py = (y + offsetY) * size;
            ctx.fillStyle = colors[type];
            ctx.fillRect(px + 1, py + 1, size - 2, size - 2);
          }
        }
      }
    }
  }, [getColors, theme]);

  useEffect(() => {
    drawPreview('hold-canvas', holdPiece, 18);
    drawPreview('hold-canvas-m', holdPiece, 14);
    nextPieces.forEach((piece, index) => {
      drawPreview(`next-canvas-${index}`, piece, 14);
      drawPreview(`next-canvas-m-${index}`, piece, 14);
    });
  }, [holdPiece, nextPieces, drawPreview, isTouch, isStarted, countdown, gameOver]);

  // ポーズ切り替え（ポーズ中は経過時間を止める）
  const setPausedState = useCallback((paused: boolean) => {
    const g = gameState.current;
    if (g.isPaused === paused || g.gameOver) return;
    if (paused) {
      g.pausedAt = Date.now();
    } else if (g.pausedAt) {
      const pausedFor = Date.now() - g.pausedAt;
      g.startTime += pausedFor;
      if (g.isLocking) g.lockTimer += pausedFor;
      g.pausedAt = 0;
    }
    g.isPaused = paused;
    setIsPaused(paused);
  }, []);

  const togglePause = useCallback(() => {
    setPausedState(!gameState.current.isPaused);
  }, [setPausedState]);

  // 落下処理（ロック遅延対応）
  const drop = useCallback(() => {
    if (gameState.current.gameOver || gameState.current.isPaused) return;

    if (!checkCollision(0, 1)) {
      gameState.current.tetroY++;
      gameState.current.lastRotation = false;
      gameState.current.isLocking = false;
      gameState.current.lockMoves = 0;
    } else {
      // ロック遅延開始
      if (!gameState.current.isLocking) {
        gameState.current.isLocking = true;
        gameState.current.lockTimer = Date.now();
      } else if (Date.now() - gameState.current.lockTimer >= LOCK_DELAY ||
                 gameState.current.lockMoves >= MAX_LOCK_MOVES) {
        // ロック
        fixTetro();
        checkLines();
        spawnTetro();
        if (checkCollision(0, 0)) {
          handleGameOver();
        }
      }
    }
    draw();
  }, [checkCollision, fixTetro, checkLines, spawnTetro, draw, handleGameOver]);

  // キー入力
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // 入力欄（設定のキー割り当て・ニックネーム）ではゲーム操作をしない
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
    // カウントダウン中も Space / 矢印でページがスクロールしないようにする
    const isGameKey = e.code === 'Space' || e.code.startsWith('Arrow');
    if (countdown !== null) {
      if (isGameKey) e.preventDefault();
      return;
    }

    if (!isStarted) {
      if (e.code === 'Space') {
        e.preventDefault();
        setShowModeSelect(true);
      }
      return;
    }

    if (gameState.current.gameOver) {
      if (e.code === 'Space') {
        e.preventDefault();
        setShowModeSelect(true);
      }
      return;
    }

    // ポーズ判定（カスタムキーバインド使用）
    if (keyBindings.pause.includes(e.code)) {
      e.preventDefault();
      togglePause();
      return;
    }

    if (gameState.current.isPaused) return;

    e.preventDefault();

    const resetLockTimer = () => {
      if (gameState.current.isLocking && gameState.current.lockMoves < MAX_LOCK_MOVES) {
        gameState.current.lockMoves++;
        gameState.current.lockTimer = Date.now();
      }
    };

    // カスタムキーバインドでアクション判定
    if (keyBindings.moveLeft.includes(e.code)) {
      if (!checkCollision(-1, 0)) {
        gameState.current.tetroX--;
        gameState.current.lastRotation = false;
        resetLockTimer();
        soundEngine.move();
      }
    } else if (keyBindings.moveRight.includes(e.code)) {
      if (!checkCollision(1, 0)) {
        gameState.current.tetroX++;
        gameState.current.lastRotation = false;
        resetLockTimer();
        soundEngine.move();
      }
    } else if (keyBindings.softDrop.includes(e.code)) {
      if (!checkCollision(0, 1)) {
        gameState.current.tetroY++;
        gameState.current.stats.score += 1;
        gameState.current.lastRotation = false;
        setStats({ ...gameState.current.stats });
      }
    } else if (keyBindings.rotateClockwise.includes(e.code)) {
      tryRotate(1);
    } else if (keyBindings.rotateCounterClockwise.includes(e.code)) {
      tryRotate(-1);
    } else if (keyBindings.hardDrop.includes(e.code)) {
      hardDrop();
    } else if (keyBindings.hold.includes(e.code)) {
      holdTetro();
    } else if (e.code === 'KeyG') {
      // ゴースト切り替えは固定キー
      setGhostEnabled(g => !g);
    }
    draw();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStarted, checkCollision, tryRotate, hardDrop, holdTetro, draw, countdown, keyBindings, togglePause]);

  // タブ切り替え・フォーカス喪失で自動ポーズ
  useEffect(() => {
    if (!isStarted || gameOver || countdown !== null) return;
    const autoPause = () => setPausedState(true);
    const onVisibility = () => {
      if (document.hidden) autoPause();
    };
    window.addEventListener('blur', autoPause);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', autoPause);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isStarted, gameOver, countdown, setPausedState]);

  // ゲーム開始（カウントダウン付き）
  // startGame は BGM 設定などに依存して作り直されるので ref で最新を呼ぶ。
  // タイマーは保持して、再開始やアンマウント時に解除する。
  const startGameRef = useRef<() => void>(() => {});
  const countdownTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearCountdownTimers = useCallback(() => {
    countdownTimersRef.current.forEach(clearTimeout);
    countdownTimersRef.current = [];
  }, []);
  useEffect(() => clearCountdownTimers, [clearCountdownTimers]);

  const startGameWithCountdown = useCallback((mode: GameMode) => {
    clearCountdownTimers();
    setShowModeSelect(false);
    // PC では盤面の下端が画面外のまま始まらないよう、盤面全体が見える位置へ動かす
    // （スマホは全画面表示に切り替わるので不要）
    const board = canvasRef.current;
    if (board && !window.matchMedia('(pointer: coarse)').matches) {
      const r = board.getBoundingClientRect();
      if (r.top < 64 || r.bottom > window.innerHeight) {
        board.scrollIntoView({ block: r.height + 72 > window.innerHeight ? 'end' : 'center', behavior: 'smooth' });
      }
    }
    setGameMode(mode);
    gameState.current.mode = mode;
    gameState.current.randomFunc = Math.random;

    // カウントダウン開始
    setCountdown(3);
    soundEngine.countdown();

    const later = (fn: () => void, ms: number) => {
      countdownTimersRef.current.push(setTimeout(fn, ms));
    };
    later(() => { setCountdown(2); soundEngine.countdown(); }, 1000);
    later(() => { setCountdown(1); soundEngine.countdown(); }, 2000);
    later(() => {
      setCountdown(0);
      soundEngine.countdownGo();
    }, 3000);
    later(() => {
      setCountdown(null);
      startGameRef.current();
    }, 3500);
  }, [clearCountdownTimers]);

  const startGame = useCallback(() => {
    gameState.current.field = initField();
    gameState.current.stats = {
      score: 0, lines: 0, level: 1, combo: 0,
      highScore: gameState.current.stats.highScore,
      backToBack: 0, tSpins: 0, tetrises: 0, playTime: 0,
      piecesPlaced: 0, perfectClears: 0,
    };
    gameState.current.holdType = null;
    gameState.current.canHold = true;
    gameState.current.gameOver = false;
    gameState.current.isPaused = false;
    gameState.current.pausedAt = 0;
    gameState.current.nextQueue = [];
    gameState.current.startTime = Date.now();
    gameState.current.timeAcceleration = 0;
    gameState.current.isLocking = false;
    gameState.current.lockMoves = 0;

    setStats({ ...gameState.current.stats });
    setHoldPiece(null);
    setCanHold(true);
    setGameOver(false);
    setGameComplete(false);
    setIsPaused(false);
    setIsStarted(true);
    setLastAction('');
    setTimeBonus(0);

    refillQueue();
    spawnTetro();
    draw();

    if (bgmEnabled && bgmTrack !== 'none') soundEngine.startBgm();
  }, [initField, refillQueue, spawnTetro, draw, bgmEnabled, bgmTrack]);
  useEffect(() => {
    startGameRef.current = startGame;
  }, [startGame]);

  // Canvas初期化（タイトル表示）
  // 描画倍率が変わったとき（初回マウント直後も）にも呼ぶ。盤面が空のまま draw() すると
  // タイトルが消えて真っ暗な盤面になるため、開始前はこちらで描き直す。
  const drawTitle = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // カウントダウン中・プレイ中は盤面側の描画に任せる（タイトルで 3・2・1 を上書きしない）
    if (gameState.current.field.length > 0 || countdown !== null) {
      draw();
      return;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      prepareCanvas(canvas, ctx);
      ctx.fillStyle = THEMES[theme].bg;
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);
      ctx.font = 'bold 24px sans-serif';
      ctx.fillStyle = '#06b6d4';
      ctx.textAlign = 'center';
      ctx.fillText('TETRIS', BOARD_W / 2, BOARD_H / 2 - 30);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#94a3b8';
      if (!isTouch) ctx.fillText('SPACE キーでもスタートできます', BOARD_W / 2, BOARD_H / 2 + 10);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, isTouch, draw, countdown]);
  useEffect(() => {
    drawTitle();
  }, [drawTitle]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // キーバインド設定用リスナー
  useEffect(() => {
    if (!editingKey) return;

    const handleKeyBindingInput = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      // Escapeでキャンセル
      if (e.code === 'Escape') {
        setEditingKey(null);
        return;
      }

      // 新しいキーバインドを設定
      setKeyBindings(prev => ({
        ...prev,
        [editingKey]: [e.code],
      }));
      setEditingKey(null);
    };

    window.addEventListener('keydown', handleKeyBindingInput);
    return () => window.removeEventListener('keydown', handleKeyBindingInput);
  }, [editingKey]);

  // ゲームループ
  useEffect(() => {
    if (!isStarted || gameOver || isPaused || countdown !== null) return;
    const speed = getCurrentSpeed();
    const interval = setInterval(drop, speed);
    return () => clearInterval(interval);
  }, [isStarted, gameOver, isPaused, stats.level, timeBonus, drop, getCurrentSpeed, countdown]);

  // 時間加速 & タイムアタック判定
  useEffect(() => {
    if (!isStarted || gameOver || isPaused || countdown !== null) return;
    const timer = setInterval(() => {
      const elapsed = Date.now() - gameState.current.startTime;
      const newAcceleration = Math.floor(elapsed / TIME_ACCELERATION_INTERVAL) * TIME_ACCELERATION_AMOUNT;
      if (newAcceleration !== gameState.current.timeAcceleration) {
        gameState.current.timeAcceleration = newAcceleration;
        setTimeBonus(newAcceleration);
      }
      gameState.current.stats.playTime = Math.floor(elapsed / 1000);
      setStats({ ...gameState.current.stats });

      // タイムアタックモード終了判定
      if (gameState.current.mode === 'timeAttack') {
        const elapsedSeconds = Math.floor(elapsed / 1000);
        if (elapsedSeconds >= TIME_ATTACK_DURATION) {
          finishRef.current(true);
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isStarted, gameOver, isPaused, countdown]);

  // ライン消去アニメーション
  useEffect(() => {
    if (!lineClearAnim) return;
    const interval = setInterval(() => {
      setLineClearAnim(prev => {
        if (!prev || prev.frame >= prev.maxFrames) return null;
        return { ...prev, frame: prev.frame + 1 };
      });
      draw();
    }, 20);
    return () => clearInterval(interval);
  }, [lineClearAnim, draw]);

  // カウントダウン描画
  useEffect(() => {
    if (countdown !== null) {
      draw();
    }
  }, [countdown, draw]);

  // スワイプ操作
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || !isStarted || gameState.current.gameOver || gameState.current.isPaused) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const dt = Date.now() - touchStartRef.current.time;

    const minSwipe = 30;
    const maxTapTime = 200;

    if (dt < maxTapTime && Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) {
      // タップ = 回転
      tryRotate();
    } else if (Math.abs(dx) > Math.abs(dy)) {
      // 横スワイプ
      if (dx > minSwipe && !checkCollision(1, 0)) {
        gameState.current.tetroX++;
        soundEngine.move();
      } else if (dx < -minSwipe && !checkCollision(-1, 0)) {
        gameState.current.tetroX--;
        soundEngine.move();
      }
    } else {
      // 縦スワイプ
      if (dy > minSwipe * 2) {
        hardDrop();
      } else if (dy > minSwipe && !checkCollision(0, 1)) {
        gameState.current.tetroY++;
      }
    }
    draw();
    touchStartRef.current = null;
  };

  // モバイルコントロール
  const handleMobileControl = (action: string) => {
    if (!isStarted || gameState.current.gameOver || gameState.current.isPaused) return;
    switch (action) {
      case 'left':
        if (!checkCollision(-1, 0)) { gameState.current.tetroX--; soundEngine.move(); }
        break;
      case 'right':
        if (!checkCollision(1, 0)) { gameState.current.tetroX++; soundEngine.move(); }
        break;
      case 'down':
        if (!checkCollision(0, 1)) { gameState.current.tetroY++; }
        break;
      case 'rotate':
        tryRotate();
        break;
      case 'hardDrop':
        hardDrop();
        break;
      case 'hold':
        holdTetro();
        break;
    }
    draw();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getModeLabel = (mode: GameMode) => {
    const labels: Record<GameMode, string> = {
      endless: 'エンドレス',
      sprint: `スプリント (${SPRINT_LINES}ライン)`,
      timeAttack: `タイムアタック (${TIME_ATTACK_DURATION / 60}分)`,
    };
    return labels[mode];
  };

  useGameTracking('tetris', gameMode, gameOver ? 'over' : isStarted ? 'playing' : 'ready');

  // モバイルの全画面プレイ（カウントダウン〜ゲーム中）
  const mobilePlay = isTouch && (countdown !== null || (isStarted && !gameOver));
  const landscape = viewport.w > viewport.h;
  const cellSize = (() => {
    if (!mobilePlay || viewport.h === 0) return BLOCK_SIZE;
    const raw = landscape
      ? Math.min((viewport.h - 16) / FIELD_ROW, (viewport.w - 240) / FIELD_COL)
      : Math.min((viewport.h - 168) / FIELD_ROW, (viewport.w - 16) / FIELD_COL);
    return Math.max(12, Math.min(40, Math.floor(raw)));
  })();

  useEffect(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    renderScaleRef.current = dpr * (mobilePlay ? Math.max(1, cellSize / BLOCK_SIZE) : 1);
    drawTitle();
  }, [mobilePlay, cellSize, drawTitle]);

  // 全画面プレイ中はページのスクロールを止める
  useEffect(() => {
    if (!mobilePlay) return;
    const { body, documentElement } = document;
    const prevOverflow = body.style.overflow;
    const prevOverscroll = documentElement.style.overscrollBehavior;
    body.style.overflow = 'hidden';
    documentElement.style.overscrollBehavior = 'none';
    return () => {
      body.style.overflow = prevOverflow;
      documentElement.style.overscrollBehavior = prevOverscroll;
    };
  }, [mobilePlay]);

  const pauseButton = (
    <button
      type="button"
      onClick={togglePause}
      aria-label={isPaused ? '再開' : 'ポーズ'}
      title={isPaused ? '再開' : 'ポーズ'}
      className="flex items-center justify-center w-11 h-11 bg-muted rounded-lg"
      disabled={!isStarted || gameOver}
    >
      {isPaused ? <Play size={20} /> : <Pause size={20} />}
    </button>
  );

  const mobileHold = (
    <div className="flex flex-col items-center">
      <span className="text-[10px] text-muted-foreground">ホールド</span>
      <canvas id="hold-canvas-m" width={56} height={56} className={`rounded w-9 h-9 ${!canHold ? 'opacity-40' : ''}`} />
    </div>
  );

  const mobileNext = (
    <div className="flex flex-col items-center">
      <span className="text-[10px] text-muted-foreground">ネクスト</span>
      <div className={`flex ${landscape ? 'flex-col' : 'flex-row'} gap-1`}>
        {nextPieces.map((_, index) => (
          <canvas
            key={index}
            id={`next-canvas-m-${index}`}
            width={56}
            height={56}
            className={`rounded ${index === 0 ? 'w-9 h-9' : 'w-7 h-7 opacity-60'}`}
          />
        ))}
      </div>
    </div>
  );

  const mobileScore = (
    <div className={`flex ${landscape ? 'flex-col' : 'flex-row'} gap-2 text-center leading-tight`}>
      <div>
        <div className="text-[10px] text-muted-foreground">スコア</div>
        <div className="text-sm font-bold text-primary tabular-nums">{stats.score.toLocaleString()}</div>
      </div>
      <div>
        <div className="text-[10px] text-muted-foreground">{gameMode === 'sprint' ? `ライン/${SPRINT_LINES}` : 'ライン'}</div>
        <div className="text-sm font-bold tabular-nums">{stats.lines}</div>
      </div>
      <div>
        <div className="text-[10px] text-muted-foreground">{gameMode === 'timeAttack' ? '残り' : 'レベル'}</div>
        <div className="text-sm font-bold tabular-nums">
          {gameMode === 'timeAttack' ? formatTime(Math.max(0, TIME_ATTACK_DURATION - stats.playTime)) : stats.level}
        </div>
      </div>
    </div>
  );

  const controlButton = (action: string, label: string, icon: React.ReactNode, className = 'bg-muted') => (
    <button
      type="button"
      key={action}
      onClick={() => handleMobileControl(action)}
      aria-label={label}
      className={`flex items-center justify-center w-12 h-12 rounded-xl active:scale-95 transition-transform ${className}`}
    >
      {icon}
    </button>
  );
  const holdBtn = controlButton('hold', 'ホールド', <Square size={20} className="text-purple-500" />, 'bg-purple-500/20');
  const leftBtn = controlButton('left', '左へ移動', <ArrowLeft size={22} />);
  const downBtn = controlButton('down', '下へ移動', <ArrowDown size={22} />);
  const rightBtn = controlButton('right', '右へ移動', <ArrowRight size={22} />);
  const rotateBtn = controlButton('rotate', '回転', <RotateCw size={22} className="text-primary" />, 'bg-primary/20');
  const dropBtn = controlButton('hardDrop', 'ハードドロップ', <ChevronsDown size={22} className="text-yellow-500" />, 'bg-yellow-500/20');

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6">
      {/* 左サイドパネル */}
      <div className={`${mobilePlay ? 'hidden' : 'flex'} flex-wrap justify-center lg:flex-col gap-4 [&>*]:shrink-0 order-2 lg:order-1`}>
        <div className="bg-card border border-border rounded-lg p-3">
          <div className="text-xs text-muted-foreground tracking-wider mb-2 flex items-center gap-1">
            <Square size={12} />ホールド
          </div>
          <canvas id="hold-canvas" width={72} height={72} className={`rounded w-[72px] h-[72px] ${!canHold ? 'opacity-40' : ''}`} />
        </div>

        <div className="bg-card border border-border rounded-lg p-3">
          <div className="text-xs text-muted-foreground tracking-wider mb-1 flex items-center gap-1">
            <Zap size={12} />レベル
          </div>
          <div className="text-2xl font-bold text-primary">{stats.level}</div>
        </div>

        <div className="bg-card border border-border rounded-lg p-3">
          <div className="text-xs text-muted-foreground tracking-wider mb-1 flex items-center gap-1">
            <Clock size={12} />{gameMode === 'timeAttack' ? '残り時間' : 'タイム'}
          </div>
          {gameMode === 'timeAttack' ? (
            <>
              <div className={`text-lg font-mono ${Math.max(0, TIME_ATTACK_DURATION - stats.playTime) <= 10 ? 'text-red-500 animate-pulse' : 'text-foreground'}`}>
                {formatTime(Math.max(0, TIME_ATTACK_DURATION - stats.playTime))}
              </div>
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-primary transition-all duration-1000"
                  style={{ width: `${Math.max(0, (TIME_ATTACK_DURATION - stats.playTime) / TIME_ATTACK_DURATION * 100)}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="text-lg font-mono text-foreground">{formatTime(stats.playTime)}</div>
              {timeBonus > 0 && <div className="text-xs text-red-500">+{timeBonus}ms</div>}
            </>
          )}
        </div>

        {/* モード表示 */}
        {isStarted && (
          <div className="bg-card border border-border rounded-lg p-3">
            <div className="text-xs text-muted-foreground tracking-wider mb-1 flex items-center gap-1">
              <Timer size={12} />モード
            </div>
            <div className="text-sm font-medium">{getModeLabel(gameMode)}</div>
            {gameMode === 'sprint' && (
              <div className="text-xs text-muted-foreground">{stats.lines}/{SPRINT_LINES}</div>
            )}
            {gameMode === 'timeAttack' && (
              <div className="text-xs text-primary">{stats.playTime}秒経過</div>
            )}
          </div>
        )}
      </div>

      {/* メインゲーム（モバイルのプレイ中は全画面） */}
      <div
        data-testid="tetris-play-area"
        className={
          mobilePlay
            ? `fixed inset-0 z-[100] bg-background touch-none select-none overscroll-none flex ${
                landscape ? 'flex-row items-center justify-center gap-3 px-2' : 'flex-col items-center justify-between py-2 px-2'
              }`
            : 'flex flex-col items-center gap-4 order-1 lg:order-2 w-full lg:w-auto'
        }
        style={mobilePlay ? { height: '100dvh' } : undefined}
      >
        {/* モバイル: 上部バー（縦） / 左カラム（横） */}
        {mobilePlay && !landscape && (
          <div className="w-full flex items-center justify-between gap-2 px-1" style={{ height: 56 }}>
            {mobileHold}
            {mobileScore}
            {mobileNext}
            {pauseButton}
          </div>
        )}
        {mobilePlay && landscape && (
          <div className="flex flex-col items-center gap-3">
            {mobileHold}
            {mobileScore}
            <div className="grid grid-cols-2 gap-2">
              {holdBtn}
              {downBtn}
              {leftBtn}
              {rightBtn}
            </div>
          </div>
        )}

        {!mobilePlay && (
          <div className="flex gap-3 flex-wrap justify-center">
            <div className="bg-card border border-border rounded-lg px-4 py-2 text-center">
              <div className="text-xs text-muted-foreground tracking-wider">スコア</div>
              <div className="text-xl font-bold text-primary">{stats.score.toLocaleString()}</div>
            </div>
            <div className="bg-card border border-border rounded-lg px-4 py-2 text-center">
              <div className="text-xs text-muted-foreground tracking-wider">ライン</div>
              <div className="text-xl font-bold text-primary">{stats.lines}</div>
            </div>
            <div className="bg-card border border-border rounded-lg px-4 py-2 text-center">
              <div className="text-xs text-muted-foreground tracking-wider flex items-center gap-1 justify-center">
                <Trophy size={12} />ベスト
              </div>
              <div className="text-xl font-bold text-yellow-500">{stats.highScore.toLocaleString()}</div>
            </div>
          </div>
        )}

        {!mobilePlay && (lastAction || stats.combo > 1) && (
          <div className="flex flex-col items-center gap-1">
            {lastAction && <div className="text-lg font-bold text-cyan-400 animate-pulse">{lastAction}</div>}
            {stats.combo > 1 && (
              <div className="flex items-center gap-2 text-orange-500">
                <Flame size={16} /><span className="font-bold">{stats.combo} コンボ</span>
              </div>
            )}
          </div>
        )}

        <div
          className="relative touch-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <canvas
            ref={canvasRef}
            className="border-4 border-border rounded-lg shadow-2xl block max-w-full h-auto"
            style={
              mobilePlay
                ? { width: cellSize * FIELD_COL + 8, height: cellSize * FIELD_ROW + 8 }
                : { width: BOARD_W + 8, aspectRatio: `${BOARD_W + 8} / ${BOARD_H + 8}` }
            }
          />
          {/* 盤面上のスタートボタン（スマホでは操作ボタンが盤面の下に隠れるため、盤面の上で押せるようにする） */}
          {!mobilePlay && countdown === null && (!isStarted || gameOver) && !showModeSelect && (
            <div className="pointer-events-none absolute inset-x-0 bottom-[18%] flex justify-center">
              <button
                type="button"
                onClick={() => setShowModeSelect(true)}
                className="pointer-events-auto flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
              >
                {gameOver ? <RotateCcw size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                {gameOver ? 'もう一度' : 'スタート'}
              </button>
            </div>
          )}
          {mobilePlay && (lastAction || stats.combo > 1) && (
            <div className="pointer-events-none absolute top-2 inset-x-0 flex flex-col items-center gap-0.5">
              {lastAction && <div className="text-sm font-bold text-cyan-300 drop-shadow">{lastAction}</div>}
              {stats.combo > 1 && <div className="text-xs font-bold text-orange-400 drop-shadow">{stats.combo} コンボ</div>}
            </div>
          )}
          {isPaused && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center rounded-lg">
              <div className="text-center">
                <Pause size={40} className="mx-auto mb-2 text-white" />
                <div className="text-2xl font-bold text-white mb-4">一時停止中</div>
                <div className="flex flex-col gap-2 items-center">
                  <button
                    type="button"
                    onClick={() => setPausedState(false)}
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium"
                  >
                    再開
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameState.current.isPaused = false;
                      setIsPaused(false);
                      handleGameOver();
                      draw();
                    }}
                    className="px-6 py-2 bg-muted text-foreground rounded-lg text-sm"
                  >
                    やめる
                  </button>
                  {!isTouch && <div className="text-xs text-gray-400 mt-1">P キーでも再開できます</div>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* モバイル: 下部コントロール（縦） / 右カラム（横） */}
        {mobilePlay && !landscape && (
          <div data-testid="tetris-controls" className="flex items-center justify-center gap-2 pb-[env(safe-area-inset-bottom)]" style={{ height: 64 }}>
            {holdBtn}
            {leftBtn}
            {downBtn}
            {rightBtn}
            {rotateBtn}
            {dropBtn}
          </div>
        )}
        {mobilePlay && landscape && (
          <div data-testid="tetris-controls" className="flex flex-col items-center gap-3">
            {mobileNext}
            {pauseButton}
            <div className="flex flex-col gap-2">
              {rotateBtn}
              {dropBtn}
            </div>
          </div>
        )}

        {!mobilePlay && (
          <div className="w-full p-4 rounded-lg bg-muted/50 text-sm">
            <h3 className="font-bold mb-2">操作方法</h3>
            {isTouch ? (
              <ul className="space-y-1 text-muted-foreground">
                <li><strong>操作:</strong> 下のボタン / 盤面タップで回転</li>
                <li><strong>スワイプ:</strong> 左右で移動・下でハードドロップ</li>
                <li><strong>目標:</strong> ラインを揃えて消していこう</li>
              </ul>
            ) : (
              <ul className="space-y-1 text-muted-foreground">
                <li><strong>操作:</strong> ← → 移動 / ↓ 落下 / ↑・X 回転 / Z 逆回転</li>
                <li><strong>特殊:</strong> SPACE ハードドロップ / C・Shift ホールド / G ゴースト / P ポーズ</li>
                <li><strong>目標:</strong> ラインを揃えて消していこう</li>
              </ul>
            )}
          </div>
        )}

        {!mobilePlay && (
        <div className="flex gap-2 flex-wrap justify-center">
          {(!isStarted || gameOver) && (
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setShowModeSelect(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium">
              {gameOver ? <RotateCcw size={18} /> : <Play size={18} />}
              {gameOver ? 'もう一度' : 'スタート'}
            </motion.button>
          )}
          {isStarted && !gameOver && (
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={togglePause} className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg font-medium">
              {isPaused ? <Play size={18} /> : <Pause size={18} />}
              {isPaused ? '再開' : 'ポーズ'}
            </motion.button>
          )}
          {/* ゲームオーバー時のシェアボタン */}
          {gameOver && (
            <ShareButton
              score={stats.score}
              lines={stats.lines}
              level={stats.level}
              mode={gameMode === 'sprint' ? 'sprint' : gameMode === 'timeAttack' ? 'timeAttack' : 'marathon'}
            />
          )}
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={toggleSound} className="p-2 bg-muted rounded-lg" title={soundEnabled ? '効果音をオフ' : '効果音をオン'} aria-label={soundEnabled ? '効果音をオフ' : '効果音をオン'}>
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => {
            const currentIndex = BGM_TRACKS.findIndex(t => t.id === bgmTrack);
            const nextIndex = (currentIndex + 1) % BGM_TRACKS.length;
            handleBgmTrackChange(BGM_TRACKS[nextIndex].id);
          }} className="p-2 bg-muted rounded-lg" title={`BGM: ${BGM_TRACKS.find(t => t.id === bgmTrack)?.label}`} aria-label="BGM 切り替え">
            <Music size={18} className={bgmTrack !== 'none' ? 'text-primary' : ''} />
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setShowAchievements(true)} className="p-2 bg-muted rounded-lg" title="実績" aria-label="実績">
            <Award size={18} className={getProgress().percentage > 0 ? 'text-yellow-500' : ''} />
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setShowStatsPanel(true)} className="p-2 bg-muted rounded-lg" title="統計" aria-label="統計">
            <BarChart3 size={18} />
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setShowSettings(true)} className="p-2 bg-muted rounded-lg" title="設定" aria-label="設定">
            <Settings size={18} />
          </motion.button>
        </div>
        )}
        {gameOver && !mobilePlay && <NextGames from="tetris" className="mt-2 max-w-sm" />}
      </div>

      {/* 右サイドパネル */}
      <div className={`${mobilePlay ? 'hidden' : 'flex'} flex-wrap justify-center lg:flex-col gap-4 [&>*]:shrink-0 order-3`}>
        <div className="bg-card border border-border rounded-lg p-3">
          <div className="text-xs text-muted-foreground tracking-wider mb-2">ネクスト</div>
          <div className="flex lg:flex-col gap-2">
            {nextPieces.map((_, index) => (
              <canvas key={index} id={`next-canvas-${index}`} width={56} height={56} className={`rounded w-14 h-14 ${index === 0 ? '' : 'opacity-60'}`} />
            ))}
          </div>
        </div>

        {/* ランキング（スコア・ライン・ベストは盤面の上に出しているので重複させない） */}
        <button
          type="button"
          onClick={() => setShowLeaderboard(true)}
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Medal size={16} className="text-yellow-500" aria-hidden="true" />
          ランキング
        </button>

        <div className="bg-card border border-border rounded-lg p-3">
          <div className="text-xs text-muted-foreground tracking-wider mb-2">統計</div>
          <div className="text-xs space-y-1">
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">落下速度</span><span>{getCurrentSpeed()}ms</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">コンボ</span><span className={stats.combo > 0 ? 'text-orange-500' : ''}>{stats.combo}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Tスピン</span><span className={stats.tSpins > 0 ? 'text-purple-500' : ''}>{stats.tSpins}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">4ライン消し</span><span className={stats.tetrises > 0 ? 'text-cyan-500' : ''}>{stats.tetrises}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">設置数</span><span>{stats.piecesPlaced}</span></div>
            {stats.perfectClears > 0 && (
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">全消し</span><span className="text-yellow-500">{stats.perfectClears}</span></div>
            )}
            {stats.backToBack > 1 && (
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">B2B</span><span className="text-yellow-500">{stats.backToBack - 1}</span></div>
            )}
          </div>
        </div>
      </div>

      {/* モード選択モーダル */}
      {showModeSelect && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-sm w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">ゲームモード</h3>
              <button aria-label="閉じる" title="閉じる" onClick={() => setShowModeSelect(false)} className="p-2 rounded-lg hover:bg-muted transition-colors"><X size={20} /></button>
            </div>
            <div className="space-y-2">
              {([
                { mode: 'endless' as GameMode, icon: Infinity, label: 'エンドレス', desc: '限界までプレイ' },
                { mode: 'sprint' as GameMode, icon: Timer, label: 'スプリント', desc: `${SPRINT_LINES}ライン最速クリア` },
                { mode: 'timeAttack' as GameMode, icon: Clock, label: 'タイムアタック', desc: `${TIME_ATTACK_DURATION / 60}分間で最高スコア` },
              ]).map(({ mode, icon: Icon, label, desc }) => (
                <button
                  key={mode}
                  onClick={() => startGameWithCountdown(mode)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
                >
                  <Icon size={24} className="text-primary" />
                  <div>
                    <div className="font-medium">{label}</div>
                    <div className="text-xs text-muted-foreground">{desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 設定モーダル */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-sm w-full max-h-[80vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">設定</h3>
              <button aria-label="閉じる" title="閉じる" onClick={() => setShowSettings(false)} className="p-2 rounded-lg hover:bg-muted transition-colors"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Ghost size={16} />
                  <span className="font-medium">ゴーストピース</span>
                </div>
                <button
                  onClick={() => setGhostEnabled(!ghostEnabled)}
                  className={`w-full p-2 rounded-lg border transition-colors ${ghostEnabled ? 'bg-primary/20 border-primary' : 'bg-muted border-border'}`}
                >
                  {ghostEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Volume2 size={16} />
                  <span className="font-medium">効果音</span>
                  <button
                    onClick={toggleSound}
                    className={`ml-auto px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                      soundEnabled
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {soundEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <VolumeX size={14} className="text-muted-foreground" />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={seVolume * 100}
                    onChange={(e) => setSeVolume(parseInt(e.target.value) / 100)}
                    disabled={!soundEnabled}
                    className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-yellow-500 disabled:opacity-50"
                  />
                  <Volume2 size={14} className="text-muted-foreground" />
                  <span className="text-xs text-muted-foreground w-8 text-right">{Math.round(seVolume * 100)}%</span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Music size={16} />
                  <span className="font-medium">BGM</span>
                </div>
                <div className="grid grid-cols-1 gap-2 mb-3">
                  {BGM_TRACKS.map(track => (
                    <button
                      key={track.id}
                      onClick={() => handleBgmTrackChange(track.id)}
                      className={`p-2 rounded-lg border transition-colors text-left ${bgmTrack === track.id ? 'bg-primary/20 border-primary' : 'bg-muted border-border'}`}
                    >
                      {track.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Volume2 size={14} className="text-muted-foreground" />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={bgmVolume * 100}
                    onChange={(e) => setBgmVolume(parseInt(e.target.value) / 100)}
                    className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="text-xs text-muted-foreground w-8 text-right">{Math.round(bgmVolume * 100)}%</span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Palette size={16} />
                  <span className="font-medium">テーマ</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(THEMES) as ThemeType[]).map(t => (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`p-2 rounded-lg border transition-colors capitalize ${theme === t ? 'bg-primary/20 border-primary' : 'bg-muted border-border'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* キーバインド設定 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Settings size={16} />
                    <span className="font-medium">キーバインド</span>
                  </div>
                  <button
                    onClick={() => setKeyBindings(DEFAULT_KEY_BINDINGS)}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    リセット
                  </button>
                </div>
                <div className="space-y-2">
                  {(Object.keys(keyBindings) as (keyof KeyBindings)[]).map(action => (
                    <div key={action} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                      <span className="text-sm">{KEY_BINDING_LABELS[action]}</span>
                      <button
                        onClick={() => setEditingKey(editingKey === action ? null : action)}
                        className={`px-3 py-1 text-xs rounded border transition-colors ${
                          editingKey === action
                            ? 'bg-primary text-primary-foreground border-primary animate-pulse'
                            : 'bg-muted border-border hover:border-primary'
                        }`}
                      >
                        {editingKey === action ? 'キーを押してください...' : keyBindings[action].map(k => k.replace('Key', '').replace('Arrow', '→')).join(' / ')}
                      </button>
                    </div>
                  ))}
                </div>
                {editingKey && (
                  <p className="text-xs text-muted-foreground mt-2">
                    設定中: {KEY_BINDING_LABELS[editingKey]}（Escでキャンセル）
                  </p>
                )}
              </div>
            </div>
            <button onClick={() => setShowSettings(false)} className="w-full mt-4 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-colors">
              閉じる
            </button>
          </div>
        </div>
      )}

      {/* ニックネーム入力モーダル */}
      {showNicknameInput && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => { setShowNicknameInput(false); setPendingScore(null); }}>
          <div className="bg-card border border-border rounded-2xl p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-6">
              <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
              <h3 className="text-xl font-bold">{gameComplete ? 'クリア！' : 'ランキング入り!'}</h3>
            </div>
            <p className="text-muted-foreground mb-4">
              スコア: <span className="text-primary font-bold">{pendingScore?.score.toLocaleString()}</span>
              {!!pendingScore?.time && <span className="ml-2">({formatTime(pendingScore.time)})</span>}
            </p>

            {user ? (
              <>
                <div className="mb-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">登録名</p>
                  <p className="font-medium text-lg">{userNickname}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={submitToLeaderboard}
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? '登録中...' : 'ランキングに登録'}
                  </button>
                  <button
                    onClick={() => { setShowNicknameInput(false); setPendingScore(null); }}
                    className="px-4 py-2 bg-muted hover:bg-muted/80 rounded-lg font-medium transition-colors"
                  >
                    スキップ
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mb-4 p-4 bg-muted/50 rounded-lg border border-border">
                  <p className="text-sm text-muted-foreground mb-2">
                    ランキングに登録するにはログインが必要です
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setShowNicknameInput(false); setShowAuthModal(true); }}
                    className="flex-1 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-colors"
                  >
                    ログインして登録
                  </button>
                  <button
                    onClick={() => { setShowNicknameInput(false); setPendingScore(null); }}
                    className="px-4 py-2 bg-muted hover:bg-muted/80 rounded-lg font-medium transition-colors"
                  >
                    閉じる
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 認証モーダル */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />

      {/* リーダーボードモーダル */}
      <AnimatePresence>
        {showLeaderboard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowLeaderboard(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-2xl p-6 w-full max-w-md max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Medal className="w-6 h-6 text-yellow-500" />
                  <div>
                    <h3 className="text-xl font-bold">ランキング</h3>
                    <p className="text-xs text-muted-foreground">
                      {{ endless: 'エンドレス', sprint: `スプリント（${SPRINT_LINES}ラインの速さ）`, timeAttack: 'タイムアタック' }[gameMode]}
                    </p>
                  </div>
                </div>
                <button
                  aria-label="閉じる"
                  title="閉じる"
                  onClick={() => setShowLeaderboard(false)}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* 期間フィルター */}
              <div className="flex shrink-0 gap-2 mb-4 overflow-x-auto pb-2">
                {(Object.keys(LEADERBOARD_PERIOD_LABELS) as LeaderboardPeriod[]).map(p => (
                  <button
                    key={p}
                    onClick={() => setLeaderboardPeriod(p)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      leaderboardPeriod === p
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    <Calendar size={14} />
                    {LEADERBOARD_PERIOD_LABELS[p]}
                  </button>
                ))}
              </div>

              {/* ランキングリスト */}
              <div className="flex-1 overflow-y-auto space-y-2">
                {leaderboard.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    まだ記録がありません
                  </div>
                ) : (
                  leaderboard.map((entry, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        index === 0
                          ? 'bg-yellow-500/20 border border-yellow-500/30'
                          : index === 1
                            ? 'bg-gray-400/20 border border-gray-400/30'
                            : index === 2
                              ? 'bg-orange-500/20 border border-orange-500/30'
                              : 'bg-muted/30'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0
                            ? 'bg-yellow-500 text-white'
                            : index === 1
                              ? 'bg-gray-400 text-white'
                              : index === 2
                                ? 'bg-orange-500 text-white'
                                : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{entry.nickname}</p>
                        <p className="text-xs text-muted-foreground">
                          Lv.{entry.level} / {entry.lines}ライン
                          {gameMode === 'sprint' ? ` / ${entry.score.toLocaleString()}点` : entry.time ? ` / ${formatTime(entry.time)}` : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary tabular-nums">
                          {gameMode === 'sprint' ? formatTime(entry.time ?? 0) : entry.score.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* 実績トースト通知 */}
      {recentUnlocks.length > 0 && (
        <div className="fixed top-4 right-4 z-[100] space-y-3">
          {recentUnlocks.slice(0, 3).map(({ achievement, timestamp }) => (
            <AchievementToast
              key={timestamp}
              achievement={achievement}
              onClose={() => clearRecentUnlocks()}
            />
          ))}
        </div>
      )}

      {/* 実績パネル */}
      <AchievementPanel
        achievements={getAllAchievements()}
        progress={getProgress()}
        totalXp={userAchievements.totalXp}
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
      />

      {/* 統計パネル */}
      <StatsPanel
        stats={gameStats}
        isOpen={showStatsPanel}
        onClose={() => setShowStatsPanel(false)}
      />
    </div>
  );
}
