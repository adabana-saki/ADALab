import { bestPlacement, type ArcadeMsg, type CpuLevel } from '@/lib/arcade-cpu';
import { CPU_NAMES } from '@/lib/cpu-room';
import { FIELD_COL, FIELD_ROW, SPAWN_X, clearFullLines, collides, getPieceMatrix } from '@/lib/tetris-engine';
import { attackLines, generateBag, pushGarbage, seededRandom, type AttackType } from '@/lib/tetris-battle-rules';

/**
 * テトリスの CPU 対戦。通信はせず、対戦サーバー（TetrisRoom）と同じ形のメッセージをブラウザの中だけで出す。
 * CPU も人と同じ順番のピースを、決まった速さで置く。
 */

/** 1つ置くまでの秒数・うっかり置き間違える割合 */
const SPEC: Record<CpuLevel, { interval: number; slip: number }> = {
  easy: { interval: 2.6, slip: 0.16 },
  normal: { interval: 1.6, slip: 0.06 },
  hard: { interval: 0.9, slip: 0.01 },
};

const CLEAR_TYPES: AttackType[] = ['single', 'double', 'triple', 'tetris'];
const LINE_SCORES = [0, 100, 300, 500, 800];

export class TetrisCpu {
  field: number[][] = Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));
  score = 0;
  lines = 0;
  pending = 0;
  dead = false;
  private bag: number[] = [];
  private combo = 0;
  private lastBig = false;
  private wait: number;
  private readonly next: () => number;

  constructor(
    seed: number,
    private readonly level: CpuLevel,
    private readonly on: { place: () => void; attack: (lines: number) => void; dead: () => void },
    private readonly random: () => number = Math.random,
  ) {
    const rng = seededRandom(seed);
    this.next = () => {
      if (this.bag.length === 0) this.bag = generateBag(rng);
      return this.bag.pop()!;
    };
    this.wait = this.pause();
  }

  get gameLevel(): number {
    return Math.min(15, Math.floor(this.lines / 10) + 1);
  }

  tick(dt: number): void {
    if (this.dead) return;
    this.wait -= dt;
    if (this.wait > 0) return;
    this.wait += this.pause();
    this.drop();
  }

  private pause(): number {
    return SPEC[this.level].interval * (0.75 + this.random() * 0.5);
  }

  private drop(): void {
    const type = this.next();
    if (collides(this.field, getPieceMatrix(type, 0), SPAWN_X, 0)) return this.die();

    let to = bestPlacement(this.field, type, 0);
    // 「よわい」は高く積まれていてもうっかりするので、長引くと自分から崩れる
    const safe = this.level === 'easy' || this.field.slice(0, FIELD_ROW - 8).every((row) => row.every((c) => c === 0));
    if (safe && this.random() < SPEC[this.level].slip) {
      const matrix = getPieceMatrix(type, Math.floor(this.random() * 4));
      const x = Math.floor(this.random() * (FIELD_COL + 1)) - 1;
      if (!collides(this.field, matrix, x, 0)) to = { x, rotation: 0, matrix };
    }
    if (!to) return this.die();
    let y = 0;
    while (!collides(this.field, to.matrix, to.x, y + 1)) y++;
    const { matrix, x } = to;
    matrix.forEach((row, my) => row.forEach((v, mx) => { if (v) this.field[y + my][x + mx] = type; }));

    const { field, cleared } = clearFullLines(this.field);
    this.field = field;
    if (cleared.length > 0) {
      const big = cleared.length === 4;
      const b2b = big && this.lastBig;
      this.lastBig = big;
      this.combo++;
      const empty = field.every((row) => row.every((c) => c === 0));
      const points = LINE_SCORES[cleared.length] * (b2b ? 1.5 : 1) + this.combo * 50 + (empty ? 3000 : 0);
      this.score += Math.floor(points) * this.gameLevel;
      this.lines += cleared.length;
      const attack = attackLines(empty ? 'perfectClear' : CLEAR_TYPES[cleared.length - 1], this.combo, b2b);
      const offset = Math.min(attack, this.pending);
      this.pending -= offset;
      if (attack > offset) this.on.attack(attack - offset);
    } else {
      this.combo = 0;
      if (this.pending > 0) {
        pushGarbage(this.field, this.pending, this.random);
        this.pending = 0;
      }
    }
    this.on.place();
    if (this.field[0].some((c) => c !== 0)) this.die();
  }

  private die(): void {
    this.dead = true;
    this.on.dead();
  }
}

const ME = 'me';
const CPU = 'cpu';
const TICK_MS = 50;
const COUNTDOWN_SEC = 3;

export class TetrisCpuRoom {
  private cpu: TetrisCpu | null = null;
  private timers: ReturnType<typeof setInterval>[] = [];
  /** 遊んでいる人がこれから受けるおじゃま（相殺に使う） */
  private pending = 0;

  constructor(
    private readonly nickname: string,
    private readonly level: CpuLevel,
    private readonly emit: (msg: ArcadeMsg) => void,
  ) {}

  open(): void {
    this.emit({
      type: 'room_joined',
      roomId: CPU,
      roomCode: null,
      yourId: ME,
      players: [
        { id: ME, nickname: this.nickname, isReady: true },
        { id: CPU, nickname: CPU_NAMES[this.level], isReady: true },
      ],
    });
    this.countdown();
  }

  /** もう一度。カウントダウンからやり直す */
  countdown(): void {
    this.close();
    let seconds = COUNTDOWN_SEC;
    this.emit({ type: 'countdown', seconds });
    this.every(1000, () => {
      seconds--;
      if (seconds > 0) this.emit({ type: 'countdown', seconds });
      else this.play();
    });
  }

  close(): void {
    this.timers.forEach(clearInterval);
    this.timers = [];
    this.cpu = null;
  }

  attack(type: AttackType, combo: number, b2b: boolean): void {
    if (!this.cpu) return;
    const lines = attackLines(type, combo, b2b);
    const offset = Math.min(lines, this.pending);
    this.pending -= offset;
    this.cpu.pending += lines - offset;
  }

  /** 受けたおじゃまが盤面に積まれた */
  landed(lines: number): void {
    this.pending = Math.max(0, this.pending - lines);
  }

  gameOver(): void {
    if (this.cpu) this.finish(CPU);
  }

  private every(ms: number, fn: () => void): void {
    this.timers.push(setInterval(fn, ms));
  }

  private play(): void {
    this.close();
    this.pending = 0;
    const seed = 1 + Math.floor(Math.random() * 2_147_483_646);
    this.emit({ type: 'game_start', seed });
    const cpu = new TetrisCpu(seed, this.level, {
      place: () => this.emit({ type: 'opponent_update', id: CPU, field: cpu.field, score: cpu.score, lines: cpu.lines, level: cpu.gameLevel }),
      attack: (lines) => {
        this.pending += lines;
        this.emit({ type: 'receive_garbage', lines });
      },
      dead: () => {
        this.emit({ type: 'opponent_game_over', id: CPU });
        this.finish(ME);
      },
    });
    this.cpu = cpu;
    let prev = performance.now();
    this.every(TICK_MS, () => {
      const now = performance.now();
      cpu.tick(Math.min(1, (now - prev) / 1000));
      prev = now;
    });
  }

  private finish(winner: string): void {
    this.close();
    this.emit({ type: 'game_end', winner, winnerNickname: winner === ME ? this.nickname : CPU_NAMES[this.level] });
  }
}
