'use client';

import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { rankOf, type RankedGame } from '@/lib/arcade-rank';
import { getSoundEngine } from '@/lib/sound-engine';

/** タイピングテトリスと2048テトリスで共通の小さな部品 */

export type SoloMode = 'challenge' | 'endless';

export function formatTime(sec: number | null): string {
  if (sec === null) return '–:––';
  const s = Math.max(0, sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function SoundButton() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(getSoundEngine().isEnabled()), []);
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      aria-label={on ? '音を消す' : '音を出す'}
      onPointerDown={(e) => e.preventDefault()}
      onClick={() => {
        getSoundEngine().setEnabled(!on);
        setOn(!on);
      }}
      className="shrink-0 rounded border border-border p-2 text-muted-foreground hover:text-foreground"
    >
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
}

export function ModeSwitch({ mode, onChange, disabled }: { mode: SoloMode; onChange: (m: SoloMode) => void; disabled: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="遊び方">
      {(
        [
          ['challenge', '2分チャレンジ'],
          ['endless', 'エンドレス'],
        ] as const
      ).map(([m, label]) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          disabled={disabled}
          onClick={() => onChange(m)}
          className={`whitespace-nowrap rounded border px-3 py-1 text-[13px] disabled:opacity-50 ${mode === m ? 'border-accent text-foreground' : 'border-border text-muted-foreground'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** たまっていく目盛り。いっぱいになると何が起きるかを一緒に出す */
export function Gauge({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div>
      <div className="flex gap-1" aria-hidden>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-sm transition-colors ${i < value ? 'bg-accent' : 'bg-muted'}`} />
        ))}
      </div>
      <p className="mt-1 text-[12px] leading-snug text-muted-foreground">{label}</p>
    </div>
  );
}

/** 立て直し中の表示。盤面に重ねる */
export function ReviveOverlay({ seconds, note }: { seconds: number; note: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/80 p-2 text-center" role="status">
      <p className="font-semibold text-destructive">積み上がった！</p>
      <p className="text-[12px] text-muted-foreground">{note}</p>
      <p className="font-mono text-3xl font-semibold tnum">{Math.ceil(seconds)}</p>
    </div>
  );
}

/** 終わったときの表示。2分チャレンジならランクと、次のランクまでの点数を出す */
export function SoloResult({ game, mode, score, best, detail }: { game: RankedGame; mode: SoloMode; score: number; best: boolean; detail: string }) {
  const { rank, next } = rankOf(game, score);
  return (
    <>
      {mode === 'challenge' ? (
        <p className="text-sm text-muted-foreground">
          ランク <span className="block font-mono text-5xl font-bold leading-tight text-accent animate-[merge-pop_300ms_ease-out]">{rank}</span>
        </p>
      ) : (
        <p className="font-mono text-sm text-accent">GAME OVER</p>
      )}
      <p className="text-2xl font-semibold tnum">{score.toLocaleString()} 点</p>
      <p className="text-[13px] text-muted-foreground">{detail}</p>
      {best && <p className="text-[13px] font-semibold text-accent">自己ベスト！</p>}
      {mode === 'challenge' && next && (
        <p className="text-[13px] text-muted-foreground">
          あと {next.points.toLocaleString()} 点で {next.rank}
        </p>
      )}
    </>
  );
}

/** 自己ベストを端末に残す。更新したら true */
export function saveBest(key: string, score: number): boolean {
  if (score <= readBest(key)) return false;
  try {
    localStorage.setItem(key, String(score));
  } catch {
    /* 保存できない環境では記録しないだけ */
  }
  return true;
}

export function readBest(key: string): number {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}
