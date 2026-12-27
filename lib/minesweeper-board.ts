/**
 * マインスイーパーの盤面ロジック（純粋関数）
 */
import { isBoardSolvable } from '@/lib/minesweeper-solver';

export interface BoardCell {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
}

export function createEmptyCell(): BoardCell {
  return { isMine: false, isRevealed: false, isFlagged: false, adjacentMines: 0 };
}

export function createEmptyBoard(width: number, height: number): BoardCell[][] {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => createEmptyCell()));
}

export function cloneBoard<T extends BoardCell>(board: T[][]): T[][] {
  return board.map((row) => row.map((c) => ({ ...c })));
}

/** 隣接セルの座標 */
export function getNeighbors(x: number, y: number, width: number, height: number): [number, number][] {
  const neighbors: [number, number][] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) neighbors.push([nx, ny]);
    }
  }
  return neighbors;
}

/** 地雷を配置（safeX, safeY とその周囲には置かない） */
export function placeMines(
  board: BoardCell[][],
  width: number,
  height: number,
  mineCount: number,
  safeX: number,
  safeY: number,
  random: () => number
): void {
  const safeCells = new Set<string>([`${safeX},${safeY}`]);
  for (const [nx, ny] of getNeighbors(safeX, safeY, width, height)) safeCells.add(`${nx},${ny}`);

  const available: [number, number][] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!safeCells.has(`${x},${y}`)) available.push([x, y]);
    }
  }
  for (let i = available.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [available[i], available[j]] = [available[j], available[i]];
  }
  for (let i = 0; i < Math.min(mineCount, available.length); i++) {
    const [x, y] = available[i];
    board[y][x].isMine = true;
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (board[y][x].isMine) continue;
      board[y][x].adjacentMines = getNeighbors(x, y, width, height).filter(([nx, ny]) => board[ny][nx].isMine).length;
    }
  }
}

export interface GenerateOptions {
  /** 推測なしで解ける盤面を探す時間の上限（ms） */
  timeBudgetMs?: number;
  maxAttempts?: number;
  now?: () => number;
}

/**
 * 推測不要（論理だけで解ける）盤面を生成する
 * 時間内に見つからなければ最後に生成した盤面を返す（solvable=false）
 */
export function generateBoard(
  width: number,
  height: number,
  mineCount: number,
  safeX: number,
  safeY: number,
  random: () => number,
  { timeBudgetMs = 250, maxAttempts = 1000, now = () => Date.now() }: GenerateOptions = {}
): { board: BoardCell[][]; solvable: boolean; attempts: number } {
  const start = now();
  let board = createEmptyBoard(width, height);
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    board = createEmptyBoard(width, height);
    placeMines(board, width, height, mineCount, safeX, safeY, random);
    if (isBoardSolvable(board, width, height, safeX, safeY)) {
      return { board, solvable: true, attempts: attempt };
    }
    if (now() - start >= timeBudgetMs) return { board, solvable: false, attempts: attempt };
  }
  return { board, solvable: false, attempts: maxAttempts };
}

/**
 * 指定セルを開く（0 のセルは連鎖して開く）。board は直接変更する
 * @returns 新しく開いたセル数と、踏んだ地雷の座標
 */
export function revealFrom<T extends BoardCell>(
  board: T[][],
  starts: [number, number][]
): { revealed: number; hitMine: [number, number] | null } {
  const height = board.length;
  const width = board[0]?.length ?? 0;
  let revealed = 0;
  let hitMine: [number, number] | null = null;
  const queue: [number, number][] = [...starts];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const [cx, cy] = queue.shift()!;
    const key = `${cx},${cy}`;
    if (visited.has(key)) continue;
    visited.add(key);
    const cell = board[cy]?.[cx];
    if (!cell || cell.isRevealed || cell.isFlagged) continue;
    if (cell.isMine) {
      if (!hitMine) hitMine = [cx, cy];
      continue;
    }
    cell.isRevealed = true;
    revealed++;
    if (cell.adjacentMines === 0) {
      for (const n of getNeighbors(cx, cy, width, height)) {
        if (!visited.has(`${n[0]},${n[1]}`)) queue.push(n);
      }
    }
  }
  return { revealed, hitMine };
}

/**
 * コード（開いた数字のセルで周囲を一括オープン）の対象セル
 * 周囲の旗の数が数字と一致するときだけ、旗のない未開封セルを返す
 */
export function getChordTargets(board: BoardCell[][], x: number, y: number): [number, number][] {
  const height = board.length;
  const width = board[0]?.length ?? 0;
  const cell = board[y]?.[x];
  if (!cell || !cell.isRevealed || cell.isMine || cell.adjacentMines === 0) return [];
  const neighbors = getNeighbors(x, y, width, height);
  const flags = neighbors.filter(([nx, ny]) => board[ny][nx].isFlagged).length;
  if (flags !== cell.adjacentMines) return [];
  return neighbors.filter(([nx, ny]) => !board[ny][nx].isRevealed && !board[ny][nx].isFlagged);
}

/** シードから決まる、対戦で両者共通の初手セル（盤面中央寄り） */
export function pickSeededStart(width: number, height: number, random: () => number): [number, number] {
  const marginX = Math.max(1, Math.floor(width / 4));
  const marginY = Math.max(1, Math.floor(height / 4));
  const x = marginX + Math.floor(random() * Math.max(1, width - marginX * 2));
  const y = marginY + Math.floor(random() * Math.max(1, height - marginY * 2));
  return [x, y];
}

// Mulberry32（useMinesweeperGame.ts と同じ乱数）
export function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 対戦の盤面。初手のセルもシードで決め、両者とも最初から開いた状態で始める
 * （初手で地雷を踏むことがなく、両者とも同じ条件になる）
 */
export function createBattleBoard(seed: number, width: number, height: number, mines: number): { board: BoardCell[][]; revealed: number } {
  const random = mulberry32(seed);
  const [sx, sy] = pickSeededStart(width, height, random);
  // 時間ではなく試行回数で打ち切るので、どの端末でも同じ盤面になる
  const { board } = generateBoard(width, height, mines, sx, sy, random, { timeBudgetMs: Number.POSITIVE_INFINITY, maxAttempts: 30 });
  return { board, revealed: revealFrom(board, [[sx, sy]]).revealed };
}
