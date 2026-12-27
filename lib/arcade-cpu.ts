import { COLS, STONE, WILD, landingRow, maxValue, place, type Grid } from '@/lib/merge-drop-engine';
import { MergeRun, attackStones } from '@/lib/merge-drop-run';
import { createSeededRandom } from '@/lib/seededRandom';
import { FIELD_COL, FIELD_ROW, clearFullLines, collides, getPieceMatrix, type Matrix } from '@/lib/tetris-engine';
import { TypingRun, renderField } from '@/lib/typing-tetris-run';
import { attackLines } from '@/lib/typing-tetris-attack';

/**
 * 対戦の CPU。人と同じルール（TypingRun / MergeRun）を、決まった速さで操作する。
 * 通信はせず、相手の画面に出す値を emit で渡す。形はサーバーから届くメッセージと同じ。
 */

export type CpuLevel = 'easy' | 'normal' | 'hard';

export type ArcadeMsg = { type: string } & Record<string, unknown>;

export interface ArcadeCpu {
  tick(dt: number): void;
  /** 遊んでいる人からの攻撃（attack）を受ける */
  receive(msg: ArcadeMsg): void;
  /** 結果に出す値 */
  result(): { score: number } & Record<string, unknown>;
}

export interface CpuOptions {
  seed: number;
  level: CpuLevel;
  emit: (msg: ArcadeMsg) => void;
}

export type CreateCpu = (o: CpuOptions) => ArcadeCpu;

/** 考える時間・打つ速さ・うっかり間違える割合 */
const TYPING_SPEC: Record<CpuLevel, { think: number; keysPerSec: number; slip: number }> = {
  easy: { think: 1.6, keysPerSec: 2.2, slip: 0.4 },
  normal: { think: 0.9, keysPerSec: 4, slip: 0.15 },
  hard: { think: 0.45, keysPerSec: 7, slip: 0.03 },
};
const MERGE_SPEC: Record<CpuLevel, { think: number; slip: number }> = {
  easy: { think: 2, slip: 0.45 },
  normal: { think: 1.25, slip: 0.15 },
  hard: { think: 0.75, slip: 0.03 },
};
const EMIT_SEC = 0.1;

const randomInt = (n: number) => Math.floor(Math.random() * n);

/** 置いた後の盤面の悪さ（低いほどよい）。穴・高さ・でこぼこで決める */
function fieldCost(field: number[][], rows: number): number {
  let holes = 0;
  let sum = 0;
  let bumps = 0;
  let prev = -1;
  for (let c = 0; c < FIELD_COL; c++) {
    const top = field.findIndex((r) => r[c] !== 0);
    const h = top < 0 ? 0 : FIELD_ROW - top;
    if (top >= 0) for (let r = top; r < FIELD_ROW; r++) if (field[r][c] === 0) holes++;
    if (prev >= 0) bumps += Math.abs(h - prev);
    prev = h;
    sum += h;
  }
  return sum * 0.51 + holes * 3.6 + bumps * 0.18 - rows * rows * 1.5;
}

/** 今の高さから届く置き方のうち、一番よいもの */
export function bestPlacement(field: number[][], type: number, y: number): { x: number; rotation: number; matrix: Matrix } | null {
  let best: { x: number; rotation: number; matrix: Matrix; cost: number } | null = null;
  for (let rotation = 0; rotation < 4; rotation++) {
    const matrix = getPieceMatrix(type, rotation);
    for (let x = -2; x < FIELD_COL; x++) {
      if (collides(field, matrix, x, y)) continue;
      let gy = y;
      while (!collides(field, matrix, x, gy + 1)) gy++;
      const f = field.map((r) => [...r]);
      matrix.forEach((row, my) => row.forEach((v, mx) => { if (v && f[gy + my]) f[gy + my][x + mx] = type; }));
      const { field: after, cleared } = clearFullLines(f);
      const cost = fieldCost(after, cleared.length);
      if (!best || cost < best.cost) best = { x, rotation, matrix, cost };
    }
  }
  return best;
}

