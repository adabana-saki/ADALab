import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMergeCpu, createTypingCpu, type ArcadeMsg, type CpuLevel } from '@/lib/arcade-cpu';
import { rankOf } from '@/lib/arcade-rank';
import { CpuRoom } from '@/lib/cpu-room';
import { COLS, STONE, WILD, dropStones, emptyGrid, keepLargest, place } from '@/lib/merge-drop-engine';
import { MergeRun, WILD_EVERY, attackStones } from '@/lib/merge-drop-run';
import { createSeededRandom } from '@/lib/seededRandom';
import { BLAST_EVERY, TypingRun, type LockResult } from '@/lib/typing-tetris-run';
import { attackLines } from '@/lib/typing-tetris-attack';

const seeded = (seed = 1) => {
  const r = createSeededRandom(seed);
  return () => r.next();
};
const filled = (f: number[][]) => f.flat().filter(Boolean).length;

describe('タイピングテトリスの進行', () => {
  const make = (revive = true) => {
    const locks: LockResult[] = [];
    const run = new TypingRun({ lang: 'ja', random: seeded(), revive, onLock: (r) => locks.push(r) });
    return { run, locks };
  };

  it(`${BLAST_EVERY}語続けて打ち切ると、一番下の段が吹き飛ぶ`, () => {
    const { run, locks } = make();
    for (let i = 0; i < BLAST_EVERY; i++) run.type(run.st.word.answer);
    expect(locks.map((l) => l.blast)).toEqual([false, false, true]);
    expect(filled(run.st.field)).toBeLessThan(BLAST_EVERY * 4);
    expect(run.st.blasts).toBe(1);
  });

  it('かな入力でも打てる。打ち途中の違う字では弾かない', () => {
    const { run, locks } = make();
    const word = run.st.word.text;
    run.type(word.slice(0, 1) + 'か');
    expect(run.st.input).toBe(word.slice(0, 1) + 'か');
    run.type(word.slice(0, 1) + 'か' + word);
    expect(locks[0].bonus).toBe(true);
    expect(run.st.input).toBe('');
  });

  it('打ち切る前に床に着くと、連続が 0 に戻る', () => {
    const { run, locks } = make();
    run.type(run.st.word.answer);
    expect(run.st.combo).toBe(1);
    for (let i = 0; i < 25 * 20 && locks.length < 2; i++) run.tick(0.05);
    expect(locks[1].bonus).toBe(false);
    expect(run.st.combo).toBe(0);
  });

  it('立て直しありなら、積み上がっても空の盤面で再開する', () => {
    const { run } = make();
    while (run.st.knockouts === 0) run.tick(0.5);
    expect(run.st.over).toBe(false);
    expect(run.st.piece).toBeNull();
    const score = run.st.score;
    run.tick(3);
    expect(run.st.piece).not.toBeNull();
    expect(filled(run.st.field)).toBe(0);
    expect(run.st.score).toBe(score);
  });

  it('立て直しなしなら、積み上がったら終わる', () => {
    const { run } = make(false);
    for (let i = 0; i < 2000 && !run.st.over; i++) run.tick(0.5);
    expect(run.st.over).toBe(true);
    run.type('a');
    expect(run.tick(1)).toBe(false);
  });

  it('おじゃまが上まで届いたら積み上がり。立て直し中は受けない', () => {
    const { run } = make();
    run.addGarbage(18, 0);
    run.addGarbage(6, 0);
    expect(run.st.knockouts).toBe(1);
    run.addGarbage(6, 0);
    expect(run.st.knockouts).toBe(1);
  });

  it('吹き飛ばすと、ラインを消していなくても1段送る', () => {
    expect(attackLines(0, true, true)).toBe(1);
    expect(attackLines(2, true, true)).toBe(3);
  });
});

