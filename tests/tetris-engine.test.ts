import { describe, it, expect } from 'vitest';
import {
  FIELD_COL,
  FIELD_ROW,
  PIECE_ROTATIONS,
  getPieceMatrix,
  tryRotatePiece,
  clearFullLines,
  collides,
  isTSpinPosition,
} from '@/lib/tetris-engine';

const emptyField = () => Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));

/** 行列のブロックの絶対座標（ソート済み） */
const cells = (m: number[][], x: number, y: number) =>
  m.flatMap((row, my) => row.flatMap((v, mx) => (v ? [`${x + mx},${y + my}`] : []))).sort();

describe('SRS 回転', () => {
  it('O ミノは回転しない（位置も変わらない）', () => {
    expect(tryRotatePiece(emptyField(), 5, 0, 3, 5, 1)).toBeNull();
    expect(tryRotatePiece(emptyField(), 5, 0, 3, 5, -1)).toBeNull();
  });

  it('全ミノ 4 状態ともブロックは 4 個', () => {
    for (let t = 1; t <= 7; t++) {
      for (let r = 0; r < 4; r++) {
        expect(PIECE_ROTATIONS[t][r].flat().filter(Boolean)).toHaveLength(4);
      }
    }
  });

  it('右回転を 4 回すると元の位置・形に戻る（ぐらつかない）', () => {
    for (const type of [1, 2, 3, 4, 6, 7]) {
      let state = { rotation: 0, x: 3, y: 8 };
      const start = cells(getPieceMatrix(type, 0), state.x, state.y);
      for (let i = 0; i < 4; i++) {
        const r = tryRotatePiece(emptyField(), type, state.rotation, state.x, state.y, 1)!;
        expect(r).not.toBeNull();
        expect(r.kickIndex).toBe(0);
        state = { rotation: r.rotation, x: r.x, y: r.y };
      }
      expect(cells(getPieceMatrix(type, state.rotation), state.x, state.y)).toEqual(start);
    }
  });

  it('右回転→左回転で元に戻る', () => {
    for (const type of [1, 2, 3, 4, 6, 7]) {
      const r1 = tryRotatePiece(emptyField(), type, 0, 3, 8, 1)!;
      const r2 = tryRotatePiece(emptyField(), type, r1.rotation, r1.x, r1.y, -1)!;
      expect(r2.rotation).toBe(0);
      expect(cells(getPieceMatrix(type, 0), r2.x, r2.y)).toEqual(cells(getPieceMatrix(type, 0), 3, 8));
    }
  });

  it('T ミノは中心を軸に回る', () => {
    const r = tryRotatePiece(emptyField(), 4, 0, 3, 8, 1)!;
    // 中心ブロック (4, 9) は残る
    expect(cells(r.matrix, r.x, r.y)).toContain('4,9');
    expect(cells(getPieceMatrix(4, 0), 3, 8)).toContain('4,9');
  });

  it('左壁際の縦 I は壁蹴りで回転できる', () => {
    // 状態1（縦）で x=-2 → 列0 にいる I
    const field = emptyField();
    const vertical = getPieceMatrix(1, 1);
    expect(collides(field, vertical, -2, 5)).toBe(false);
    const r = tryRotatePiece(field, 1, 1, -2, 5, 1);
    expect(r).not.toBeNull();
    expect(collides(field, r!.matrix, r!.x, r!.y)).toBe(false);
    expect(r!.kickIndex).toBeGreaterThan(0);
  });

  it('T スピン 3 コーナー判定', () => {
    const field = emptyField();
    field[10][3] = 1;
    field[12][3] = 1;
    field[12][5] = 1;
    expect(isTSpinPosition(field, 3, 10)).toBe(true);
    field[12][5] = 0;
    expect(isTSpinPosition(field, 3, 10)).toBe(false);
  });
});

describe('ライン消去', () => {
  it('揃った行だけを消し、上の行を下に詰める', () => {
    const field = emptyField();
    field[19] = Array(FIELD_COL).fill(1);
    field[18] = [1, 1, 1, 1, 1, 1, 1, 1, 1, 0]; // 揃っていない
    field[17] = Array(FIELD_COL).fill(2);
    field[16][0] = 3;
    const { field: next, cleared } = clearFullLines(field);
    expect(cleared).toEqual([17, 19]);
    expect(next).toHaveLength(FIELD_ROW);
    expect(next[19]).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1, 0]);
    expect(next[18][0]).toBe(3);
    expect(next[0].every((c) => c === 0)).toBe(true);
  });

  it('揃っていない行は連続で消去しても消えない（二重処理しない）', () => {
    const field = emptyField();
    field[19] = Array(FIELD_COL).fill(1);
    field[18] = [1, 1, 1, 1, 1, 0, 1, 1, 1, 1];
    const first = clearFullLines(field);
    const second = clearFullLines(first.field);
    expect(second.cleared).toEqual([]);
    expect(second.field[19]).toEqual([1, 1, 1, 1, 1, 0, 1, 1, 1, 1]);
  });

  it('元のフィールドは変更しない', () => {
    const field = emptyField();
    field[19] = Array(FIELD_COL).fill(1);
    clearFullLines(field);
    expect(field[19].every((c) => c === 1)).toBe(true);
  });
});
