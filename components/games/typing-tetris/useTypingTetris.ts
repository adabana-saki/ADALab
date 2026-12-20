'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FIELD_COL, FIELD_ROW, SPAWN_X, collides, clearFullLines, getPieceMatrix, tryRotatePiece, type Matrix } from '@/lib/tetris-engine';
import { getFirstRomajiPattern, matchPartialRomaji } from '@/lib/romaji-converter';
import { englishWords, japaneseWords } from '@/lib/typing-words';
import { isKanaOnly } from '@/lib/typing-engine';

/**
 * タイピングテトリスの「遊んでいる最中」の状態と操作。ひとり用と対戦の両方で使う。
 * 落ちてくるピースは ←→ で動かし ↑ で回す。表示された単語を打ち切ると、そのピースが一気に落ちて確定する。
 */

export type Lang = 'ja' | 'en';
export type Phase = 'ready' | 'playing' | 'over';

export interface Word {
  text: string; // 表示する文字（日本語はひらがな）
  answer: string; // 英語はそのまま、日本語は表示用のローマ字の一例
}

interface Piece {
  type: number;
  rotation: number;
  x: number;
  y: number;
  matrix: Matrix;
}

/** おじゃまライン（対戦で相手から送られてくる段）の色番号 */
export const GARBAGE = 8;

export interface TypingTetrisState {
  field: number[][];
  piece: Piece | null;
  bag: number[];
  next: number;
  word: Word;
  input: string;
  score: number;
  lines: number;
  level: number;
  typedWords: number;
  misses: number;
}

export interface LockResult {
  rows: number;
  /** 単語を打ち切って落とした */
  bonus: boolean;
}

function emptyField(): number[][] {
  return Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));
}

function initial(): TypingTetrisState {
  return { field: emptyField(), piece: null, bag: [], next: 0, word: { text: '', answer: '' }, input: '', score: 0, lines: 0, level: 1, typedWords: 0, misses: 0 };
}

