import type { CpuLevel } from '@/lib/arcade-cpu';
import { createSeededRandom } from '@/lib/seededRandom';
import { CPU, CpuSocket, ME, type Msg } from './cpu-socket';

export type Cells = number[][];
type Dir = 'left' | 'right' | 'up' | 'down';
const DIRS: Dir[] = ['left', 'down', 'right', 'up'];
const SIZE = 4;

/** 1手にかかる秒数・でたらめに動かす割合 */
const SPEC: Record<CpuLevel, { interval: number; slip: number }> = {
  easy: { interval: 1.1, slip: 0.3 },
  normal: { interval: 0.65, slip: 0.08 },
  hard: { interval: 0.38, slip: 0 },
};

function slideLeft(row: number[]): { row: number[]; gained: number } {
  const v = row.filter(Boolean);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < v.length; i++) {
    if (v[i] === v[i + 1]) {
      out.push(v[i] * 2);
      gained += v[i] * 2;
      i++;
    } else out.push(v[i]);
  }
  while (out.length < SIZE) out.push(0);
  return { row: out, gained };
}

const flip = (g: Cells) => g.map((r) => [...r].reverse());
const turn = (g: Cells) => g[0].map((_, c) => g.map((r) => r[c]));

export function slide(grid: Cells, dir: Dir): { grid: Cells; gained: number; moved: boolean } {
  const vertical = dir === 'up' || dir === 'down';
  const back = dir === 'right' || dir === 'down';
  let g = vertical ? turn(grid) : grid;
  if (back) g = flip(g);
  let gained = 0;
  g = g.map((r) => {
    const s = slideLeft(r);
    gained += s.gained;
    return s.row;
  });
  if (back) g = flip(g);
  if (vertical) g = turn(g);
  return { grid: g, gained, moved: g.some((r, y) => r.some((v, x) => v !== grid[y][x])) };
}

/** 空きが多く、大きい数字が左下の角から順に並んでいるほどよい */
const WEIGHT = [
  [1, 2, 3, 4],
  [8, 7, 6, 5],
  [9, 10, 11, 12],
  [16, 15, 14, 13],
];
function goodness(g: Cells): number {
  let s = 0;
  let empty = 0;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const v = g[y][x];
      if (!v) empty++;
      else s += v * WEIGHT[y][x];
      if (x < 3 && v && v === g[y][x + 1]) s += v;
      if (y < 3 && v && v === g[y + 1][x]) s += v;
    }
  }
  return s + empty * 30;
}

function look(g: Cells, depth: number): number {
  let best = -1;
  for (const d of DIRS) {
    const r = slide(g, d);
    if (!r.moved) continue;
    let v = r.gained + goodness(r.grid);
    if (depth > 0) {
      // 次に2が出る場所を全部ためし、平均を取る
      let sum = 0;
      let n = 0;
      r.grid.forEach((row, y) => row.forEach((c, x) => {
        if (c) return;
        r.grid[y][x] = 2;
        sum += look(r.grid, depth - 1);
        r.grid[y][x] = 0;
        n++;
      }));
      v = r.gained + (n ? sum / n : 0);
    }
    if (v > best) best = v;
  }
  return best < 0 ? 0 : best;
}

export function bestDir(g: Cells, level: CpuLevel): Dir | null {
  let best: Dir | null = null;
  let score = -Infinity;
  for (const d of DIRS) {
    const r = slide(g, d);
    if (!r.moved) continue;
    const v = r.gained + (level === 'hard' ? look(r.grid, 1) : goodness(r.grid));
    if (v > score) [best, score] = [d, v];
  }
  return best;
}

const maxOf = (g: Cells) => Math.max(...g.flat());

export class Game2048Cpu extends CpuSocket {
  private grid: Cells = [];
  private mine = { score: 0, maxTile: 0 };
  private score = 0;
  private moves = 0;
  private over = { me: false, cpu: false };

  constructor(nickname: string, level: CpuLevel, private readonly settings: { timeLimit: number; targetTile: number }, random?: () => number) {
    super(nickname, level, random);
  }

  protected joined() {
    return { settings: this.settings };
  }

  protected start(): void {
    const seed = this.newSeed();
    // 人と同じ順番で新しい数字が出る
    const rng = createSeededRandom(seed);
    const spawn = () => {
      const empty: [number, number][] = [];
      this.grid.forEach((r, y) => r.forEach((v, x) => { if (!v) empty.push([y, x]); }));
      const [y, x] = empty[rng.nextInt(0, empty.length)];
      this.grid[y][x] = rng.next() < 0.9 ? 2 : 4;
    };
    this.grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    spawn();
    spawn();
    this.mine = { score: 0, maxTile: maxOf(this.grid) };
    this.score = 0;
    this.moves = 0;
    this.over = { me: false, cpu: false };
    this.emit({ type: 'game_start', seed, ...this.settings });

    let remaining = this.settings.timeLimit;
    this.every(1000, () => {
      remaining--;
      if (remaining <= 0) this.byScore();
      else this.emit({ type: 'time_update', remaining });
    });
    this.step(spawn);
  }

  protected receive(msg: Msg): void {
    if (msg.type !== 'move_update' && msg.type !== 'reached_target' && msg.type !== 'game_over') return;
    this.mine = { score: msg.score as number, maxTile: msg.maxTile as number };
    if (msg.type === 'reached_target') this.end(ME, 'reached_target');
    else if (msg.type === 'game_over') {
      this.over.me = true;
      this.oneOver();
    }
  }

  private step(spawn: () => void): void {
    const { interval, slip } = SPEC[this.level];
    this.after(interval * (700 + this.random() * 600), () => {
      let dir = bestDir(this.grid, this.level);
      if (dir && this.random() < slip) {
        const can = DIRS.filter((d) => slide(this.grid, d).moved);
        dir = can[Math.floor(this.random() * can.length)];
      }
      if (dir) {
        const r = slide(this.grid, dir);
        this.grid = r.grid;
        this.score += r.gained;
        this.moves++;
        spawn();
        this.emit({ type: 'opponent_update', id: CPU, score: this.score, maxTile: maxOf(this.grid), moves: this.moves, grid: this.grid.map((row) => row.map((v) => v || null)) });
        if (maxOf(this.grid) >= this.settings.targetTile) {
          this.emit({ type: 'opponent_reached_target', id: CPU, score: this.score });
          this.end(CPU, 'reached_target');
          return;
        }
      }
      if (DIRS.some((d) => slide(this.grid, d).moved)) this.step(spawn);
      else {
        this.over.cpu = true;
        this.emit({ type: 'opponent_game_over', id: CPU, score: this.score, forceEndIn: 5 });
        this.oneOver();
      }
    });
  }

  /** 片方が動けなくなったら、5秒後に点数で決める */
  private oneOver(): void {
    if (this.over.me && this.over.cpu) this.byScore();
    else this.after(5000, () => this.byScore());
  }

  private byScore(): void {
    const cpu = { score: this.score, maxTile: maxOf(this.grid) };
    const me = this.mine;
    const diff = me.score - cpu.score || me.maxTile - cpu.maxTile;
    if (diff === 0) this.end('', 'draw');
    else this.end(diff > 0 ? ME : CPU, 'higher_score');
  }

  private end(winner: string, reason: string): void {
    this.finish({
      winner, winnerNickname: this.nameOf(winner), reason,
      results: [
        { id: ME, nickname: this.nickname, ...this.mine },
        { id: CPU, nickname: this.cpuName, score: this.score, maxTile: maxOf(this.grid) },
      ],
    });
  }
}
