'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArcadeLeaderboard } from '@/components/games/ArcadeLeaderboard';
import {
  FIELD_COL,
  FIELD_ROW,
  SPAWN_X,
  collides,
  clearFullLines,
  getPieceMatrix,
  tryRotatePiece,
  type Matrix,
} from '@/lib/tetris-engine';
import { matchPartialRomaji, getFirstRomajiPattern } from '@/lib/romaji-converter';
import { englishWords, japaneseWords } from '@/lib/typing-words';
import { isKanaOnly } from '@/lib/typing-engine';

/**
 * タイピング × テトリス。
 * 落ちてくるピースは ←→ で動かし ↑ で回す。表示された単語を打ち切ると、そのピースが一気に落ちて確定する。
 * 打ち切る前に床に着いてもピースは確定するが、ボーナスは入らない。
 */

type Lang = 'ja' | 'en';
type Phase = 'ready' | 'playing' | 'over';

interface Word {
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

const COLORS = ['', '#5EC8D8', '#E9A23B', '#7C8CF8', '#C9D36A', '#E6E7E9', '#E2736B', '#9BCF8B'];

function emptyField(): number[][] {
  return Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));
}

function makeBag(): number[] {
  const bag = [1, 2, 3, 4, 5, 6, 7];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function pickWord(lang: Lang, level: number): Word {
  const tier = level < 3 ? 'easy' : level < 6 ? 'medium' : 'hard';
  if (lang === 'en') {
    const list = englishWords[tier];
    const w = list[Math.floor(Math.random() * list.length)];
    return { text: w, answer: w };
  }
  // 漢字を含む語はローマ字判定できないので、かなだけの語を使う。長音「ー」は「-」で打つ
  const list = (japaneseWords[tier] as { text: string }[]).filter((w) => isKanaOnly(w.text));
  const w = list[Math.floor(Math.random() * list.length)];
  return { text: w.text, answer: getFirstRomajiPattern(w.text) };
}

function dropInterval(level: number) {
  return Math.max(180, 900 - (level - 1) * 80);
}

export function TypingTetrisGame() {
  const [lang, setLang] = useState<Lang>('ja');
  const [phase, setPhase] = useState<Phase>('ready');
  const [, setTick] = useState(0);
  const rerender = useCallback(() => setTick((t) => t + 1), []);

  const s = useRef({
    field: emptyField(),
    piece: null as Piece | null,
    bag: [] as number[],
    next: 0,
    word: { text: '', answer: '' } as Word,
    input: '',
    score: 0,
    lines: 0,
    level: 1,
    typedWords: 0,
    misses: 0,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const finished = useMemo(
    () =>
      phase === 'over'
        ? { score: s.current.score, detail: { lines: s.current.lines, words: s.current.typedWords, lang } }
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 終わった瞬間の値だけを使う
    [phase],
  );

  const takeFromBag = () => {
    const st = s.current;
    if (st.bag.length === 0) st.bag = makeBag();
    return st.bag.shift()!;
  };

  const spawn = useCallback(() => {
    const st = s.current;
    const type = st.next || takeFromBag();
    st.next = takeFromBag();
    const matrix = getPieceMatrix(type, 0);
    const piece: Piece = { type, rotation: 0, x: SPAWN_X, y: 0, matrix };
    st.word = pickWord(lang, st.level);
    st.input = '';
    if (collides(st.field, matrix, piece.x, piece.y)) {
      st.piece = null;
      setPhase('over');
      return;
    }
    st.piece = piece;
  }, [lang]);

  const lock = useCallback(
    (bonus: boolean) => {
      const st = s.current;
      const p = st.piece;
      if (!p) return;
      const field = st.field.map((r) => [...r]);
      p.matrix.forEach((row, my) =>
        row.forEach((v, mx) => {
          if (v && field[p.y + my]) field[p.y + my][p.x + mx] = p.type;
        })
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
      spawn();
      rerender();
    },
    [spawn, rerender]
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
      if (!p || phase !== 'playing') return;
      if (!collides(st.field, p.matrix, p.x + dx, p.y)) {
        p.x += dx;
        rerender();
      }
    },
    [phase, rerender]
  );

  const rotate = useCallback(() => {
    const st = s.current;
    const p = st.piece;
    if (!p || phase !== 'playing') return;
    const r = tryRotatePiece(st.field, p.type, p.rotation, p.x, p.y, 1);
    if (r) {
      Object.assign(p, { matrix: r.matrix, rotation: r.rotation, x: r.x, y: r.y });
      rerender();
    }
  }, [phase, rerender]);

  // 重力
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
    }, dropInterval(s.current.level));
    return () => window.clearInterval(id);
  }, [phase, lock, rerender, s.current.level]);

  const start = () => {
    s.current = {
      field: emptyField(),
      piece: null,
      bag: [],
      next: 0,
      word: { text: '', answer: '' },
      input: '',
      score: 0,
      lines: 0,
      level: 1,
      typedWords: 0,
      misses: 0,
    };
    setPhase('playing');
    spawn();
    rerender();
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const onType = (raw: string) => {
    const st = s.current;
    if (phase !== 'playing') return;
    const next = raw.toLowerCase().replace(/[^a-z\-']/g, '');
    if (lang === 'en') {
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
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      rotate();
    } else if (e.key === 'Enter' && phase !== 'playing') {
      start();
    }
  };

  // 描画用に、確定済みのフィールドへ落下中のピースと着地位置（ゴースト）を重ねる
  const st = s.current;
  const view = st.field.map((r) => [...r]);
  if (st.piece) {
    const p = st.piece;
    let gy = p.y;
    while (!collides(st.field, p.matrix, p.x, gy + 1)) gy += 1;
    p.matrix.forEach((row, my) =>
      row.forEach((v, mx) => {
        if (v && view[gy + my] && !view[gy + my][p.x + mx]) view[gy + my][p.x + mx] = -p.type;
      })
    );
    p.matrix.forEach((row, my) =>
      row.forEach((v, mx) => {
        if (v && view[p.y + my]) view[p.y + my][p.x + mx] = p.type;
      })
    );
  }

  const typedLen = lang === 'ja' ? matchPartialRomaji(st.word.text, st.input).confirmedChars : st.input.length;

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[auto_1fr]">
      {/* 盤面 */}
      <div
        className="relative mx-auto grid gap-px rounded border border-border bg-border p-px"
        style={{ gridTemplateColumns: `repeat(${FIELD_COL}, 1fr)`, width: 'min(80vw, 300px)' }}
        role="img"
        aria-label="テトリスの盤面"
      >
        {view.flat().map((c, i) => (
          <div
            key={i}
            className="aspect-square"
            style={{
              background: c > 0 ? COLORS[c] : 'hsl(var(--background))',
              outline: c < 0 ? `1px solid ${COLORS[-c]}66` : undefined,
              outlineOffset: '-2px',
            }}
          />
        ))}
        {phase !== 'playing' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/85 p-4 text-center">
            {phase === 'over' ? (
              <>
                <p className="font-mono text-sm text-accent">GAME OVER</p>
                <p className="text-2xl font-semibold tnum">{st.score.toLocaleString()} 点</p>
                <p className="text-sm text-muted-foreground">
                  {st.lines} ライン・{st.typedWords} 語
                </p>
              </>
            ) : (
              <p className="text-sm leading-relaxed text-muted-foreground">
                単語を打ち切ると
                <br />
                ピースが一気に落ちる
              </p>
            )}
            <button type="button" onClick={start} className="btn btn-primary h-9 px-4 text-sm">
              {phase === 'over' ? 'もう一度' : 'スタート'}
            </button>
          </div>
        ) : null}
      </div>

      {/* 右側：単語・入力・スコア */}
      <div className="flex flex-col gap-5">
        <div className="flex gap-2" role="group" aria-label="言語">
          {(['ja', 'en'] as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              disabled={phase === 'playing'}
              onClick={() => setLang(l)}
              className={`rounded border px-3 py-1 font-mono text-[12px] disabled:opacity-50 ${lang === l ? 'border-accent text-foreground' : 'border-border text-muted-foreground'}`}
            >
              {l === 'ja' ? '日本語（ローマ字）' : 'English'}
            </button>
          ))}
        </div>

        <div className="rounded-md border border-border p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">type this</p>
          <p className="mt-2 text-3xl font-semibold tracking-wide" aria-live="polite">
            {phase === 'playing' ? (
              <>
                <span className="text-accent">{st.word.text.slice(0, typedLen)}</span>
                <span>{st.word.text.slice(typedLen)}</span>
              </>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </p>
          {lang === 'ja' && phase === 'playing' ? (
            <p className="mt-1 font-mono text-sm text-muted-foreground">{st.word.answer}</p>
          ) : null}
          <input
            ref={inputRef}
            value={st.input}
            onChange={(e) => onType(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={phase !== 'playing'}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            inputMode="text"
            aria-label="ここに入力（半角英字）"
            placeholder={phase === 'playing' ? 'ここに入力（半角英字）' : ''}
            className="mt-4 w-full rounded border border-border bg-background px-3 py-2 font-mono text-lg outline-none focus:border-accent"
          />
        </div>

        <div className="flex gap-2 md:hidden">
          {[
            { label: '←', fn: () => move(-1), aria: '左へ' },
            { label: '回転', fn: rotate, aria: '回転' },
            { label: '→', fn: () => move(1), aria: '右へ' },
          ].map((b) => (
            <button
              key={b.aria}
              type="button"
              aria-label={b.aria}
              onClick={() => {
                b.fn();
                inputRef.current?.focus();
              }}
              className="flex-1 rounded border border-border py-3 font-mono"
            >
              {b.label}
            </button>
          ))}
        </div>

        <dl className="grid grid-cols-4 gap-3 border-t border-border pt-4">
          {[
            ['score', st.score.toLocaleString()],
            ['level', st.level],
            ['lines', st.lines],
            ['words', st.typedWords],
          ].map(([k, v]) => (
            <div key={k as string}>
              <dt className="font-mono text-[11px] uppercase text-muted-foreground">{k}</dt>
              <dd className="text-xl font-semibold tnum">{v}</dd>
            </div>
          ))}
        </dl>

        <ArcadeLeaderboard
          game="typing-tetris"
          finished={finished}
          describe={(d) => [d.lines !== undefined ? `${d.lines} ライン` : '', d.words !== undefined ? `${d.words} 語` : '', d.lang === 'en' ? '英語' : d.lang === 'ja' ? '日本語' : ''].filter(Boolean).join('・')}
        />

        <p className="text-[13px] leading-relaxed text-muted-foreground">
          <span className="font-mono">← →</span> で移動、<span className="font-mono">↑</span>{' '}
          で回転。単語を最後まで打つとピースが一気に落ちて確定し、文字数ぶんのボーナスが入ります。打ち切る前に床に着くとボーナスなし。8ラインごとにレベルが上がり、落ちる速さと単語の長さが変わります。
        </p>
      </div>
    </div>
  );
}
