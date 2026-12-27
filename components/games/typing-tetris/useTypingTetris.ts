'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getSoundEngine } from '@/lib/sound-engine';
import { TypingRun, hasKana, initialState, renderField, typedLength, type Lang, type LockResult, type TypingTetrisState } from '@/lib/typing-tetris-run';

/**
 * タイピングテトリスを画面につなぐフック。ひとり用と対戦の両方で使う。
 * ルールは lib/typing-tetris-run.ts。ここはタイマー・入力欄・音・演出だけ。
 */

export type Phase = 'ready' | 'playing' | 'over';

/** 盤面に重ねる演出。key が変わるたびに出し直す */
export interface Effect {
  key: number;
  text: string;
  blast: boolean;
}

const TICK_MS = 50;

interface Options {
  lang: Lang;
  /** ピースの順番と単語を決める乱数。対戦では2人に同じタネの乱数を渡す */
  random?: () => number;
  /** 積み上がっても立て直して続ける */
  revive: boolean;
  onOver?: (st: TypingTetrisState) => void;
  /** ピースが確定したとき（対戦で、相手へおじゃまを送る） */
  onLock?: (result: LockResult) => void;
}

export function useTypingTetris(options: Options) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [effect, setEffect] = useState<Effect | null>(null);
  const [, setTick] = useState(0);
  const rerender = useCallback(() => setTick((t) => t + 1), []);
  const run = useRef<TypingRun | null>(null);
  const idle = useRef(initialState());
  const phaseRef = useRef(phase);
  const inputRef = useRef<HTMLInputElement>(null);
  const stale = useRef('');
  const opts = useRef(options);
  phaseRef.current = phase;
  opts.current = options;

  const act = useCallback(
    (fn: (r: TypingRun) => void) => {
      if (phaseRef.current !== 'playing' || !run.current) return;
      fn(run.current);
      rerender();
    },
    [rerender],
  );

  const start = useCallback(() => {
    const sound = getSoundEngine();
    const r: TypingRun = new TypingRun({
      lang: opts.current.lang,
      random: () => (opts.current.random ?? Math.random)(),
      revive: opts.current.revive,
      onLock: (result) => {
        if (result.blast) navigator.vibrate?.(40);
        if (result.blast) sound.levelUp();
        else if (result.rows) sound.tileMerge(64 * result.rows);
        else if (result.bonus) sound.typingWordComplete();
        else sound.typingMiss();
        if (result.bonus || result.rows) {
          const text = `${result.blast ? 'ドカン！ ' : result.rows ? `${result.rows} ライン ` : ''}+${result.gained.toLocaleString()}`;
          setEffect((e) => ({ key: (e?.key ?? 0) + 1, text, blast: result.blast }));
        }
        opts.current.onLock?.(result);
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
    stale.current = '';
    phaseRef.current = 'playing';
    setEffect(null);
    setPhase('playing');
    // 押した流れの中でフォーカスしないと、iPhone ではキーボードが開かない
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  /** 外から止める（時間切れ・相手が抜けた など） */
  const stop = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    phaseRef.current = 'over';
    setPhase('over');
  }, []);

  /** はじめる前の画面に戻す */
  const reset = useCallback(() => {
    run.current = null;
    phaseRef.current = 'ready';
    setPhase('ready');
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    let prev = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      if (run.current?.tick(Math.min(1, (now - prev) / 1000))) rerender();
      prev = now;
    }, TICK_MS);
    return () => clearInterval(id);
  }, [phase, rerender]);

  const move = useCallback((dx: number) => act((r) => r.move(dx)), [act]);
  const rotate = useCallback(() => act((r) => r.rotate()), [act]);
  // スマホのキーボードは、入力欄を空にしても、打ち終えた文字を付けたまま次の文字を送ってくることがある。
  // その分を取り除く（次の単語が本当に同じ文字で始まるときは残す）
  const onType = useCallback(
    (raw: string) =>
      act((r) => {
        const old = stale.current;
        if (!raw.startsWith(old)) stale.current = '';
        const words = r.st.typedWords;
        r.type(old && !hasKana(raw) && raw.startsWith(old) && !r.st.word.text.startsWith(old) ? raw.slice(old.length) : raw);
        if (r.st.typedWords > words) stale.current = raw;
      }),
    [act],
  );
  const addGarbage = useCallback((count: number, hole: number) => act((r) => r.addGarbage(count, hole)), [act]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowLeft') move(-1);
      else if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'ArrowUp') rotate();
      else return;
      e.preventDefault();
    },
    [move, rotate],
  );

  const st = run.current?.st ?? idle.current;
  const typedLen = typedLength(options.lang, st.word.text, st.input);

  return { phase, st, view: renderField(st), typedLen, effect, inputRef, start, stop, reset, move, rotate, onType, onKeyDown, addGarbage };
}
