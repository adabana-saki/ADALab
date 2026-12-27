import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CpuLevel } from '@/lib/arcade-cpu';
import type { CpuSocket, Msg } from '@/lib/cpu/cpu-socket';
import { Game2048Cpu, slide } from '@/lib/cpu/game-2048';
import { MinesweeperCpu, type MinesweeperSettings } from '@/lib/cpu/minesweeper';
import { OthelloCpu } from '@/lib/cpu/othello';
import { SnakeCpu, snakeDir, type Snake } from '@/lib/cpu/snake';
import { TypingCpu } from '@/lib/cpu/typing';
import { getAIMove, type Board } from '@/lib/othello-ai';
import { seededRandom } from '@/lib/tetris-battle-rules';

const LEVELS: CpuLevel[] = ['easy', 'normal', 'hard'];
const MINE: MinesweeperSettings = { difficulty: 'beginner', width: 9, height: 9, mines: 10 };
const make = {
  '2048': (l: CpuLevel, r?: () => number) => new Game2048Cpu('わたし', l, { timeLimit: 180, targetTile: 2048 }, r),
  snake: (l: CpuLevel, r?: () => number) => new SnakeCpu('わたし', l, { gridSize: 30, timeLimit: 180 }, r),
  typing: (l: CpuLevel, r?: () => number) => new TypingCpu('わたし', l, { wordCount: 20, language: 'ja', difficulty: 'medium' }, r),
  minesweeper: (l: CpuLevel, r?: () => number) => new MinesweeperCpu('わたし', l, MINE, r),
  othello: (l: CpuLevel, r?: () => number) => new OthelloCpu('わたし', l, r),
};
type Game = keyof typeof make;

