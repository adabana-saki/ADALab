import type { ArcadeCpu, ArcadeMsg, CpuLevel, CreateCpu } from '@/lib/arcade-cpu';

/**
 * CPU 対戦の部屋。サーバーの BattleRoom と同じ順番・同じ形のメッセージを、ブラウザの中だけで出す。
 * 通信しないので、画面側は人との対戦と同じ処理のまま動く。
 */

export const CPU_NAMES: Record<CpuLevel, string> = { easy: 'CPU（よわい）', normal: 'CPU（ふつう）', hard: 'CPU（つよい）' };

const ME = 'me';
const CPU = 'cpu';
const TICK_MS = 50;
const COUNTDOWN_SEC = 3;

interface Options {
  nickname: string;
  level: CpuLevel;
  timeLimit: number;
  createCpu: CreateCpu;
  emit: (msg: ArcadeMsg) => void;
}

export class CpuRoom {
  private cpu: ArcadeCpu | null = null;
  private timers: ReturnType<typeof setInterval>[] = [];
  private mine: Record<string, unknown> & { score: number } = { score: 0 };
  private sent = 0;

  constructor(private readonly o: Options) {}

  open(): void {
    this.o.emit({
      type: 'room_joined',
      roomCode: null,
      yourId: ME,
      players: [
        { id: ME, nickname: this.o.nickname, isReady: true },
        { id: CPU, nickname: CPU_NAMES[this.o.level], isReady: true },
      ],
    });
    this.countdown();
  }

  /** もう一度。カウントダウンからやり直す */
  countdown(): void {
    this.close();
    let seconds = COUNTDOWN_SEC;
    this.o.emit({ type: 'countdown', seconds });
    this.every(1000, () => {
      seconds--;
      if (seconds > 0) this.o.emit({ type: 'countdown', seconds });
      else this.play();
    });
  }

  close(): void {
    this.timers.forEach(clearInterval);
    this.timers = [];
    this.cpu = null;
  }

  /** 遊んでいる人の画面から届くメッセージ */
  receive(msg: ArcadeMsg): void {
    if (!this.cpu) return;
    if (msg.type === 'state') {
      const { score, lines, words, grid, chain } = msg as Record<string, unknown>;
      this.mine = { ...this.mine, score: Math.max(this.mine.score, Number(score) || 0) };
      if (lines !== undefined) Object.assign(this.mine, { lines, words });
      if (Array.isArray(grid)) {
        this.mine.maxTile = Math.max(Number(this.mine.maxTile) || 0, ...(grid as number[][]).flat());
        this.mine.bestChain = Math.max(Number(this.mine.bestChain) || 0, Number(chain) || 0);
      }
    } else if (msg.type === 'attack') {
      this.sent += Number(msg.lines ?? msg.stones) || 0;
      this.cpu.receive(msg);
    }
  }

  private every(ms: number, fn: () => void): void {
    this.timers.push(setInterval(fn, ms));
  }

  private play(): void {
    this.close();
    const { level, timeLimit, createCpu, emit } = this.o;
    const seed = Math.floor(Math.random() * 2_147_483_647);
    this.mine = { score: 0 };
    this.sent = 0;
    emit({ type: 'game_start', seed, timeLimit });
    this.cpu = createCpu({ seed, level, emit: (m) => emit({ ...m, id: CPU }) });

    // 画面が裏に回ってタイマーが遅れても、時計どおりに進める
    const startedAt = performance.now();
    let prev = startedAt;
    let shown = timeLimit;
    this.every(TICK_MS, () => {
      const now = performance.now();
      this.cpu?.tick(Math.min(1, (now - prev) / 1000));
      prev = now;
      const remaining = timeLimit - Math.floor((now - startedAt) / 1000);
      if (remaining <= 0) this.finish();
      else if (remaining !== shown) {
        shown = remaining;
        emit({ type: 'time_update', remaining });
      }
    });
  }

  private finish(): void {
    if (!this.cpu) return;
    const rows = [
      { ...this.mine, id: ME, nickname: this.o.nickname, sent: this.sent },
      { ...this.cpu.result(), id: CPU, nickname: CPU_NAMES[this.o.level] },
    ].sort((a, b) => b.score - a.score);
    const draw = rows[0].score === rows[1].score;
    this.close();
    this.o.emit({
      type: 'game_end',
      winner: draw ? '' : rows[0].id,
      winnerNickname: draw ? '' : rows[0].nickname,
      reason: 'time_up',
      results: rows,
    });
  }
}
