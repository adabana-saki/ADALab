import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TetrisCpu, TetrisCpuRoom } from '@/lib/tetris-cpu';
import { attackLines, generateBag, pushGarbage, seededRandom } from '@/lib/tetris-battle-rules';
import { FIELD_COL, FIELD_ROW } from '@/lib/tetris-engine';
import type { CpuLevel } from '@/lib/arcade-cpu';

const quiet = { place: () => {}, attack: () => {}, dead: () => {} };

/** 相手から何もされないときの、CPU の強さ */
function solo(level: CpuLevel, seed: number, sec: number) {
  let sent = 0;
  const cpu = new TetrisCpu(seed, level, { ...quiet, attack: (n) => (sent += n) }, seededRandom(seed * 7 + 1));
  let t = 0;
  for (; t < sec && !cpu.dead; t += 0.05) cpu.tick(0.05);
  return { t, sent, lines: cpu.lines, dead: cpu.dead };
}

describe('テトリス対戦の決まり', () => {
  it('攻撃の段数はルール説明と同じ', () => {
    expect(attackLines('single', 1, false)).toBe(0);
    expect(attackLines('double', 1, false)).toBe(1);
    expect(attackLines('triple', 1, false)).toBe(2);
    expect(attackLines('tetris', 1, false)).toBe(4);
    expect(attackLines('tetris', 1, true)).toBe(5);
    expect(attackLines('double', 3, false)).toBe(3);
    expect(attackLines('perfectClear', 1, false)).toBe(10);
  });

  it('同じシードなら同じ順番で、7つごとに全種類が出る', () => {
    const [a, b] = [seededRandom(123), seededRandom(123)];
    for (let i = 0; i < 5; i++) {
      const bag = generateBag(a);
      expect(bag).toEqual(generateBag(b));
      expect([...bag].sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    }
  });

  it('おじゃまは下から積まれ、1段に穴が1つ', () => {
    const f = Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));
    pushGarbage(f, 3, seededRandom(5));
    expect(f).toHaveLength(FIELD_ROW);
    expect(f[FIELD_ROW - 4].every((c) => c === 0)).toBe(true);
    for (const row of f.slice(-3)) expect(row.filter((c) => c === 0)).toHaveLength(1);
  });
});

describe('テトリスの CPU', () => {
  it('強いほど、多く消して多く攻撃する', () => {
    const avg = (level: CpuLevel) => {
      const r = Array.from({ length: 12 }, (_, i) => solo(level, i + 1, 120));
      return { lines: r.reduce((a, x) => a + x.lines, 0) / 12, sent: r.reduce((a, x) => a + x.sent, 0) / 12, dead: r.filter((x) => x.dead).length };
    };
    const [e, n, h] = [avg('easy'), avg('normal'), avg('hard')];
    expect(e.lines).toBeLessThan(n.lines);
    expect(n.lines).toBeLessThan(h.lines);
    expect(e.sent).toBeLessThan(h.sent);
    // 何もされていないのに、2分でほとんど自滅しない
    expect(h.dead).toBe(0);
    expect(n.dead).toBeLessThan(4);
  });

  it('受けたおじゃまを、消した分だけ打ち消す', () => {
    let sent = 0;
    const cpu = new TetrisCpu(9, 'hard', { ...quiet, attack: (n) => (sent += n) }, seededRandom(3));
    cpu.pending = 4;
    for (let i = 0; i < 400 && cpu.pending > 0; i++) cpu.tick(0.05);
    expect(cpu.pending).toBe(0);
    // 全部積まれて終わるか、先に消して打ち消すか。どちらでも、打ち消した分は送らない
    expect(sent).toBeLessThanOrEqual(4);
  });

  it('攻撃され続けると、どの強さも負ける', () => {
    for (const level of ['easy', 'normal', 'hard'] as const) {
      const cpu = new TetrisCpu(4, level, quiet, seededRandom(8));
      for (let i = 0; i < 6000 && !cpu.dead; i++) {
        if (i % 60 === 0) cpu.pending += 3;
        cpu.tick(0.05);
      }
      expect(cpu.dead).toBe(true);
    }
  });
});

describe('CPU 対戦の部屋', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('始まって、自分が積み上がったら CPU の勝ち。もう一度もできる', () => {
    const log: { type: string; [k: string]: unknown }[] = [];
    const room = new TetrisCpuRoom('あなた', 'normal', (m) => log.push(m));
    room.open();
    vi.advanceTimersByTime(3000);
    expect(log.map((m) => m.type).slice(0, 5)).toEqual(['room_joined', 'countdown', 'countdown', 'countdown', 'game_start']);
    vi.advanceTimersByTime(20000);
    expect(log.some((m) => m.type === 'opponent_update')).toBe(true);
    room.gameOver();
    expect(log.at(-1)).toMatchObject({ type: 'game_end', winner: 'cpu', winnerNickname: 'CPU（ふつう）' });
    const n = log.length;
    vi.advanceTimersByTime(5000);
    expect(log).toHaveLength(n);
    room.countdown();
    vi.advanceTimersByTime(3000);
    expect(log.at(-1)?.type).toBe('game_start');
    room.close();
  });

  it('攻撃し続ければ勝てる', () => {
    const log: { type: string; [k: string]: unknown }[] = [];
    const room = new TetrisCpuRoom('あなた', 'hard', (m) => log.push(m));
    room.open();
    vi.advanceTimersByTime(3000);
    for (let i = 0; i < 60 && log.at(-1)?.type !== 'game_end'; i++) {
      room.attack('tetris', 1, true);
      vi.advanceTimersByTime(2000);
    }
    expect(log.at(-1)).toMatchObject({ type: 'game_end', winner: 'me' });
  });
});
