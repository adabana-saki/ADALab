'use client';

import { Gauge } from '@/components/games/arcade/ArcadeParts';
import { BLAST_EVERY, comboMultiplier } from '@/lib/typing-tetris-run';
import type { useTypingTetris } from './useTypingTetris';

/** 打つ単語・入力欄・スマホ用の操作・段が吹き飛ぶまでの目盛り。ひとり用と対戦で共通 */

interface Props {
  game: ReturnType<typeof useTypingTetris>;
  /** 入力欄に薄く出す文字 */
  placeholder?: string;
  /** 今打てるか */
  active: boolean;
  /** 遊んでいないときに Enter を押した */
  onEnter?: () => void;
}

export function TypingPanel({ game, active, placeholder = 'かなでもOK', onEnter }: Props) {
  const { st, typedLen, inputRef } = game;
  const left = BLAST_EVERY - (st.combo % BLAST_EVERY);
  const word = active && !st.frozen;

  return (
    <div className="flex flex-col gap-3">
      <div className="md:rounded-md md:border md:border-border md:p-5">
        <p className="min-h-[1.5em] break-all text-xl font-semibold leading-snug tracking-wide md:text-3xl" aria-live="polite">
          {word ? (
            <>
              <span className="text-accent">{st.word.text.slice(0, typedLen)}</span>
              <span>{st.word.text.slice(typedLen)}</span>
            </>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </p>
        <p className="min-h-[1.4em] break-all font-mono text-sm leading-snug text-muted-foreground">{word && st.word.answer !== st.word.text ? st.word.answer : ''}</p>
        <input
          ref={inputRef}
          value={active ? st.input : ''}
          onChange={(e) => game.onType(e.target.value)}
          onKeyDown={(e) => {
            if (!active && e.key === 'Enter') onEnter?.();
            else game.onKeyDown(e);
          }}
          readOnly={!active}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          inputMode="text"
          enterKeyHint="done"
          aria-label="ここに入力（ローマ字・かな）"
          placeholder={active ? placeholder : ''}
          className="mt-2 w-full rounded border border-border bg-background px-3 py-2 font-mono text-base outline-none focus:border-accent md:text-lg"
        />
      </div>

      <div className="grid grid-cols-3 gap-1.5 md:hidden">
        {(
          [
            ['←', '左へ', () => game.move(-1)],
            ['回転', '回転', game.rotate],
            ['→', '右へ', () => game.move(1)],
          ] as const
        ).map(([label, aria, fn]) => (
          <button
            key={aria}
            type="button"
            aria-label={aria}
            disabled={!active}
            // 入力欄からフォーカスを奪わない（キーボードが閉じてしまうため）
            onPointerDown={(e) => e.preventDefault()}
            onClick={fn}
            className="touch-manipulation whitespace-nowrap rounded border border-border py-3 text-sm active:bg-muted disabled:opacity-40"
          >
            {label}
          </button>
        ))}
      </div>

      <Gauge
        value={st.combo % BLAST_EVERY}
        max={BLAST_EVERY}
        label={`あと${left}語続けて打つと一番下の段が吹き飛ぶ${st.combo >= BLAST_EVERY ? `・点数 ×${comboMultiplier(st.combo)}` : ''}`}
      />
    </div>
  );
}
