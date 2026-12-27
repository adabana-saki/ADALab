import type { CpuLevel } from '@/lib/arcade-cpu';
import { CPU, CpuSocket, ME, type Msg } from './cpu-socket';

/** 同じフィールドのスネーク対戦。動きと当たりの決まりは対戦サーバー（SnakeRoom）と同じ */

type Pos = { x: number; y: number };
type Dir = 'up' | 'down' | 'left' | 'right';

const TICK_MS = 100;
const STEP: Record<Dir, Pos> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
const DIRS = Object.keys(STEP) as Dir[];
const COLORS = [
  { id: 'green', hex: '#22c55e', name: 'グリーン' },
  { id: 'orange', hex: '#f97316', name: 'オレンジ' },
];

/** 1歩ごとに、よそ見をして数歩まっすぐ進んでしまう割合 */
const DAZE: Record<CpuLevel, number> = { easy: 0.014, normal: 0.004, hard: 0 };

export interface Snake {
  id: string;
  nickname: string;
  color: string;
  snake: Pos[];
  direction: Dir;
  nextDirection: Dir;
  score: number;
  isAlive: boolean;
}

const ahead = (s: Snake, d: Dir): Pos => ({ x: s.snake[0].x + STEP[d].x, y: s.snake[0].y + STEP[d].y });
const same = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y;

/** 次に向かう方向。エサへの近道を探し、強いほど、行き止まりと正面衝突を避ける */
export function snakeDir(me: Snake, other: Snake, food: Pos, size: number, level: CpuLevel): Dir {
  const wall = new Uint8Array(size * size);
  for (const p of [...me.snake, ...other.snake]) wall[p.y * size + p.x] = 1;
  const free = (p: Pos) => p.x >= 0 && p.y >= 0 && p.x < size && p.y < size && !wall[p.y * size + p.x];

  /** そこから行ける広さと、エサまでの歩数 */
  const flood = (from: Pos) => {
    const seen = new Int16Array(size * size).fill(-1);
    seen[from.y * size + from.x] = 0;
    const queue = [from];
    let toFood = Infinity;
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i];
      const n = seen[p.y * size + p.x];
      if (same(p, food)) toFood = n;
      for (const d of DIRS) {
        const q = { x: p.x + STEP[d].x, y: p.y + STEP[d].y };
        if (free(q) && seen[q.y * size + q.x] < 0) {
          seen[q.y * size + q.x] = n + 1;
          queue.push(q);
        }
      }
    }
    return { space: queue.length, toFood };
  };

  const rivalNext = other.isAlive ? DIRS.map((d) => ahead(other, d)) : [];
  let best = me.direction;
  let score = -Infinity;
  for (const d of DIRS) {
    if (d === OPPOSITE[me.direction]) continue;
    const to = ahead(me, d);
    if (!free(to)) continue;
    let s: number;
    if (level === 'easy') s = -(Math.abs(to.x - food.x) + Math.abs(to.y - food.y));
    else {
      const f = flood(to);
      s = -Math.min(f.toFood, 1000);
      if (f.space < me.snake.length + 5) s -= 5000 - f.space;
      if (rivalNext.some((p) => same(p, to))) s -= 2000;
    }
    if (d === me.direction) s += 0.1;
    if (s > score) [best, score] = [d, s];
  }
  return best;
}

export class SnakeCpu extends CpuSocket {
  private all: Snake[] = [];
  private food: Pos = { x: 0, y: 0 };
  private dazed = 0;
  private turns: Dir[] = [];

  constructor(nickname: string, level: CpuLevel, private readonly settings: { gridSize: number; timeLimit: number }, random?: () => number) {
    super(nickname, level, random);
  }

  protected joined() {
    return {
      settings: this.settings,
      availableColors: COLORS,
      players: [ME, CPU].map((id, i) => ({ id, nickname: this.nameOf(id), isReady: true, color: COLORS[i].hex })),
    };
  }

