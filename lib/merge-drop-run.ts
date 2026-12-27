import {
  COLS, WILD, dropStones, emptyGrid, fallSpeed, keepLargest, landingRow, maxValue, nextValue, place, type Grid,
} from '@/lib/merge-drop-engine';

/**
 * 2048テトリス1回ぶんの進行。画面を持たないので、遊ぶ人・CPU・テストが同じルールで動く。
 *
 * - 合体 WILD_EVERY 回ごとに、次のブロックが★（何とでも合体する）になる
 * - 連鎖した合体は、連鎖の数だけ点が倍になる。落とすたびに続けて合体させると、さらに倍率が上がる
 * - revive のときは、積み上がっても終わらない。少し止まって、大きい数字だけ残して再開する
 */

export interface Falling {
  col: number;
  /** 上からの位置（行）。-1 は盤面の上の待機位置 */
  y: number;
  value: number;
  /** 置ける列がないまま上で待っている秒数 */
  stuck?: number;
}

export interface Flash {
  key: number;
  cells: string[];
  text: string;
}

export interface MergeDropState {
  grid: Grid;
  falling: Falling | null;
  next: number;
  score: number;
  maxTile: number;
  chainBest: number;
  /** 直近の着地で起きた連鎖の数（0 なら合体なし） */
  lastChain: number;
  /** 続けて合体させた回数（合体しない所に落とすと 0 に戻る） */
  combo: number;
  /** ★までの合体の数（0〜WILD_EVERY-1） */
  gauge: number;
  knockouts: number;
  /** 立て直し中の残り秒数（0 なら動いている） */
  frozen: number;
  flash: Flash | null;
  over: boolean;
}

export interface MergeResult {
  chain: number;
  /** この着地でできた一番大きい数字（合体なしは 0） */
  best: number;
  gained: number;
  /** ★がたまった */
  wild: boolean;
}

export interface MergeRunOptions {
  random: () => number;
  revive: boolean;
  onLand?: (r: MergeResult) => void;
  onKnockout?: () => void;
  onOver?: () => void;
}

export const WILD_EVERY = 8;
export const REVIVE_SEC = 2.5;
const KEEP_ON_REVIVE = 4;
const SPAWN_COL = Math.floor(COLS / 2);
const SOFT_DROP_SPEED = 14;
/** 真下の列が埋まっているとき、ほかの列へ動かせる時間 */
const STUCK_SEC = 1.5;

export function initialState(): MergeDropState {
  return {
    grid: emptyGrid(), falling: null, next: 2, score: 0, maxTile: 0, chainBest: 0, lastChain: 0, combo: 0, gauge: 0, knockouts: 0, frozen: 0,
    flash: null, over: false,
  };
}

/** 続けて合体させるほど、点が増える（最大5倍） */
export function comboMultiplier(combo: number): number {
  return Math.max(1, Math.min(5, combo));
}

/** 対戦で相手へ送る石の数。2連鎖から、または 128 以上を作ると送る */
export function attackStones(chain: number, best: number): number {
  if (chain <= 0) return 0;
  return Math.min(5, chain - 1 + (best >= 512 ? 2 : best >= 128 ? 1 : 0));
}

export class MergeRun {
  /** 変わるたびに新しい値に置き換える（React にそのまま渡せる） */
  st: MergeDropState = initialState();
  private flashKey = 0;

  constructor(private readonly o: MergeRunOptions) {
    this.set({ next: nextValue(2, o.random) });
    this.spawn();
  }

  private set(patch: Partial<MergeDropState>): void {
    this.st = { ...this.st, ...patch };
  }

  tick(dt: number, soft = false): void {
    const st = this.st;
    if (st.over) return;
    if (st.frozen > 0) {
      const frozen = Math.max(0, st.frozen - dt);
      this.set({ frozen });
      if (frozen === 0) {
        this.set({ grid: keepLargest(st.grid, KEEP_ON_REVIVE) });
        this.spawn();
      }
      return;
    }
    const f = st.falling;
    if (!f) return;
    const target = landingRow(st.grid, f.col);
    if (target < 0) {
      const stuck = (f.stuck ?? 0) + dt;
      if (stuck >= STUCK_SEC) this.topOut();
      else this.set({ falling: { ...f, y: -1, stuck } });
      return;
    }
    const y = f.y + (soft ? SOFT_DROP_SPEED : fallSpeed(st.score)) * dt;
    if (y >= target) this.land();
    else this.set({ falling: { ...f, y } });
  }

  move(dir: -1 | 1): void {
    const f = this.st.falling;
    if (f) this.set({ falling: { ...f, col: this.reach(f, f.col + dir), stuck: 0 } });
  }

  /** すぐ落とす。col を渡すと、途中が塞がっていなければその列まで動かしてから落とす */
  hardDrop(col?: number): void {
    const f = this.st.falling;
    if (!f) return;
    const to = col === undefined ? f.col : this.reach(f, col);
    this.set({ falling: { ...f, col: to } });
    if (landingRow(this.st.grid, to) < 0) this.topOut();
    else this.land();
  }

  /** 相手から石が降ってくる */
  addStones(cols: number[]): void {
    const { over, frozen, grid, falling } = this.st;
    if (over || frozen > 0) return;
    const next = dropStones(grid, cols);
    // 落下中のブロックより上まで石が積もったら、ブロックを石の上へ逃がす
    const y = falling ? Math.min(falling.y, landingRow(next, falling.col)) : 0;
    this.set({ grid: next, falling: falling && { ...falling, y } });
  }

  private reach(f: Falling, to: number): number {
    const row = Math.ceil(f.y);
    let c = f.col;
    while (c !== to) {
      const nc = c + Math.sign(to - c);
      if (nc < 0 || nc >= COLS || (row >= 0 && this.st.grid[row][nc] !== 0)) break;
      c = nc;
    }
    return c;
  }

  private land(): void {
    const st = this.st;
    const result = place(st.grid, st.falling!.col, st.falling!.value)!;
    const chain = result.events.length;
    const combo = chain ? st.combo + 1 : 0;
    const gained = result.events.reduce((sum, e) => sum + e.value * e.chain, 0) * comboMultiplier(combo);
    const filled = st.gauge + chain;
    const wild = filled >= WILD_EVERY;
    const flash: Flash | null = chain
      ? {
          key: ++this.flashKey,
          cells: result.events.map((e) => `${e.at.row},${e.at.col}`),
          text: chain >= 2 ? `${chain} 連鎖！ +${gained.toLocaleString()}` : `+${gained.toLocaleString()}`,
        }
      : st.flash;
    this.set({
      grid: result.grid,
      falling: null,
      score: st.score + gained,
      maxTile: Math.max(st.maxTile, maxValue(result.grid)),
      chainBest: Math.max(st.chainBest, chain),
      lastChain: chain,
      combo,
      gauge: filled % WILD_EVERY,
      flash,
    });
    this.spawn();
    if (wild) this.set({ next: WILD });
    this.o.onLand?.({ chain, best: Math.max(0, ...result.events.map((e) => e.value)), gained, wild });
  }

  private spawn(): void {
    const { next, maxTile } = this.st;
    this.set({ falling: { col: SPAWN_COL, y: -1, value: next }, next: nextValue(Math.max(2, maxTile), this.o.random) });
  }

  private topOut(): void {
    this.set({ falling: null, lastChain: 0, combo: 0, knockouts: this.st.knockouts + 1 });
    if (this.o.revive) {
      this.set({ frozen: REVIVE_SEC });
      this.o.onKnockout?.();
    } else {
      this.set({ over: true });
      this.o.onOver?.();
    }
  }
}
