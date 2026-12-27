'use client';

import type { ReactNode } from 'react';
import { COLS, ROWS, STONE, WILD, landingRow, type Grid } from '@/lib/merge-drop-engine';
import type { Falling, Flash } from '@/lib/merge-drop-run';

/** 2048テトリスの盤面の見た目。自分の盤面にも、対戦相手の盤面（読むだけ）にも使う */

const COLORS: Record<number, [string, string]> = {
  [STONE]: ['#5b5750', '#8d877d'],
  [WILD]: ['#7c3aed', '#ffffff'],
  2: ['#eee4da', '#776e65'],
  4: ['#ede0c8', '#776e65'],
  8: ['#f2b179', '#ffffff'],
  16: ['#f59563', '#ffffff'],
  32: ['#f67c5f', '#ffffff'],
  64: ['#f65e3b', '#ffffff'],
  128: ['#edcf72', '#ffffff'],
  256: ['#edcc61', '#ffffff'],
  512: ['#edc850', '#ffffff'],
  1024: ['#edc53f', '#ffffff'],
  2048: ['#edc22e', '#ffffff'],
};

export function tileStyle(v: number): React.CSSProperties {
  const [bg, fg] = COLORS[v] ?? ['#3c3a32', '#ffffff'];
  return { backgroundColor: bg, color: fg };
}

/** マスに出す文字 */
export function tileLabel(v: number): string {
  return v === WILD ? '★' : v === STONE ? '石' : v ? String(v) : '';
}

export function tileFont(v: number, small = false): string {
  if (v === WILD || v === STONE) return small ? 'text-sm' : 'text-2xl';
  if (small) return v >= 1000 ? 'text-[9px]' : v >= 100 ? 'text-[11px]' : 'text-sm';
  if (v >= 10000) return 'text-base';
  if (v >= 1000) return 'text-lg';
  if (v >= 100) return 'text-xl';
  return 'text-2xl';
}

interface Props {
  grid: Grid;
  falling: Falling | null;
  flash?: Flash | null;
  /** 列を押したとき（自分の盤面だけ） */
  onColumn?: (col: number) => void;
  /** 盤面の上に重ねるもの（スタート・ゲームオーバーなど） */
  overlay?: ReactNode;
  /** 合体の点数の表示 */
  showFlashText?: boolean;
  /** 相手の盤面のように小さく出す */
  small?: boolean;
  label?: string;
  boardRef?: React.Ref<HTMLDivElement>;
}

export function MergeDropBoard({ grid, falling, flash, onColumn, overlay, showFlashText, small, label, boardRef }: Props) {
  const gap = small ? 3 : 6;
  const flashSet = new Set(flash?.cells ?? []);
  const cellW = `((100% - ${(COLS - 1) * gap}px) / ${COLS})`;
  const cellH = `((100% - ${ROWS * gap}px) / ${ROWS + 1})`;
  // 今の列に落とすと着く場所
  const ghost = falling && onColumn ? landingRow(grid, falling.col) : -1;
  const Cell = onColumn ? 'button' : 'div';

  return (
    <div
      ref={boardRef}
      tabIndex={onColumn ? 0 : undefined}
      role={onColumn ? 'application' : 'img'}
      aria-label={label}
      className={`relative touch-manipulation select-none overflow-hidden rounded-md border border-border bg-[#bbada0] outline-none focus-visible:ring-2 focus-visible:ring-accent ${small ? 'p-1' : 'p-1.5'}`}
      style={{ aspectRatio: `${COLS} / ${ROWS + 1}` }}
    >
      <div className="relative h-full">
        <div
          className="grid h-full"
          style={{ gap, gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${ROWS + 1}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: COLS }, (_, c) => (
            <Cell
              key={`top-${c}`}
              {...(onColumn ? { type: 'button' as const, tabIndex: -1, 'data-board-cell': '', 'aria-label': `${c + 1}列目に落とす`, onClick: () => onColumn(c) } : {})}
              className="rounded bg-black/10"
            />
          ))}
          {grid.map((row, r) =>
            row.map((v, c) => {
              const hit = flashSet.has(`${r},${c}`);
              return (
                <Cell
                  key={`${r}-${c}-${hit ? flash?.key : ''}`}
                  {...(onColumn ? { type: 'button' as const, tabIndex: -1, 'data-board-cell': '', 'aria-label': v ? tileLabel(v) : `${c + 1}列目に落とす`, onClick: () => onColumn(c) } : {})}
                  className={`flex items-center justify-center overflow-hidden rounded p-0 font-bold leading-none tnum ${v ? tileFont(v, small) : 'bg-[#cdc1b4]'} ${
                    hit ? 'animate-[merge-pop_220ms_ease-out]' : ''
                  }`}
                  style={v ? tileStyle(v) : r === ghost && c === falling?.col ? { boxShadow: `inset 0 0 0 3px ${tileStyle(falling.value).backgroundColor}` } : undefined}
                >
                  {tileLabel(v)}
                </Cell>
              );
            }),
          )}
        </div>

        {falling && (
          <div
            aria-hidden
            className={`pointer-events-none absolute flex items-center justify-center rounded font-bold leading-none tnum shadow-lg ${tileFont(falling.value, small)}`}
            style={{
              ...tileStyle(falling.value),
              width: `calc${cellW}`,
              height: `calc${cellH}`,
              left: `calc(${falling.col} * (${cellW} + ${gap}px))`,
              top: `calc(${falling.y + 1} * (${cellH} + ${gap}px))`,
            }}
          >
            {tileLabel(falling.value)}
          </div>
        )}
      </div>

      {showFlashText && flash && (
        <p
          key={flash.key}
          className="pointer-events-none absolute inset-x-0 top-1/4 text-center font-mono text-xl font-bold text-white [text-shadow:0_1px_4px_rgb(0_0_0/0.6)] animate-[fade-up_900ms_ease-out_forwards]"
        >
          {flash.text}
        </p>
      )}

      {overlay}
    </div>
  );
}