describe('2048テトリスの石と★', () => {
  it('石は合体せず、隣で合体が起きると壊れる', () => {
    const g = emptyGrid();
    g[6] = [STONE, 4, STONE, 0, 0];
    g[5][0] = STONE;
    const r = place(g, 1, 4)!;
    expect(r.events).toHaveLength(1);
    expect(r.grid.flat().filter((v) => v === STONE)).toHaveLength(0);
    expect(r.grid[6][1]).toBe(8);
  });

  it('★は隣で一番大きい数字に変わって合体する。隣に数字が無ければ 2 になる', () => {
    const g = emptyGrid();
    g[6] = [0, 64, 0, 8, 0];
    expect(place(g, 2, WILD)!.grid[6]).toEqual([0, 0, 128, 8, 0]);
    expect(place(emptyGrid(), 2, WILD)!.grid[6][2]).toBe(2);
  });

  it('石は上の2段には積もらない', () => {
    const g = dropStones(emptyGrid(), Array(20).fill(3));
    expect(g.map((r) => r[3])).toEqual([0, 0, 1, 1, 1, 1, 1]);
  });

  it('立て直しでは大きい数字だけが残り、石は消える', () => {
    const g = emptyGrid();
    g[6] = [2, 256, STONE, 32, 4];
    g[5] = [128, 2, 64, STONE, 0];
    expect(keepLargest(g, 4).flat().filter(Boolean).sort((a, b) => a - b)).toEqual([32, 64, 128, 256]);
  });

  it(`合体を${WILD_EVERY}回すると、次が★になる`, () => {
    let wild = false;
    const run = new MergeRun({ random: seeded(5), revive: true, onLand: (r) => { wild ||= r.wild; } });
    for (let i = 0; i < 400 && !wild; i++) {
      run.hardDrop(i % COLS);
      run.tick(3);
    }
    expect(wild).toBe(true);
    expect(run.st.next).toBe(WILD);
  });

  it('続けて合体させると倍率が上がり、合体しない所に落とすと戻る', () => {
    const run = new MergeRun({ random: () => 0, revive: true }); // ずっと 2 が落ちてくる
    run.hardDrop(0);
    expect(run.st.combo).toBe(0);
    run.hardDrop(0);
    expect([run.st.combo, run.st.score]).toEqual([1, 4]);
    run.hardDrop(4);
    expect(run.st.combo).toBe(0);
    run.hardDrop(4);
    run.hardDrop(3);
    expect(run.st.combo).toBe(0);
  });

  it('送る石の数は、連鎖と大きい数字で決まる（最大5）', () => {
    expect([attackStones(0, 0), attackStones(1, 64), attackStones(2, 16), attackStones(1, 128), attackStones(9, 512)]).toEqual([0, 0, 1, 1, 5]);
  });
});

describe('CPU', () => {
  it.each([['タイピングテトリス', createTypingCpu], ['2048テトリス', createMergeCpu]] as const)('%s: 強いほど点が高い', (_, create) => {
    const average = (level: CpuLevel) => {
      let sum = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const cpu = create({ seed: seed * 991, level, emit: () => {} });
        for (let t = 0; t < 120 * 20; t++) cpu.tick(0.05);
        sum += cpu.result().score;
      }
      return sum / 12;
    };
    const [easy, normal, hard] = (['easy', 'normal', 'hard'] as const).map(average);
    expect(normal).toBeGreaterThan(easy * 1.3);
    expect(hard).toBeGreaterThan(normal * 1.3);
  });
});

describe('CPU 対戦の部屋', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('カウントダウン → 開始 → 時間切れで結果。もう一度もできる', () => {
    const msgs: ArcadeMsg[] = [];
    const types = () => msgs.map((m) => m.type);
    const room = new CpuRoom({ nickname: 'あ', level: 'easy', timeLimit: 20, createCpu: createMergeCpu, emit: (m) => msgs.push(m) });
    room.open();
    expect(types()).toEqual(['room_joined', 'countdown']);
    vi.advanceTimersByTime(3100);
    expect(types()).toContain('game_start');
    room.receive({ type: 'state', score: 999_999, grid: [[512]], chain: 3 });
    room.receive({ type: 'attack', stones: 4 });
    vi.advanceTimersByTime(21_000);
    const end = msgs.find((m) => m.type === 'game_end')!;
    expect(end).toMatchObject({ winner: 'me', reason: 'time_up' });
    expect((end.results as Record<string, unknown>[])[0]).toMatchObject({ score: 999_999, maxTile: 512, bestChain: 3, sent: 4 });
    const n = msgs.length;
    vi.advanceTimersByTime(5000);
    expect(msgs).toHaveLength(n);

    room.countdown();
    vi.advanceTimersByTime(3100);
    expect(types().filter((t) => t === 'game_start')).toHaveLength(2);
    room.close();
  });
});

describe('ランク', () => {
  it('境目と、次のランクまでの点数', () => {
    expect(rankOf('2048-tetris', 0)).toEqual({ rank: 'D', next: { rank: 'C', points: 4000 } });
    expect(rankOf('typing-tetris', 25_000).rank).toBe('A');
    expect(rankOf('typing-tetris', 99_999)).toEqual({ rank: 'S', next: null });
  });
});