  protected start(): void {
    const g = this.settings.gridSize;
    const make = (id: string, i: number, direction: Dir, snake: Pos[]): Snake => ({
      id, nickname: this.nameOf(id), color: COLORS[i].hex, snake, direction, nextDirection: direction, score: 0, isAlive: true,
    });
    this.all = [
      make(ME, 0, 'right', [5, 4, 3].map((x) => ({ x, y: 5 }))),
      make(CPU, 1, 'left', [6, 5, 4].map((n) => ({ x: g - n, y: g - 6 }))),
    ];
    this.dazed = 0;
    this.turns = [];
    this.food = this.newFood();
    this.emit({ type: 'game_start', gridSize: g, players: this.all, food: this.food });
    this.every(TICK_MS, () => this.tick());
    if (this.settings.timeLimit > 0) {
      let remaining = this.settings.timeLimit;
      this.every(1000, () => {
        remaining--;
        if (remaining <= 0) this.byScore('time_up');
        else if (remaining % 10 === 0 || remaining <= 10) this.emit({ type: 'time_update', remaining });
      });
    }
  }

  protected receive(msg: Msg): void {
    if (msg.type !== 'direction_change') return;
    // すばやい2回の曲がりを取りこぼさないよう、2つまで順番に覚える（対戦サーバーと同じ）
    const dir = msg.direction as Dir;
    const last = this.turns.at(-1) ?? this.all[0].direction;
    if (dir !== last && dir !== OPPOSITE[last] && this.turns.length < 2) this.turns.push(dir);
  }

  private newFood(): Pos {
    const g = this.settings.gridSize;
    for (let i = 0; i < 100; i++) {
      const p = { x: Math.floor(this.random() * g), y: Math.floor(this.random() * g) };
      if (!this.all.some((s) => s.snake.some((q) => same(p, q)))) return p;
    }
    return { x: 0, y: 0 };
  }

  private die(s: Snake, killedBy: string): void {
    s.isAlive = false;
    this.emit({ type: 'player_died', id: s.id, nickname: s.nickname, killedBy });
  }

  private tick(): void {
    const [me, cpu] = this.all;
    const g = this.settings.gridSize;
    if (this.dazed > 0) this.dazed--;
    else if (this.random() < DAZE[this.level]) this.dazed = 3 + Math.floor(this.random() * 4);
    else cpu.nextDirection = snakeDir(cpu, me, this.food, g, this.level);

    me.nextDirection = this.turns.shift() ?? me.direction;

    // 2人を同時に動かす（対戦サーバーと同じ）
    for (const s of this.all) if (s.nextDirection !== OPPOSITE[s.direction]) s.direction = s.nextDirection;
    const to = this.all.map((s) => ahead(s, s.direction));
    const deaths = this.all.map((s, i) => {
      const p = to[i];
      if (p.x < 0 || p.y < 0 || p.x >= g || p.y >= g) return 'wall';
      if (s.snake.some((q) => same(p, q))) return 'self';
      if (same(p, to[1 - i])) return 'opponent';
      return this.all[1 - i].snake.some((q) => same(p, q)) ? 'opponent_body' : null;
    });
    this.all.forEach((s, i) => {
      const killedBy = deaths[i];
      if (killedBy) return this.die(s, killedBy);
      s.snake.unshift(to[i]);
      if (same(to[i], this.food)) {
        s.score += 10;
        this.food = this.newFood();
      } else s.snake.pop();
    });

    const alive = this.all.filter((s) => s.isAlive);
    if (alive.length === 2) this.emit({ type: 'game_state', players: this.all, food: this.food });
    else if (alive.length === 1) this.end(alive[0].id, 'opponent_died');
    else this.byScore('opponent_died');
  }

  private byScore(reason: string): void {
    const [me, cpu] = this.all;
    const diff = me.score - cpu.score || me.snake.length - cpu.snake.length;
    if (diff === 0) this.end('', 'draw');
    else this.end(diff > 0 ? ME : CPU, reason);
  }

  private end(winner: string, reason: string): void {
    this.finish({
      winner, winnerNickname: this.nameOf(winner), reason,
      results: this.all.map((s) => ({ id: s.id, nickname: s.nickname, score: s.score, length: s.snake.length })),
    });
  }
}