function makeBag(random: () => number): number[] {
  const bag = [1, 2, 3, 4, 5, 6, 7];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function pickWord(lang: Lang, level: number, random: () => number): Word {
  const tier = level < 3 ? 'easy' : level < 6 ? 'medium' : 'hard';
  if (lang === 'en') {
    const list = englishWords[tier];
    const w = list[Math.floor(random() * list.length)];
    return { text: w, answer: w };
  }
  // 漢字を含む語はローマ字判定できないので、かなだけの語を使う。長音「ー」は「-」で打つ
  const list = (japaneseWords[tier] as { text: string }[]).filter((w) => isKanaOnly(w.text));
  const w = list[Math.floor(random() * list.length)];
  return { text: w.text, answer: getFirstRomajiPattern(w.text) };
}

function dropInterval(level: number) {
  return Math.max(180, 900 - (level - 1) * 80);
}

/** 確定済みのフィールドへ、落下中のピースと着地位置（ゴーストは負の値）を重ねた表示用の盤面 */
export function renderField(st: TypingTetrisState): number[][] {
  const view = st.field.map((r) => [...r]);
  const p = st.piece;
  if (p) {
    let gy = p.y;
    while (!collides(st.field, p.matrix, p.x, gy + 1)) gy += 1;
    p.matrix.forEach((row, my) =>
      row.forEach((v, mx) => {
        if (v && view[gy + my] && !view[gy + my][p.x + mx]) view[gy + my][p.x + mx] = -p.type;
      }),
    );
    p.matrix.forEach((row, my) =>
      row.forEach((v, mx) => {
        if (v && view[p.y + my]) view[p.y + my][p.x + mx] = p.type;
      }),
    );
  }
  return view;
}

interface Options {
  lang: Lang;
  /** ピースの順番と単語を決める乱数。対戦では2人に同じタネの乱数を渡す */
  random?: () => number;
  onOver?: (st: TypingTetrisState) => void;
  /** ピースが確定したとき（対戦で、消したライン数からおじゃまを送る） */
  onLock?: (result: LockResult, st: TypingTetrisState) => void;
}

export function useTypingTetris({ lang, random = Math.random, onOver, onLock }: Options) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [, setTick] = useState(0);
  const rerender = useCallback(() => setTick((t) => t + 1), []);
  const s = useRef<TypingTetrisState>(initial());
  const phaseRef = useRef(phase);
  const inputRef = useRef<HTMLInputElement>(null);
  const opts = useRef({ lang, random, onOver, onLock });
  phaseRef.current = phase;
  opts.current = { lang, random, onOver, onLock };

  const takeFromBag = () => {
    const st = s.current;
    if (st.bag.length === 0) st.bag = makeBag(opts.current.random);
    return st.bag.shift()!;
  };

  const end = useCallback(() => {
    s.current.piece = null;
    setPhase('over');
    opts.current.onOver?.(s.current);
  }, []);

  const spawn = useCallback(() => {
    const st = s.current;
    const type = st.next || takeFromBag();
    st.next = takeFromBag();
    const matrix = getPieceMatrix(type, 0);
    const piece: Piece = { type, rotation: 0, x: SPAWN_X, y: 0, matrix };
    st.word = pickWord(opts.current.lang, st.level, opts.current.random);
    st.input = '';
    if (collides(st.field, matrix, piece.x, piece.y)) {
      end();
      return;
    }
    st.piece = piece;
  }, [end]);

  const lock = useCallback(
    (bonus: boolean) => {
      const st = s.current;
      const p = st.piece;
      if (!p) return;
      const field = st.field.map((r) => [...r]);
      p.matrix.forEach((row, my) =>
        row.forEach((v, mx) => {
          if (v && field[p.y + my]) field[p.y + my][p.x + mx] = p.type;
        }),
      );
      const { field: cleared, cleared: rows } = clearFullLines(field);
      st.field = cleared;
      if (rows.length) {
        st.lines += rows.length;
        st.score += [0, 100, 300, 500, 800][rows.length] * st.level;
        st.level = 1 + Math.floor(st.lines / 8);
      }
      if (bonus) {
        st.typedWords += 1;
        st.score += 10 * st.word.answer.length;
      }
      opts.current.onLock?.({ rows: rows.length, bonus }, st);
      spawn();
      rerender();
    },
    [spawn, rerender],
  );

  const hardDrop = useCallback(() => {
    const st = s.current;
    const p = st.piece;
    if (!p) return;
    while (!collides(st.field, p.matrix, p.x, p.y + 1)) p.y += 1;
    lock(true);
  }, [lock]);

  const move = useCallback(
    (dx: number) => {
      const st = s.current;
      const p = st.piece;
      if (!p || phaseRef.current !== 'playing') return;
      if (!collides(st.field, p.matrix, p.x + dx, p.y)) {
        p.x += dx;
        rerender();
      }
    },
    [rerender],
  );

  const rotate = useCallback(() => {
    const st = s.current;
    const p = st.piece;
    if (!p || phaseRef.current !== 'playing') return;
    const r = tryRotatePiece(st.field, p.type, p.rotation, p.x, p.y, 1);
    if (r) {
      Object.assign(p, { matrix: r.matrix, rotation: r.rotation, x: r.x, y: r.y });
      rerender();
    }
  }, [rerender]);

  // 重力
  const level = s.current.level;
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      const st = s.current;
      const p = st.piece;
      if (!p) return;
      if (collides(st.field, p.matrix, p.x, p.y + 1)) {
        st.misses += 1;
        lock(false);
      } else {
        p.y += 1;
        rerender();
      }
    }, dropInterval(level));
    return () => window.clearInterval(id);
  }, [phase, lock, rerender, level]);

  const start = useCallback(() => {
    s.current = initial();
    setPhase('playing');
    phaseRef.current = 'playing';
    spawn();
    rerender();
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, [spawn, rerender]);

  /** 外から止める（対戦の時間切れ・相手が抜けた など） */
  const stop = useCallback(() => {
    if (phaseRef.current === 'playing') setPhase('over');
  }, []);

  /** 相手から送られてきたおじゃまラインを下に足す（hole の列だけ空ける） */
  const addGarbage = useCallback(
    (count: number, hole: number) => {
      const st = s.current;
      if (phaseRef.current !== 'playing' || count <= 0) return;
      const n = Math.min(count, FIELD_ROW);
      const row = () => Array.from({ length: FIELD_COL }, (_, c) => (c === hole ? 0 : GARBAGE));
      // 一番上の段にブロックがあれば押し出されて終わり
      if (st.field.slice(0, n).some((r) => r.some((v) => v !== 0))) {
        end();
        return;
      }
      st.field = [...st.field.slice(n), ...Array.from({ length: n }, row)];
      const p = st.piece;
      if (p) {
        // 落下中のピースが重なるなら上へ逃がす。逃がせなければ終わり
        let lift = 0;
        while (collides(st.field, p.matrix, p.x, p.y - lift) && lift <= n) lift++;
        if (p.y - lift < 0 && collides(st.field, p.matrix, p.x, p.y - lift)) {
          end();
          return;
        }
        p.y -= lift;
      }
      rerender();
    },
    [end, rerender],
  );

  const onType = useCallback(
    (raw: string) => {
      const st = s.current;
      if (phaseRef.current !== 'playing') return;
      const next = raw.toLowerCase().replace(/[^a-z\-']/g, '');
      if (opts.current.lang === 'en') {
        if (st.word.text.startsWith(next)) {
          st.input = next;
          if (next === st.word.text) hardDrop();
        }
      } else {
        const m = matchPartialRomaji(st.word.text, next);
        if (m.isValid) {
          st.input = next;
          if (m.isComplete) hardDrop();
        }
      }
      rerender();
    },
    [hardDrop, rerender],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        move(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        move(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        rotate();
      }
    },
    [move, rotate],
  );

  const st = s.current;
  const typedLen = opts.current.lang === 'ja' ? matchPartialRomaji(st.word.text, st.input).confirmedChars : st.input.length;

  return { phase, st, view: renderField(st), typedLen, inputRef, start, stop, move, rotate, onType, onKeyDown, addGarbage };
}