export const createTypingCpu: CreateCpu = ({ seed, level, emit }) => {
  const spec = TYPING_SPEC[level];
  const rng = createSeededRandom(seed);
  let sent = 0;
  let elapsed = 0;
  let placed = false;
  let sinceEmit = 0;
  const run = new TypingRun({
    lang: 'ja',
    random: () => rng.next(),
    revive: true,
    onLock: ({ rows, bonus, blast }) => {
      elapsed = 0;
      placed = false;
      const lines = attackLines(rows, bonus, blast);
      if (!lines) return;
      sent += lines;
      emit({ type: 'garbage', lines, hole: randomInt(FIELD_COL) });
    },
  });
  return {
    tick(dt) {
      run.tick(dt);
      const { st } = run;
      if (st.piece) {
        elapsed += dt;
        if (!placed && elapsed >= spec.think * 0.6) {
          placed = true;
          const p = st.piece;
          const to = Math.random() < spec.slip ? null : bestPlacement(st.field, p.type, p.y);
          if (to) Object.assign(p, to);
          else for (let i = randomInt(4); i > 0; i--) run.move(Math.random() < 0.5 ? -1 : 1);
        }
        const keys = Math.floor((elapsed - spec.think) * spec.keysPerSec);
        if (keys > st.input.length) run.type(st.word.answer.slice(0, keys));
      } else {
        elapsed = 0;
        placed = false;
      }
      sinceEmit += dt;
      if (sinceEmit < EMIT_SEC) return;
      sinceEmit = 0;
      emit({
        type: 'opponent_state',
        field: renderField(st),
        word: st.word.text,
        typed: Math.floor((st.input.length / Math.max(1, st.word.answer.length)) * st.word.text.length),
        score: st.score,
        lines: st.lines,
        words: st.typedWords,
      });
    },
    receive(msg) {
      if (msg.type === 'attack') run.addGarbage(msg.lines as number, randomInt(FIELD_COL));
    },
    result: () => ({ score: run.st.score, lines: run.st.lines, words: run.st.typedWords, sent }),
  };
};

/** その列に落としたときのよさ（高いほどよい） */
function mergeGain(grid: Grid, col: number, value: number): number {
  const row = landingRow(grid, col);
  if (row < 0) return -Infinity;
  const r = place(grid, col, value)!;
  const count = r.grid.flat().filter((v) => v > 0).length;
  const heights = Array.from({ length: COLS }, (_, c) => r.grid.filter((line) => line[c] !== 0).length);
  // 大きい数字の上に、もっと大きい数字を乗せるのは損
  const below = r.events.length === 0 ? (grid[row + 1]?.[col] ?? 0) : 0;
  const buried = below > STONE && value !== WILD && value > below ? 3 : 0;
  return r.events.length * 6 + Math.log2(1 + r.gained) - count * 1.2 - Math.max(...heights) ** 2 * 0.25 - buried;
}

export function bestColumn(grid: Grid, value: number): number {
  let best = 0;
  let gain = -Infinity;
  for (let c = 0; c < COLS; c++) {
    const g = mergeGain(grid, c, value);
    if (g > gain) [best, gain] = [c, g];
  }
  return best;
}

export const createMergeCpu: CreateCpu = ({ seed, level, emit }) => {
  const spec = MERGE_SPEC[level];
  const rng = createSeededRandom(seed);
  let sent = 0;
  let elapsed = 0;
  let sinceEmit = 0;
  const run = new MergeRun({
    random: () => rng.next(),
    revive: true,
    onLand: ({ chain, best }) => {
      elapsed = 0;
      state(chain);
      const stones = attackStones(chain, best);
      if (!stones) return;
      sent += stones;
      emit({ type: 'garbage', cols: Array.from({ length: stones }, () => randomInt(COLS)) });
    },
  });
  function state(chain: number) {
    sinceEmit = 0;
    const { grid, falling, next, score } = run.st;
    emit({ type: 'opponent_state', grid, falling, next, score, chain });
  }
  return {
    tick(dt) {
      run.tick(dt);
      const f = run.st.falling;
      if (f) {
        elapsed += dt;
        if (elapsed >= spec.think) run.hardDrop(Math.random() < spec.slip ? randomInt(COLS) : bestColumn(run.st.grid, f.value));
      } else elapsed = 0;
      sinceEmit += dt;
      if (sinceEmit >= EMIT_SEC) state(0);
    },
    receive(msg) {
      if (msg.type === 'attack') run.addStones(Array.from({ length: msg.stones as number }, () => randomInt(COLS)));
    },
    result: () => ({ score: run.st.score, maxTile: Math.max(run.st.maxTile, maxValue(run.st.grid)), bestChain: run.st.chainBest, sent }),
  };
};
