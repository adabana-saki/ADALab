import { FIELD_COL } from '@/lib/tetris-engine';

/**
 * テトリス対戦の決まり。遊ぶ人の画面と CPU（lib/tetris-cpu.ts）で共通。
 * 攻撃の段数はサーバー（workers/tetris-battle/src/types.ts の ATTACK_TABLE）と同じにする。
 */

export type AttackType =
  | 'single'
  | 'double'
  | 'triple'
  | 'tetris'
  | 'tspinSingle'
  | 'tspinDouble'
  | 'tspinTriple'
  | 'perfectClear';

const ATTACK_TABLE: Record<AttackType, number> = {
  single: 0,
  double: 1,
  triple: 2,
  tetris: 4,
  tspinSingle: 2,
  tspinDouble: 4,
  tspinTriple: 6,
  perfectClear: 10,
};

/** 相手へ送る段数。連続で消すほど、4ラインや T スピンを続けるほど増える */
export function attackLines(type: AttackType, combo: number, b2b: boolean): number {
  return ATTACK_TABLE[type] + (combo > 1 ? combo - 1 : 0) + (b2b ? 1 : 0);
}

/** シードが同じなら同じ順番になる乱数 */
export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

/** 7種類を1つずつ混ぜた袋（7-bag） */
export function generateBag(random: () => number): number[] {
  const bag = [1, 2, 3, 4, 5, 6, 7];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

/** おじゃまを下から積む。穴の位置は70%で前の段と同じ */
export function pushGarbage(field: number[][], lines: number, random: () => number): void {
  let hole = Math.floor(random() * FIELD_COL);
  for (let i = 0; i < lines; i++) {
    field.shift();
    const row = Array(FIELD_COL).fill(8);
    row[hole] = 0;
    field.push(row);
    if (random() > 0.7) hole = Math.floor(random() * FIELD_COL);
  }
}
