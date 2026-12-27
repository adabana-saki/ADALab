import type { CpuLevel } from '@/lib/arcade-cpu';
import { createBattleBoard, getNeighbors, revealFrom, type BoardCell } from '@/lib/minesweeper-board';
import { CPU, CpuSocket, ME, type Msg } from './cpu-socket';

export interface MinesweeperSettings {
  difficulty: 'beginner' | 'intermediate' | 'expert';
  width: number;
  height: number;
  mines: number;
}

const TIME_LIMIT = 300;

/** 1マス開くのにかかる秒数と、そのたびに地雷を踏んでしまう割合 */
const SPEC: Record<CpuLevel, { interval: number; blunder: number }> = {
  easy: { interval: 3.2, blunder: 0.006 },
  normal: { interval: 1.8, blunder: 0.0015 },
  hard: { interval: 0.9, blunder: 0.0003 },
};

/** マインスイーパーの CPU 対戦。人と同じ盤面を、開いたマスの隣から順に開けていく */
export class MinesweeperCpu extends CpuSocket {
  private board: BoardCell[][] = [];
  private opened = { me: 0, cpu: 0 };
  private startedAt = 0;

  constructor(nickname: string, level: CpuLevel, private readonly settings: MinesweeperSettings, random?: () => number) {
    super(nickname, level, random);
  }

  protected joined() {
    return { settings: { difficulty: this.settings.difficulty, timeLimit: TIME_LIMIT } };
  }

  protected start(): void {
    const { width, height, mines, difficulty } = this.settings;
    const seed = this.newSeed();
    this.startedAt = Date.now();
    this.emit({ type: 'game_start', seed, settings: { difficulty, timeLimit: TIME_LIMIT } });
    const made = createBattleBoard(seed, width, height, mines);
    this.board = made.board;
    this.opened = { me: made.revealed, cpu: made.revealed };
    this.progress();
    this.every(1000, () => {
      const remaining = TIME_LIMIT - this.elapsed();
      if (remaining <= 0) {
        const diff = this.opened.me - this.opened.cpu;
        this.end(diff === 0 ? '' : diff > 0 ? ME : CPU, null, null);
      } else this.emit({ type: 'time_update', remaining });
    });
    this.step();
  }

  protected receive(msg: Msg): void {
    if (msg.type === 'progress') this.opened.me = msg.revealed as number;
    else if (msg.type === 'finished') this.end(ME, msg.time as number, null);
    else if (msg.type === 'lost') this.end(CPU, 'lost', null);
  }

  private elapsed(): number {
    return Math.floor((Date.now() - this.startedAt) / 1000);
  }

  private get safeCells(): number {
    const { width, height, mines } = this.settings;
    return width * height - mines;
  }

  private progress(): void {
    this.emit({ type: 'opponent_progress', playerId: CPU, revealed: this.opened.cpu, flagged: 0, percentage: Math.round((this.opened.cpu / this.safeCells) * 100) });
  }

  private step(): void {
    const { interval, blunder } = SPEC[this.level];
    this.after(interval * (500 + this.random() * 1000), () => {
      if (this.random() < blunder) {
        this.emit({ type: 'opponent_lost', playerId: CPU });
        this.end(ME, null, 'lost');
        return;
      }
      const { width, height } = this.settings;
      const closed: [number, number][] = [];
      const edge: [number, number][] = [];
      this.board.forEach((row, y) => row.forEach((c, x) => {
        if (c.isRevealed || c.isMine) return;
        closed.push([x, y]);
        if (getNeighbors(x, y, width, height).some(([nx, ny]) => this.board[ny][nx].isRevealed)) edge.push([x, y]);
      }));
      const from = edge.length ? edge : closed;
      this.opened.cpu += revealFrom(this.board, [from[Math.floor(this.random() * from.length)]]).revealed;
      this.progress();
      if (this.opened.cpu < this.safeCells) return this.step();
      const time = this.elapsed();
      this.emit({ type: 'opponent_finished', playerId: CPU, time });
      this.end(CPU, null, time);
    });
  }

  /** me・cpu は、開け終えた秒数か、地雷を踏んだ（lost）か、途中（null）。結果の形は対戦サーバーと同じ */
  private end(winner: string, me: number | 'lost' | null, cpu: number | 'lost' | null): void {
    const row = (id: string, r: number | 'lost' | null) => ({
      id, nickname: this.nameOf(id), time: typeof r === 'number' ? r : null, status: id === winner ? 'won' : r === 'lost' ? 'lost' : 'timeout',
    });
    this.finish({ winner, winnerNickname: this.nameOf(winner), results: [row(ME, me), row(CPU, cpu)] });
  }
}
