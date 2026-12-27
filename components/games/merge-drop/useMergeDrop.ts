'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MergeRun, initialState, type MergeDropState, type MergeResult } from '@/lib/merge-drop-run';
import { getSoundEngine } from '@/lib/sound-engine';

/**
 * 2048テトリスを画面につなぐフック。ひとり用と対戦の両方で使う。
 * ルールは lib/merge-drop-run.ts。ここは落下のタイマー・キー操作・音だけ。
 */

export type Phase = 'ready' | 'playing' | 'over';

interface Options {
  /** 次の数字を決める乱数。対戦では2人に同じタネの乱数を渡す */
  random?: () => number;
  /** 積み上がっても立て直して続ける */
  revive: boolean;
  /** キー操作を受け付けるか（対戦の待機中などは止める） */
  keyboard?: boolean;
  onOver?: (s: MergeDropState) => void;
  /** ブロックが着地したとき（対戦で、相手へ石を送る） */
  onLand?: (r: MergeResult) => void;
}

export function useMergeDrop(options: Options) {
  const { keyboard = true } = options;
  const [phase, setPhase] = useState<Phase>('ready');
  const [st, setSt] = useState<MergeDropState>(initialState);
  const run = useRef<MergeRun | null>(null);
  const phaseRef = useRef(phase);
  const softDrop = useRef(false);
  const opts = useRef(options);
  phaseRef.current = phase;
  opts.current = options;

  const act = useCallback((fn: (r: MergeRun) => void) => {
    const r = run.current;
    if (phaseRef.current !== 'playing' || !r) return;
    fn(r);
    setSt(r.st);
  }, []);

  const start = useCallback(() => {
    const sound = getSoundEngine();
    const r: MergeRun = new MergeRun({
      random: () => (opts.current.random ?? Math.random)(),
      revive: opts.current.revive,
      onLand: (result) => {
        if (result.chain >= 2) navigator.vibrate?.(30);
        if (result.wild) sound.achievement();
        else if (result.chain) sound.tileMerge(result.best);
        else sound.tileMove();
        opts.current.onLand?.(result);
      },
      onKnockout: () => sound.error(),
      onOver: () => {
        sound.gameOver();
        phaseRef.current = 'over';
        setPhase('over');
        opts.current.onOver?.(r.st);
      },
    });
    run.current = r;
    softDrop.current = false;
    phaseRef.current = 'playing';
    setSt(r.st);
    setPhase('playing');
  }, []);

  /** 外から止める（時間切れ・相手が抜けた など） */
  const stop = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    softDrop.current = false;
    phaseRef.current = 'over';
    setPhase('over');
  }, []);

  /** はじめる前の画面に戻す */
  const reset = useCallback(() => {
    run.current = null;
    phaseRef.current = 'ready';
    setSt(initialState());
    setPhase('ready');
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, now - prev) / 1000);
      prev = now;
      act((r) => r.tick(dt, softDrop.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, act]);

  const move = useCallback((dir: -1 | 1) => act((r) => r.move(dir)), [act]);
  const hardDrop = useCallback((col?: number) => act((r) => r.hardDrop(col)), [act]);
  const addStones = useCallback((cols: number[]) => act((r) => r.addStones(cols)), [act]);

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
      else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
        // 押しっぱなしで次々に落ちないように
        if (!e.repeat) hardDrop();
      } else return;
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

  return { phase, st, start, stop, reset, move, hardDrop, addStones };
}