function open(room: CpuSocket) {
  const log: Msg[] = [];
  room.onmessage = (e) => log.push(JSON.parse(e.data));
  room.open();
  return {
    log,
    last: (type: string) => log.findLast((m) => m.type === type) as Msg & Record<string, never>,
    send: async (m: Msg) => {
      room.send(JSON.stringify(m));
      await Promise.resolve();
    },
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe.each(Object.keys(make) as Game[])('%s の CPU 対戦', (game) => {
  it('入室 → カウントダウン → 開始。再戦でき、出たあとは何も届かない', async () => {
    const room = make[game]('normal');
    const { log, send } = open(room);
    vi.advanceTimersByTime(3000);
    expect(log.slice(0, 5).map((m) => m.type)).toEqual(['room_joined', 'countdown', 'countdown', 'countdown', 'game_start']);
    expect((log[0].players as { nickname: string }[]).map((p) => p.nickname)).toEqual(['わたし', 'CPU（ふつう）']);
    await send({ type: 'unready' });
    expect(log.at(-1)).toEqual({ type: 'countdown', seconds: 3 });
    vi.advanceTimersByTime(3000);
    expect(log.filter((m) => m.type === 'game_start')).toHaveLength(2);
    await send({ type: 'leave' });
    const n = log.length;
    vi.advanceTimersByTime(60_000);
    expect(log).toHaveLength(n);
    expect(room.readyState).toBe(3);
  });
});

describe('リバーシ', () => {
  it('最後まで打てて、枚数の多い方の勝ちになる', async () => {
    for (const level of LEVELS.slice(0, 2)) {
      const { log, last, send } = open(make.othello(level, seededRandom(3)));
      vi.advanceTimersByTime(3000);
      for (let i = 0; i < 200 && !last('game_end'); i++) {
        const m = last('move_made') as unknown as { board: Board; currentPlayer: number };
        if (m.currentPlayer === 1) {
          const [row, col] = getAIMove(m.board, 1, 'normal')!;
          await send({ type: 'move', row, col });
        } else vi.advanceTimersByTime(1500);
      }
      const end = last('game_end') as unknown as { blackCount: number; whiteCount: number; winner: string | null };
      expect(end.winner).toBe(end.blackCount > end.whiteCount ? 'me' : end.blackCount < end.whiteCount ? 'cpu' : null);
      expect(log.at(-1)?.type).toBe('game_end');
    }
  });

  it('相手の番に打っても、置けない所に打っても、盤面は変わらない', async () => {
    const { log, send } = open(make.othello('easy'));
    vi.advanceTimersByTime(3000);
    const n = log.length;
    await send({ type: 'move', row: 0, col: 0 });
    expect(log).toHaveLength(n);
    await send({ type: 'move', row: 2, col: 3 });
    expect(log).toHaveLength(n + 1);
    await send({ type: 'move', row: 2, col: 2 });
    expect(log).toHaveLength(n + 1);
  });
});

describe('2048', () => {
  it('動かし方は 2048 のルールどおり', () => {
    const g = [[2, 2, 2, 2], [4, 0, 4, 8], [0, 0, 0, 0], [2, 4, 8, 16]];
    expect(slide(g, 'left').grid.slice(0, 2)).toEqual([[4, 4, 0, 0], [8, 8, 0, 0]]);
    expect(slide(g, 'right').grid.slice(0, 2)).toEqual([[0, 0, 4, 4], [0, 0, 8, 8]]);
    expect(slide(g, 'left').gained).toBe(16);
    expect(slide([[2, 0, 0, 0], [2, 0, 0, 0], [4, 0, 0, 0], [0, 0, 0, 0]], 'down').grid.map((r) => r[0])).toEqual([0, 0, 4, 4]);
    expect(slide([[2, 4, 8, 16], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'up').moved).toBe(false);
  });

  it('強いほど点が高く、3分で点数の勝負になる', () => {
    const avg = LEVELS.map((level) => {
      let sum = 0;
      for (let s = 1; s <= 4; s++) {
        const { last } = open(make['2048'](level, seededRandom(s * 31)));
        vi.advanceTimersByTime(3000 + 181_000);
        expect(last('game_end').winner).toBe('cpu');
        sum += (last('game_end').results as { score: number }[])[1].score;
      }
      return Math.round(sum / 4);
    });
    if (process.env.SHOW) console.log('2048 の点', avg);
    expect(avg[0]).toBeLessThan(avg[1]);
    expect(avg[1]).toBeLessThan(avg[2]);
  });

  it('先に目標の数字を作れば勝ち。動けなくなったら5秒後に点数で決まる', async () => {
    const a = open(make['2048']('easy'));
    vi.advanceTimersByTime(5000);
    await a.send({ type: 'reached_target', score: 20000, maxTile: 2048, moves: 900 });
    expect(a.last('game_end')).toMatchObject({ winner: 'me', reason: 'reached_target' });
    const b = open(make['2048']('easy'));
    vi.advanceTimersByTime(5000);
    await b.send({ type: 'game_over', score: 90000, maxTile: 1024, moves: 900 });
    expect(b.last('game_end')).toBeUndefined();
    vi.advanceTimersByTime(5000);
    expect(b.last('game_end')).toMatchObject({ winner: 'me', reason: 'higher_score' });
  });
});

describe('2048 の同点', () => {
  it('点数も最大タイルも同じなら引き分け', async () => {
    const { send, last } = open(make['2048']('normal', seededRandom(3)));
    vi.advanceTimersByTime(3000 + 20_000);
    const { score, maxTile } = last('opponent_update');
    await send({ type: 'game_over', score, maxTile, moves: 9 });
    // 5秒後の判定まで CPU も動くので、直前の点数に合わせ直す
    for (let i = 0; i < 60 && !last('game_end'); i++) {
      const o = last('opponent_update');
      await send({ type: 'move_update', score: o.score, maxTile: o.maxTile, moves: 9 });
      vi.advanceTimersByTime(100);
    }
    expect(last('game_end')).toMatchObject({ winner: '', reason: 'draw' });
  });
});

describe('スネーク', () => {
  const base = { nickname: '', color: '', score: 0, isAlive: true };
  it('壁・自分・相手の体に、自分からは入らない', () => {
    const me: Snake = { ...base, id: 'cpu', direction: 'up', nextDirection: 'up', snake: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }] };
    const other: Snake = { ...base, id: 'me', direction: 'up', nextDirection: 'up', snake: [{ x: 9, y: 9 }] };
    for (const l of LEVELS) expect(snakeDir(me, other, { x: 0, y: 5 }, 10, l)).toBe('right');
  });

  it('何もしなければ壁に当たって負ける', () => {
    const { last } = open(make.snake('hard', seededRandom(5)));
    vi.advanceTimersByTime(3000 + 5000);
    expect(last('player_died')).toMatchObject({ id: 'me', killedBy: 'wall' });
    expect(last('game_end')).toMatchObject({ winner: 'cpu', reason: 'opponent_died' });
  });

  it('間を空けずに2回曲がっても、両方効く', async () => {
    const { send, log } = open(make.snake('hard', seededRandom(5)));
    vi.advanceTimersByTime(3000);
    await send({ type: 'direction_change', direction: 'up' });
    await send({ type: 'direction_change', direction: 'left' });
    vi.advanceTimersByTime(400);
    const heads = log.filter((m) => m.type === 'game_state').map((m) => (m.players as Snake[])[0].snake[0]);
    expect(heads.slice(0, 3)).toEqual([{ x: 5, y: 4 }, { x: 4, y: 4 }, { x: 3, y: 4 }]);
  });

  it('よわいほど、壁や自分の体に自分から当たる', async () => {
    const crashes = [];
    for (const level of LEVELS) {
      let n = 0;
      for (let s = 1; s <= 10; s++) {
        const { send, last, log } = open(make.snake(level, seededRandom(s * 17)));
        vi.advanceTimersByTime(3000);
        // 人は左上で小さく回り続ける
        const turns = ['down', 'left', 'up', 'right'];
        for (let t = 0; t < 1700 && !last('game_end'); t++) {
          if (t % 3 === 0) await send({ type: 'direction_change', direction: turns[(t / 3) % 4] });
          vi.advanceTimersByTime(100);
        }
        if (log.some((m) => m.type === 'player_died' && m.id === 'cpu' && (m.killedBy === 'wall' || m.killedBy === 'self'))) n++;
      }
      crashes.push(n);
    }
    if (process.env.SHOW) console.log('スネークの自滅（10回中）', crashes);
    expect(crashes[0]).toBeGreaterThan(crashes[1]);
    expect(crashes[2]).toBe(0);
  });
});

describe('タイピング', () => {
  it('強いほど速く打ち終える', () => {
    const sec = LEVELS.map((level) => {
      const { last } = open(make.typing(level, seededRandom(7)));
      vi.advanceTimersByTime(3000 + 600_000);
      const m = last('opponent_finished');
      return Math.round((m.finishTime as unknown as number) / 1000);
    });
    if (process.env.SHOW) console.log('タイピングの秒数（20語）', sec);
    expect(sec[0]).toBeGreaterThan(sec[1]);
    expect(sec[1]).toBeGreaterThan(sec[2]);
  });

  it('先に全部打ち終えた人の勝ち。遅く始めて途中で終わった人は、時間が短くても勝てない', async () => {
    const a = open(make.typing('easy', seededRandom(2)));
    vi.advanceTimersByTime(4000);
    for (let i = 0; i < 20; i++) await a.send({ type: 'word_complete', wordIndex: i, correct: true, wpm: 80, accuracy: 100, correctChars: 5 * i, totalChars: 5 * i });
    await a.send({ type: 'game_finished', finalWpm: 80, finalAccuracy: 100, finishTime: 20000 });
    vi.advanceTimersByTime(5000);
    expect(a.last('game_end')).toMatchObject({ winner: 'me' });
    expect((a.last('game_end').results as unknown as { attacksSent: number }[])[0].attacksSent).toBe(4);

    // でたらめに打って単語を飛ばしても、勝てない
    const c = open(make.typing('easy', seededRandom(2)));
    vi.advanceTimersByTime(3000 + 20_000);
    for (let i = 0; i < 20; i++) await c.send({ type: 'word_complete', wordIndex: i, correct: false, wpm: 0, accuracy: 0, correctChars: 0, totalChars: i });
    await c.send({ type: 'game_finished', finalWpm: 0, finalAccuracy: 0, finishTime: 3000 });
    vi.advanceTimersByTime(5000);
    expect(c.last('game_end')).toMatchObject({ winner: 'cpu' });

    const b = open(make.typing('hard', seededRandom(2)));
    vi.advanceTimersByTime(3000 + 300_000);
    await b.send({ type: 'word_complete', wordIndex: 0, correct: true, wpm: 80, accuracy: 100, correctChars: 5, totalChars: 5 });
    await b.send({ type: 'game_finished', finalWpm: 80, finalAccuracy: 100, finishTime: 1000 });
    expect(b.last('game_end')).toMatchObject({ winner: 'cpu' });
  });
});

describe('マインスイーパー', () => {
  it('強いほど速く開け終え、踏んだら相手の勝ち', async () => {
    const sizes: MinesweeperSettings[] = [MINE, { difficulty: 'intermediate', width: 16, height: 16, mines: 40 }];
    for (const size of sizes) {
      const r = LEVELS.map((level) => {
        const times: number[] = [];
        let lost = 0;
        for (let s = 1; s <= 12; s++) {
          const { last } = open(new MinesweeperCpu('わたし', level, size, seededRandom(s * 13)));
          vi.advanceTimersByTime(3000 + 301_000);
          expect(last('game_end')).toBeDefined();
          if (last('opponent_lost')) {
            lost++;
            expect(last('game_end').winner).toBe('me');
          } else if (last('opponent_finished')) times.push(last('opponent_finished').time as unknown as number);
        }
        return { lost, avg: Math.round(times.reduce((a, b) => a + b, 0) / Math.max(1, times.length)) };
      });
      if (process.env.SHOW) console.log(`マインスイーパー ${size.difficulty}（12回）`, r);
      expect(r[2].avg).toBeLessThan(r[1].avg);
      expect(r[2].lost).toBeLessThanOrEqual(r[0].lost);
    }
    const { send, last } = open(make.minesweeper('hard'));
    vi.advanceTimersByTime(3500);
    await send({ type: 'finished', time: 1 });
    expect(last('game_end')).toMatchObject({ winner: 'me' });
  });
});
