'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Swords } from 'lucide-react';
import { ArcadeLeaderboard } from '@/components/games/ArcadeLeaderboard';
import { TetrisField } from '@/components/games/typing-tetris/TetrisField';
import { useTypingTetris, type Lang } from '@/components/games/typing-tetris/useTypingTetris';

/**
 * タイピング × テトリス（ひとり用）。
 * 落ちてくるピースは ←→ で動かし ↑ で回す。表示された単語を打ち切ると、そのピースが一気に落ちて確定する。
 * 打ち切る前に床に着いてもピースは確定するが、ボーナスは入らない。
 * 遊んでいる最中の処理は typing-tetris/useTypingTetris.ts（対戦と共通）。
 */

export function TypingTetrisGame() {
  const [lang, setLang] = useState<Lang>('ja');
  const game = useTypingTetris({ lang });
  const { phase, st, view, typedLen, inputRef, start, move, rotate, onType, onKeyDown } = game;

  const finished = useMemo(
    () => (phase === 'over' ? { score: st.score, detail: { lines: st.lines, words: st.typedWords, lang } } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 終わった瞬間の値だけを使う
    [phase],
  );

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
      {/* 盤面 */}
      <TetrisField
        view={view}
        width="min(80vw, 300px)"
        label="テトリスの盤面"
        overlay={
          phase !== 'playing' ? (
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
          ) : null
        }
      />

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
          {lang === 'ja' && phase === 'playing' ? <p className="mt-1 font-mono text-sm text-muted-foreground">{st.word.answer}</p> : null}
          <input
            ref={inputRef}
            value={st.input}
            onChange={(e) => onType(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && phase !== 'playing') start();
              else onKeyDown(e);
            }}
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

        <Link
          href="/games/typing-tetris/battle"
          className="flex items-center justify-between rounded-md border border-border p-4 transition-colors hover:border-accent"
        >
          <span>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Swords className="h-4 w-4 text-accent" aria-hidden />
              オンライン対戦
            </span>
            <span className="mt-1 block text-[13px] text-muted-foreground">相手の盤面と入力中の単語をリアルタイムに見ながら、おじゃまラインを送り合う</span>
          </span>
          <span aria-hidden className="font-mono text-muted-foreground">→</span>
        </Link>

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
