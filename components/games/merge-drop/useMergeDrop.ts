'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { COLS, emptyGrid, fallSpeed, landingRow, maxValue, nextValue, place, type Grid } from '@/lib/merge-drop-engine';

/**
 * 2048テトリスの「遊んでいる最中」の状態と操作。ひとり用と対戦の両方で使う。
 * 盤面のルールは lib/merge-drop-engine.ts。ここは落下のタイマー・キー操作・合体の表示だけ。
 */

export type Phase = 'ready' | 'playing' | 'over';

export interface Falling {
  col: number;
  /** 上からの位置（行）。-1 は盤面の上の待機位置 */
  y: number;
  value: number;
  /** 置ける列がないまま上で待っている秒数 */
  stuck?: number;
}

export interface Flash {
  key: number;
  cells: string[];
  text: string;
}

export interface MergeDropState {
  grid: Grid;
  falling: Falling | null;
  next: number;
  score: number;
  maxTile: number;
  chainBest: number;
  /** 直近の着地で起きた連鎖の数（0 なら合体なし） */
  lastChain: number;
  flash: Flash | null;
  over: boolean;
}

const SPAWN_COL = Math.floor(COLS / 2);
const SOFT_DROP_SPEED = 14;

function initial(): MergeDropState {
  return { grid: emptyGrid(), falling: null, next: 2, score: 0, maxTile: 0, chainBest: 0, lastChain: 0, flash: null, over: false };
}

interface Options {
  /** 次の数字を決める乱数。対戦では2人に同じタネの乱数を渡す */
  random?: () => number;
  /** ゲームが終わった（積み上がった） */
  onOver?: (s: MergeDropState) => void;
  /** キー操作を受け付けるか（対戦の待機中などは止める） */
  keyboard?: boolean;
}

export function useMergeDrop({ random = Math.random, onOver, keyboard = true }: Options = {}) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [st, setSt] = useState<MergeDropState>(initial);
  const phaseRef = useRef(phase);
  const softDrop = useRef(false);
  const randomRef = useRef(random);
  const onOverRef = useRef(onOver);
  phaseRef.current = phase;
  randomRef.current = random;
  onOverRef.current = onOver;

  const spawn = useCallback((s: MergeDropState): MergeDropState => {
    const value = s.next;
    return { ...s, falling: { col: SPAWN_COL, y: -1, value }, next: nextValue(Math.max(s.maxTile, value), randomRef.current) };
  }, []);

  const land = useCallback(
    (s: MergeDropState): MergeDropState => {
      if (!s.falling) return s;
      const result = place(s.grid, s.falling.col, s.falling.value);
      if (!result) return { ...s, falling: null, over: true };
      const chain = result.events.length;
      const flash: Flash | null = chain
        ? {
            key: Date.now(),
            cells: result.events.map((e) => `${e.at.row},${e.at.col}`),
            text: chain >= 2 ? `${chain} 連鎖！ +${result.gained}` : `+${result.gained}`,
          }
        : s.flash;
      return spawn({
        ...s,
        grid: result.grid,
        falling: null,
        score: s.score + result.gained,
        maxTile: Math.max(s.maxTile, maxValue(result.grid)),
        chainBest: Math.max(s.chainBest, chain),
        lastChain: chain,
        flash,
      });
    },
    [spawn],
  );

  const start = useCallback(() => {
    softDrop.current = false;
    setSt(() => spawn({ ...initial(), next: nextValue(2, randomRef.current) }));
    setPhase('playing');
  }, [spawn]);

  /** 外から止める（対戦の時間切れ・相手が抜けた など） */
  const stop = useCallback(() => {
    softDrop.current = false;
    setPhase((p) => (p === 'playing' ? 'over' : p));
  }, []);

  // 積み上がったら終わり
  useEffect(() => {
    if (!st.over || phase !== 'playing') return;
    setPhase('over');
    onOverRef.current?.(st);
  }, [st, phase]);

  // 落下
  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      setSt((s) => {
        if (!s.falling || s.over || phaseRef.current !== 'playing') return s;
        const target = landingRow(s.grid, s.falling.col);
        if (target < 0) {
          // 真下の列が埋まっている。少しだけ待って、ほかの列へ動かす時間をあげる
          const stuck = (s.falling.stuck ?? 0) + dt;
          if (stuck >= 1.5) return land(s);
          return { ...s, falling: { ...s.falling, y: -1, stuck } };
        }
        const speed = softDrop.current ? SOFT_DROP_SPEED : fallSpeed(s.score);
        const y = s.falling.y + speed * dt;
        if (y >= target) return land({ ...s, falling: { ...s.falling, y: target } });
        return { ...s, falling: { ...s.falling, y } };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, land]);

  const move = useCallback((dir: -1 | 1) => {
    if (phaseRef.current !== 'playing') return;
    setSt((s) => {
      if (!s.falling) return s;
      const col = s.falling.col + dir;
      if (col < 0 || col >= COLS) return s;
      // 今ブロックがいる高さに、移動先の列のブロックがあれば動けない
      const row = Math.ceil(s.falling.y);
      if (row >= 0 && s.grid[row][col] !== 0) return s;
      return { ...s, falling: { ...s.falling, col, stuck: 0 } };
    });
  }, []);

  const hardDrop = useCallback(
    (col?: number) => {
      if (phaseRef.current !== 'playing') return;
      setSt((s) => {
        if (!s.falling) return s;
        let c = s.falling.col;
        if (col !== undefined) {
          // タップした列まで、途中が塞がっていなければ動かす
          const row = Math.ceil(s.falling.y);
          const step = col > c ? 1 : -1;
          while (c !== col) {
            const nc = c + step;
            if (row >= 0 && s.grid[row][nc] !== 0) break;
            c = nc;
          }
        }
        return land({ ...s, falling: { ...s.falling, col: c, y: landingRow(s.grid, c) } });
      });
    },
    [land],
  );

  // キーボード
  useEffect(() => {
    if (!keyboard) return;
    const onDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const k = e.key;
      if (phaseRef.current !== 'playing') {
        // 終わった直後も連打は続くので、盤面にいる間は画面を動かさない
        if (phaseRef.current === 'over' && k === ' ' && t?.getAttribute('role') === 'application') e.preventDefault();
        return;
      }
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') move(-1);
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') move(1);
      else if (k === 'ArrowDown' || k === 's' || k === 'S') softDrop.current = true;
      else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') hardDrop();
      else return;
      e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') softDrop.current = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [keyboard, move, hardDrop]);

  return { phase, st, start, stop, move, hardDrop };
}
