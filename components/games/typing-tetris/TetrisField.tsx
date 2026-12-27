'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';
import { FIELD_COL } from '@/lib/tetris-engine';
import type { Effect } from './useTypingTetris';

/** タイピングテトリスの盤面の見た目。自分の盤面にも、対戦相手の盤面（読むだけ）にも使う */

export const PIECE_COLORS = ['', '#5EC8D8', '#E9A23B', '#7C8CF8', '#C9D36A', '#E6E7E9', '#E2736B', '#9BCF8B', '#6B6F76'];

// self-start がないと、隣の列が長いときに盤面が縦に伸び、マス（正方形）が横にもはみ出す
interface Props {
  /** 正の値はブロック、負の値はゴースト（着地位置） */
  view: number[][];
  width: string;
  label: string;
  overlay?: ReactNode;
  effect?: Effect | null;
  /** 盤面を左右になぞったとき（1マスごと）。渡したときだけ、なぞる・タップの操作を受け付ける */
  onMove?: (dx: number) => void;
  onTap?: () => void;
}

/** 自分の盤面の幅。盤面の縦は幅の2倍なので、見えている高さに収まるように決める */
export const FIELD_WIDTH = 'min(46vw, 300px, calc((var(--vvh, 100dvh) - var(--play-top) - 12px) / 2))';

export function TetrisField({ view, width, label, overlay, effect, onMove, onTap }: Props) {
  // なぞり始めた位置。1マス動くたびに、そこを新しい始まりにする
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const touch = onMove && {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      // 入力欄からフォーカスを奪わない（スマホのキーボードが閉じてしまうため）
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, moved: false };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d) return;
      const cell = e.currentTarget.clientWidth / FIELD_COL;
      const steps = Math.trunc((e.clientX - d.x) / cell);
      for (let i = 0; i < Math.abs(steps); i++) onMove(Math.sign(steps));
      if (steps) drag.current = { x: d.x + steps * cell, moved: true };
    },
    onPointerUp: () => {
      if (drag.current && !drag.current.moved) onTap?.();
      drag.current = null;
    },
    onPointerCancel: () => {
      drag.current = null;
    },
    // pointerdown を止めても、マウスの押下でフォーカスが外れるブラウザがある
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
  };
  return (
    <div
      {...touch}
      className={`relative mx-auto grid self-start gap-px rounded border border-border bg-border p-px ${onMove ? 'touch-none select-none' : ''}`}
      style={{ gridTemplateColumns: `repeat(${FIELD_COL}, 1fr)`, width }}
      role="img"
      aria-label={label}
    >
      {view.flat().map((c, i) => (
        <div
          key={i}
          className="aspect-square"
          style={{
            background: c > 0 ? PIECE_COLORS[c] : 'hsl(var(--background))',
            outline: c < 0 ? `1px solid ${PIECE_COLORS[-c]}66` : undefined,
            outlineOffset: '-2px',
          }}
        />
      ))}
      {effect && (
        <div key={effect.key} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {effect.blast && <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-accent to-transparent opacity-0 animate-[blast_450ms_ease-out]" />}
          <p className={`absolute inset-x-0 top-1/4 text-center font-mono font-bold drop-shadow opacity-0 animate-[fade-up_900ms_ease-out] ${effect.blast ? 'text-xl text-accent' : 'text-sm text-foreground'}`}>
            {effect.text}
          </p>
        </div>
      )}
      {overlay}
    </div>
  );
}
