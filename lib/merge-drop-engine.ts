/**
 * 2048テトリス（数字ブロックを落として合体させるゲーム）の盤面ロジック。
 * 画面やタイマーを持たない純関数だけにして、テストで確かめられるようにしている。
 *
 * ルール
 * - 盤面は COLS 列 × ROWS 行。ブロックは下に積もる（row 0 が一番上）
 * - 落としたブロックの上下左右に同じ数字があれば、全部まとめて落とした場所に合体する
 *   （隣が1つなら ×2、2つなら ×4、3つなら ×8）
 * - 合体で空いた所には上のブロックが落ち、落ちた先でまた合体できれば続けて合体する（連鎖）
 */

export const COLS = 5;
export const ROWS = 7;

export type Grid = number[][]; // 0 は空き

export interface Cell {
  row: number;
  col: number;
}

export interface MergeEvent {
  /** 合体してできたブロックの位置（重力をかける前） */
  at: Cell;
  value: number;
  /** 何個のブロックが1つになったか（自分を含む） */
  count: number;
  /** 1回目の合体なら 1、連鎖で起きたら 2, 3, ... */
  chain: number;
}

export interface PlaceResult {
  grid: Grid;
  events: MergeEvent[];
  gained: number;
}

export function emptyGrid(): Grid {
  return Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0));
}

export function cloneGrid(g: Grid): Grid {
  return g.map((r) => r.slice());
}

/** その列で次に置ける行。列が埋まっていたら -1 */
export function landingRow(g: Grid, col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (g[r][col] === 0) return r;
  }
  return -1;
}

/** 各列を下に詰める。動いたブロックの新しい位置を返す */
export function applyGravity(g: Grid): Cell[] {
  const moved: Cell[] = [];
  for (let c = 0; c < COLS; c++) {
    let write = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r--) {
      const v = g[r][c];
      if (v === 0) continue;
      if (write !== r) {
        g[write][c] = v;
        g[r][c] = 0;
        moved.push({ row: write, col: c });
      }
      write--;
    }
  }
  return moved;
}

const DIRS = [
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, 0],
] as const;

function sameNeighbors(g: Grid, { row, col }: Cell): Cell[] {
  const v = g[row][col];
  if (v === 0) return [];
  const out: Cell[] = [];
  for (const [dr, dc] of DIRS) {
    const r = row + dr;
    const c = col + dc;
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) continue;
    if (g[r][c] === v) out.push({ row: r, col: c });
  }
  return out;
}

/**
 * 合体と連鎖を最後まで進める。
 * focus は「合体するかもしれないブロック」。下にあるものから順に調べる。
 */
export function resolve(grid: Grid, start: Cell[]): PlaceResult {
  const g = cloneGrid(grid);
  const events: MergeEvent[] = [];
  let gained = 0;
  let chain = 0;
  let focus: Cell[] = start.slice();

  for (let guard = 0; guard < 200 && focus.length > 0; guard++) {
    focus.sort((a, b) => b.row - a.row || a.col - b.col);
    const target = focus.find((cell) => sameNeighbors(g, cell).length > 0);
    if (!target) break;

    const neighbors = sameNeighbors(g, target);
    const value = g[target.row][target.col] * 2 ** neighbors.length;
    for (const n of neighbors) g[n.row][n.col] = 0;
    g[target.row][target.col] = value;
    chain++;
    gained += value;
    events.push({ at: { ...target }, value, count: neighbors.length + 1, chain });

    // 重力で列が詰まっても順番は変わらないので、下にあるブロックの数から合体後の位置が分かる
    let below = 0;
    for (let r = target.row + 1; r < ROWS; r++) if (g[r][target.col] !== 0) below++;
    const moved = applyGravity(g);
    const merged: Cell = { row: ROWS - 1 - below, col: target.col };
    const seen = new Set<string>();
    focus = [merged, ...moved, ...focus.filter((f) => g[f.row]?.[f.col] > 0)].filter((c) => {
      const k = `${c.row},${c.col}`;
      if (seen.has(k) || g[c.row][c.col] === 0) return false;
      seen.add(k);
      return true;
    });
  }

  return { grid: g, events, gained };
}

/** 列にブロックを置いて合体まで進める。列が埋まっていたら null（ゲームオーバー） */
export function place(grid: Grid, col: number, value: number): PlaceResult | null {
  const row = landingRow(grid, col);
  if (row < 0) return null;
  const g = cloneGrid(grid);
  g[row][col] = value;
  return resolve(g, [{ row, col }]);
}

export function maxValue(g: Grid): number {
  let m = 0;
  for (const row of g) for (const v of row) if (v > m) m = v;
  return m;
}

/**
 * 次に落とす数字を決める。盤面の最大値が大きくなるほど、出る数字の上限も上げる。
 * 小さい数字ほど出やすい（重み 2^(上限からの段数)）。
 */
export function nextValue(boardMax: number, random: () => number = Math.random): number {
  const capExp = Math.min(6, Math.max(3, Math.floor(Math.log2(Math.max(2, boardMax))) - 2)); // 8〜64
  const values: number[] = [];
  const weights: number[] = [];
  for (let e = 1; e <= capExp; e++) {
    values.push(2 ** e);
    weights.push(2 ** (capExp - e));
  }
  const total = weights.reduce((a, b) => a + b, 0);
  let x = random() * total;
  for (let i = 0; i < values.length; i++) {
    x -= weights[i];
    if (x < 0) return values[i];
  }
  return values[0];
}

/** 落ちる速さ（行/秒）。点数が上がるほど速くする */
export function fallSpeed(score: number): number {
  return Math.min(3.2, 0.9 + Math.log10(1 + score / 200) * 0.9);
}
