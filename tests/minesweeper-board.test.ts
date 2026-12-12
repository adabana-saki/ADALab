import { describe, it, expect } from 'vitest';
import {
  createEmptyBoard,
  generateBoard,
  getChordTargets,
  getNeighbors,
  pickSeededStart,
  placeMines,
  revealFrom,
  type BoardCell,
} from '@/lib/minesweeper-board';

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 文字列から盤面を作る（* = 地雷） */
function fromRows(rows: string[]): BoardCell[][] {
  const h = rows.length;
  const w = rows[0].length;
  const board = createEmptyBoard(w, h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => (board[y][x].isMine = ch === '*')));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      board[y][x].adjacentMines = getNeighbors(x, y, w, h).filter(([nx, ny]) => board[ny][nx].isMine).length;
  return board;
}

describe('コード（周囲を一括オープン）', () => {
  it('旗の数が数字と一致したら、旗のない未開封セルを返す', () => {
    const board = fromRows(['*..', '...', '...']);
    board[1][1].isRevealed = true; // 数字 1
    board[0][0].isFlagged = true;
    const targets = getChordTargets(board, 1, 1);
    expect(targets).toHaveLength(7);
    expect(targets).not.toContainEqual([0, 0]);
  });

  it('旗の数が合わなければ何もしない', () => {
    const board = fromRows(['*..', '...', '...']);
    board[1][1].isRevealed = true;
    expect(getChordTargets(board, 1, 1)).toEqual([]);
  });

  it('未開封セルや 0 のセルでは何もしない', () => {
    const board = fromRows(['*..', '...', '...']);
    expect(getChordTargets(board, 1, 1)).toEqual([]);
    board[2][2].isRevealed = true; // 0
    expect(getChordTargets(board, 2, 2)).toEqual([]);
  });

  it('旗の位置が間違っていれば地雷を踏む', () => {
    const board = fromRows(['*..', '...', '...']);
    board[1][1].isRevealed = true;
    board[0][1].isFlagged = true; // 誤った旗
    const { hitMine } = revealFrom(board, getChordTargets(board, 1, 1));
    expect(hitMine).toEqual([0, 0]);
  });
});

describe('連鎖オープン', () => {
  it('0 のセルから周囲が連鎖して開く', () => {
    const board = fromRows(['....', '....', '...*']);
    const { revealed, hitMine } = revealFrom(board, [[0, 0]]);
    expect(hitMine).toBeNull();
    expect(revealed).toBe(11);
  });
});

describe('初手の安全', () => {
  it('初手の周囲 3x3 には地雷を置かない', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const board = createEmptyBoard(30, 16);
      placeMines(board, 30, 16, 99, 5, 5, mulberry32(seed));
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) expect(board[5 + dy][5 + dx].isMine).toBe(false);
      expect(board.flat().filter((c) => c.isMine)).toHaveLength(99);
    }
  });

  it('対戦：同じシードなら両者とも同じ盤面・同じ初手になり、初手は安全', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const make = () => {
        const random = mulberry32(seed);
        const start = pickSeededStart(16, 16, random);
        const { board } = generateBoard(16, 16, 40, start[0], start[1], random, {
          timeBudgetMs: Number.POSITIVE_INFINITY,
          maxAttempts: 30,
        });
        return { start, board };
      };
      const a = make();
      const b = make();
      expect(a.start).toEqual(b.start);
      expect(a.board).toEqual(b.board);
      const { hitMine, revealed } = revealFrom(a.board, [a.start]);
      expect(hitMine).toBeNull();
      expect(revealed).toBeGreaterThan(0);
    }
  });
});

describe('盤面生成', () => {
  it('初級・中級は推測不要の盤面を短時間で生成できる', () => {
    for (const [w, h, m] of [
      [9, 9, 10],
      [16, 16, 40],
    ]) {
      for (let i = 0; i < 10; i++) {
        const t = Date.now();
        const r = generateBoard(w, h, m, 4, 4, mulberry32(1000 + i));
        expect(r.solvable).toBe(true);
        expect(Date.now() - t).toBeLessThan(300);
      }
    }
  });

  it('上級も時間上限内で返る', () => {
    const t = Date.now();
    generateBoard(30, 16, 99, 15, 8, mulberry32(7));
    expect(Date.now() - t).toBeLessThan(400);
  });
});
