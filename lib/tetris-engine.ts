/**
 * テトリスの純粋ロジック（ソロ・対戦で共通）
 * - SRS（Super Rotation System）準拠の回転と壁蹴り
 * - O ミノは回転しない
 * - ライン消去は同期的にフィールドを更新する
 *
 * ピース番号: 1=I, 2=L, 3=J, 4=T, 5=O, 6=Z, 7=S（色のインデックスと共通）
 */

export const FIELD_COL = 10;
export const FIELD_ROW = 20;
export const TETRO_SIZE = 4;

export type Matrix = number[][];
export type RotationState = 0 | 1 | 2 | 3;

// SRS のスポーン向き（3x3 / 4x4 の回転ボックス）
const BASE_SHAPES: Record<number, Matrix> = {
  1: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  2: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
  3: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  4: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  5: [
    [0, 1, 1, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  6: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  7: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
};

/** 正方行列を時計回りに 90 度回転 */
function rotateMatrixCW(m: Matrix): Matrix {
  const n = m.length;
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => m[n - 1 - x][y]));
}

/** 4x4 にパディング（左上詰め） */
function padTo4(m: Matrix): Matrix {
  return Array.from({ length: TETRO_SIZE }, (_, y) =>
    Array.from({ length: TETRO_SIZE }, (_, x) => (m[y]?.[x] ? 1 : 0))
  );
}

/** PIECE_ROTATIONS[type][rotation] = 4x4 行列 */
export const PIECE_ROTATIONS: Matrix[][] = [
  [],
  ...[1, 2, 3, 4, 5, 6, 7].map((type) => {
    const states: Matrix[] = [];
    let m = BASE_SHAPES[type];
    for (let r = 0; r < 4; r++) {
      states.push(padTo4(m));
      // O は回転しない
      if (type !== 5) m = rotateMatrixCW(m);
    }
    return states;
  }),
];

/** スポーン向きの形状（プレビュー描画などで使用） */
export const TETRO_TYPES: Matrix[] = PIECE_ROTATIONS.map((states) => (states.length ? states[0] : []));

export function getPieceMatrix(type: number, rotation: number): Matrix {
  return PIECE_ROTATIONS[type][((rotation % 4) + 4) % 4].map((row) => [...row]);
}

// SRS 壁蹴りテーブル（x 右が正、y 上が正）
type Kick = [number, number];
const JLSTZ_KICKS: Record<string, Kick[]> = {
  '0>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '1>0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '1>2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '3>2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '3>0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};
const I_KICKS: Record<string, Kick[]> = {
  '0>1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '1>0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '1>2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '2>1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '2>3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '3>2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '3>0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '0>3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

/** 衝突判定 */
export function collides(field: number[][], matrix: Matrix, x: number, y: number): boolean {
  for (let my = 0; my < matrix.length; my++) {
    for (let mx = 0; mx < (matrix[my]?.length ?? 0); mx++) {
      if (!matrix[my][mx]) continue;
      const nx = x + mx;
      const ny = y + my;
      if (nx < 0 || nx >= FIELD_COL || ny < 0 || ny >= FIELD_ROW) return true;
      if (field[ny]?.[nx]) return true;
    }
  }
  return false;
}

export interface RotationResult {
  matrix: Matrix;
  rotation: RotationState;
  x: number;
  y: number;
  /** 使った壁蹴りの番号（0 = 蹴りなし） */
  kickIndex: number;
}

/**
 * SRS 回転を試みる
 * @param dir 1 = 時計回り, -1 = 反時計回り
 * @returns 回転できなければ null（O ミノは常に null）
 */
export function tryRotatePiece(
  field: number[][],
  type: number,
  rotation: number,
  x: number,
  y: number,
  dir: 1 | -1
): RotationResult | null {
  if (type === 5 || type < 1 || type > 7) return null;
  const from = (((rotation % 4) + 4) % 4) as RotationState;
  const to = (((from + dir) % 4) + 4) % 4 as RotationState;
  const matrix = getPieceMatrix(type, to);
  const table = type === 1 ? I_KICKS : JLSTZ_KICKS;
  const kicks = table[`${from}>${to}`];
  for (let i = 0; i < kicks.length; i++) {
    const [kx, ky] = kicks[i];
    const nx = x + kx;
    const ny = y - ky; // 画面座標は下が正
    if (!collides(field, matrix, nx, ny)) {
      return { matrix, rotation: to, x: nx, y: ny, kickIndex: i };
    }
  }
  return null;
}

/** 揃った行を消去した新しいフィールドと、消去した行番号（上から昇順）を返す */
export function clearFullLines(field: number[][]): { field: number[][]; cleared: number[] } {
  const cleared: number[] = [];
  const remaining: number[][] = [];
  field.forEach((row, y) => {
    if (row.length > 0 && row.every((cell) => cell !== 0)) {
      cleared.push(y);
    } else {
      remaining.push([...row]);
    }
  });
  const width = field[0]?.length ?? FIELD_COL;
  const empty = Array.from({ length: cleared.length }, () => Array(width).fill(0));
  return { field: [...empty, ...remaining], cleared };
}

/** T スピン判定（3 コーナールール）。x, y は回転ボックスの左上 */
export function isTSpinPosition(field: number[][], x: number, y: number): boolean {
  const corners: Array<[number, number]> = [
    [y, x],
    [y, x + 2],
    [y + 2, x],
    [y + 2, x + 2],
  ];
  let filled = 0;
  for (const [cy, cx] of corners) {
    if (cy < 0 || cy >= FIELD_ROW || cx < 0 || cx >= FIELD_COL || field[cy]?.[cx]) filled++;
  }
  return filled >= 3;
}

/** スポーン位置の x（3 幅ミノは 3〜5 列、I は 3〜6 列、O は 4〜5 列） */
export const SPAWN_X = 3;
