import { describe, expect, it } from 'vitest';
import {
  COLS,
  ROWS,
  applyGravity,
  emptyGrid,
  landingRow,
  nextValue,
  place,
  type Grid,
} from '@/lib/merge-drop-engine';

/** 下の行から書く。'.' は空き */
function gridFromBottom(rows: (number | '.')[][]): Grid {
  const g = emptyGrid();
  rows.forEach((row, i) => {
    row.forEach((v, c) => {
      g[ROWS - 1 - i][c] = v === '.' ? 0 : v;
    });
  });
  return g;
}

function bottomRows(g: Grid, n: number): number[][] {
  return g.slice(ROWS - n).reverse();
}

describe('merge-drop-engine', () => {
  it('空の列では一番下に置かれる', () => {
    const r = place(emptyGrid(), 2, 2)!;
    expect(r.grid[ROWS - 1][2]).toBe(2);
    expect(r.events).toHaveLength(0);
  });

  it('同じ数字の上に落とすと合体して ×2 になる', () => {
    const g = gridFromBottom([['.', '.', 4, '.', '.']]);
    const r = place(g, 2, 4)!;
    expect(bottomRows(r.grid, 2)).toEqual([
      [0, 0, 8, 0, 0],
      [0, 0, 0, 0, 0],
    ]);
    expect(r.gained).toBe(8);
  });

  it('左右と下の3つが同じなら、まとめて ×8 になる', () => {
    const g = gridFromBottom([
      ['.', 2, 2, 2, '.'],
      ['.', 2, '.', 2, '.'],
    ]);
    const r = place(g, 2, 2)!; // 2段目の真ん中に落ちる
    expect(r.events[0]).toMatchObject({ value: 16, count: 4, chain: 1 });
  });

  it('合体したあと、落ちた先でまた合体する（連鎖）', () => {
    const g = gridFromBottom([
      ['.', '.', 8, '.', '.'],
      ['.', '.', 4, '.', '.'],
    ]);
    const r = place(g, 2, 4)!; // 4+4=8 → その下の 8 と合体して 16
    expect(r.events.map((e) => e.value)).toEqual([8, 16]);
    expect(r.events[1].chain).toBe(2);
    expect(bottomRows(r.grid, 1)[0]).toEqual([0, 0, 16, 0, 0]);
  });

  it('合体で空いた所に上のブロックが落ちて、横と合体する', () => {
    const g = gridFromBottom([
      [8, 2, '.', '.', '.'],
      ['.', 8, '.', '.', '.'],
    ]);
    const r = place(g, 2, 2)!; // 左の 2 と合体して 4 → 空いた所に 8 が落ち、左の 8 と合体して 16
    expect(r.events.map((e) => e.value)).toEqual([4, 16]);
    expect(bottomRows(r.grid, 2)).toEqual([
      [0, 16, 4, 0, 0],
      [0, 0, 0, 0, 0],
    ]);
  });

  it('列が埋まっていたら置けない', () => {
    const g = emptyGrid();
    for (let r = 0; r < ROWS; r++) g[r][0] = r % 2 === 0 ? 2 : 4;
    expect(landingRow(g, 0)).toBe(-1);
    expect(place(g, 0, 8)).toBeNull();
  });

  it('重力で列が下に詰まる', () => {
    const g = emptyGrid();
    g[0][1] = 4;
    applyGravity(g);
    expect(g[ROWS - 1][1]).toBe(4);
    expect(g[0][1]).toBe(0);
  });

  it('次の数字は小さいほど出やすく、盤面が育つと上限が上がる', () => {
    expect(nextValue(2, () => 0)).toBe(2);
    expect(nextValue(2, () => 0.999)).toBe(8);
    expect(nextValue(4096, () => 0.999)).toBe(64);
    expect(COLS).toBe(5);
  });
});
