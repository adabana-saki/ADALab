'use client';

import type { ReactNode } from 'react';
import { FIELD_COL } from '@/lib/tetris-engine';

/** タイピングテトリスの盤面の見た目。自分の盤面にも、対戦相手の盤面（読むだけ）にも使う */

export const PIECE_COLORS = ['', '#5EC8D8', '#E9A23B', '#7C8CF8', '#C9D36A', '#E6E7E9', '#E2736B', '#9BCF8B', '#6B6F76'];

// self-start がないと、隣の列が長いときに盤面が縦に伸び、マス（正方形）が横にもはみ出す
interface Props {
  /** 正の値はブロック、負の値はゴースト（着地位置） */
  view: number[][];
  width: string;
  label: string;
  overlay?: ReactNode;
}

export function TetrisField({ view, width, label, overlay }: Props) {
  return (
    <div
      className="relative mx-auto grid self-start gap-px rounded border border-border bg-border p-px"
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
      {overlay}
    </div>
  );
}
