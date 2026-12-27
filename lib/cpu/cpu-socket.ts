import type { CpuLevel } from '@/lib/arcade-cpu';
import { CPU_NAMES } from '@/lib/cpu-room';

/**
 * CPU 対戦の土台。対戦サーバーの部屋の代わりに、ブラウザの中だけで動く。
 *
 * WebSocket と同じ形（send / onmessage / close / readyState）をしているので、対戦のフックは
 * 接続先を差し替えるだけでよい。やりとりする中身は、対戦サーバー（workers/tetris-battle）と同じにする。
 * ゲームごとには、開始（start）と、遊んでいる人から届く知らせ（receive）を書く。
 */

export type Msg = { type: string } & Record<string, unknown>;

export const ME = 'me';
export const CPU = 'cpu';

const COUNTDOWN_SEC = 3;

export abstract class CpuSocket {
  readyState: number = 1; // WebSocket.OPEN
  onmessage: ((e: { data: string }) => void) | null = null;
  onopen: unknown = null;
  onerror: unknown = null;
  onclose: unknown = null;

  private timers = new Set<ReturnType<typeof setInterval>>();
  protected playing = false;

  constructor(
    protected readonly nickname: string,
    protected readonly level: CpuLevel,
    protected readonly random: () => number = Math.random,
  ) {}

  protected abstract start(): void;
  protected abstract receive(msg: Msg): void;
  /** room_joined に足す、ゲームごとの値 */
  protected abstract joined(): Record<string, unknown>;

  open(): void {
    this.emit({
      type: 'room_joined',
      roomId: CPU,
      roomCode: null,
      yourId: ME,
      players: [
        { id: ME, nickname: this.nickname, isReady: true },
        { id: CPU, nickname: this.cpuName, isReady: true },
      ],
      ...this.joined(),
    });
    this.countdown();
  }

  send(raw: string): void {
    const msg = JSON.parse(raw) as Msg;
    if (msg.type === 'leave') return this.close();
    // 画面の描画の途中で送られることがあるので、返事は描画が済んでから返す
    queueMicrotask(() => {
      if (this.readyState !== 1) return;
      // 「再戦する」のとき、画面は準備を外す知らせを送る
      if (msg.type === 'unready') this.countdown();
      else if (this.playing) this.receive(msg);
    });
  }

  close(): void {
    this.readyState = 3; // WebSocket.CLOSED
    this.stop();
  }

  protected get cpuName(): string {
    return CPU_NAMES[this.level];
  }

  protected nameOf(id: string): string {
    return id === ME ? this.nickname : id === CPU ? this.cpuName : '';
  }

  protected emit(msg: Msg): void {
    this.onmessage?.({ data: JSON.stringify(msg) });
  }

  protected every(ms: number, fn: () => void): void {
    this.timers.add(setInterval(fn, ms));
  }

  protected after(ms: number, fn: () => void): void {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  }

  /** 決着。以後の知らせは受けない */
  protected finish(msg: Omit<Msg, 'type'>): void {
    if (!this.playing) return;
    this.stop();
    this.emit({ type: 'game_end', ...msg });
  }

  protected newSeed(): number {
    return 1 + Math.floor(this.random() * 2_147_483_646);
  }

  private stop(): void {
    this.playing = false;
    this.timers.forEach((t) => clearInterval(t));
    this.timers.clear();
  }

  private countdown(): void {
    this.stop();
    let seconds = COUNTDOWN_SEC;
    this.emit({ type: 'countdown', seconds });
    this.every(1000, () => {
      seconds--;
      if (seconds > 0) {
        this.emit({ type: 'countdown', seconds });
        return;
      }
      this.stop();
      this.playing = true;
      this.start();
    });
  }
}
