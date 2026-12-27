import { FIELD_COL, FIELD_ROW, SPAWN_X, collides, clearFullLines, getPieceMatrix, tryRotatePiece, type Matrix } from '@/lib/tetris-engine';
import { getFirstRomajiPattern, katakanaToHiragana, matchPartialRomaji } from '@/lib/romaji-converter';
import { EN_WORDS, JA_WORDS, WordDeck, tierForLevel } from '@/lib/typing-tetris-words';

/**
 * タイピングテトリス1回ぶんの進行。画面を持たないので、遊ぶ人・CPU・テストが同じルールで動く。
 *
 * ルール
 * - 単語を打ち切ると、ピースが一気に落ちて確定する。打ち切る前に床に着くと、続けて打った数（combo）が 0 に戻る
 * - BLAST_EVERY 語続けて打ち切るたびに、一番下の段が吹き飛ぶ
 * - revive のときは、積み上がっても終わらない。少し止まって、盤面が空になって再開する
 */

export type Lang = 'ja' | 'en';

export interface Word {
  text: string; // 表示する文字（日本語はひらがな）
  answer: string; // 英語はそのまま、日本語は表示用のローマ字の一例
}

export interface Piece {
  type: number;
  rotation: number;
  x: number;
  y: number;
  matrix: Matrix;
}

/** おじゃまライン（対戦で相手から送られてくる段）の色番号 */
export const GARBAGE = 8;
/** 何語続けて打ち切ると、一番下の段が吹き飛ぶか */
export const BLAST_EVERY = 3;
/** 積み上がったときに止まる秒数 */
export const REVIVE_SEC = 2.5;

export interface TypingTetrisState {
  field: number[][];
  piece: Piece | null;
  bag: number[];
  next: number;
  word: Word;
  input: string;
  score: number;
  lines: number;
  level: number;
  typedWords: number;
  /** 打ち切れなかった数 */
  misses: number;
  /** 続けて打ち切った数 */
  combo: number;
  bestCombo: number;
  blasts: number;
  knockouts: number;
  /** 立て直し中の残り秒数（0 なら動いている） */
  frozen: number;
  over: boolean;
}

export interface LockResult {
  rows: number;
  /** 単語を打ち切って落とした */
  bonus: boolean;
  /** 一番下の段が吹き飛んだ */
  blast: boolean;
  gained: number;
}

export interface TypingRunOptions {
  lang: Lang;
  random: () => number;
  revive: boolean;
  onLock?: (r: LockResult) => void;
  onKnockout?: () => void;
  onOver?: () => void;
}

export function emptyField(): number[][] {
  return Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));
}

export function initialState(): TypingTetrisState {
  return {
    field: emptyField(), piece: null, bag: [], next: 0, word: { text: '', answer: '' }, input: '', score: 0, lines: 0, level: 1,
    typedWords: 0, misses: 0, combo: 0, bestCombo: 0, blasts: 0, knockouts: 0, frozen: 0, over: false,
  };
}

/** 続けて打つほど、単語の点が増える（最大5倍） */
export function comboMultiplier(combo: number): number {
  return Math.min(5, 1 + Math.floor(combo / BLAST_EVERY));
}

export function dropInterval(level: number): number {
  return Math.max(180, 900 - (level - 1) * 80);
}

/** 打った数と消した段数の、進んでいる方でレベルが上がる */
export function levelFor(words: number, lines: number): number {
  return 1 + Math.floor(Math.max(words, lines) / 8);
}

const KANA = /[\u3041-\u3096\u30a1-\u30f6]/;

/** かな入力（スマホのフリックなど）か */
export function hasKana(input: string): boolean {
  return KANA.test(input);
}

/** 単語のうち、何文字目まで打てているか。かな入力は、入力の終わりが単語の頭と重なっている長さ */
export function typedLength(lang: Lang, word: string, input: string): number {
  if (lang === 'en') return input.length;
  if (!hasKana(input)) return matchPartialRomaji(word, input).confirmedChars;
  let n = Math.min(word.length, input.length);
  while (n > 0 && !input.endsWith(word.slice(0, n))) n--;
  return n;
}

/** 確定済みの盤面へ、落下中のピースと着地位置（負の値）を重ねる */
export function renderField(st: TypingTetrisState): number[][] {
  const view = st.field.map((r) => [...r]);
  const p = st.piece;
  if (p) {
    let gy = p.y;
    while (!collides(st.field, p.matrix, p.x, gy + 1)) gy += 1;
    const draw = (y: number, value: number, over: boolean) =>
      p.matrix.forEach((row, my) =>
        row.forEach((v, mx) => {
          if (v && view[y + my] && (over || !view[y + my][p.x + mx])) view[y + my][p.x + mx] = value;
        }),
      );
    draw(gy, -p.type, false);
    draw(p.y, p.type, true);
  }
  return view;
}

export class TypingRun {
  readonly st: TypingTetrisState = initialState();
  private readonly deck: WordDeck;
  private wait = 0;

  constructor(private readonly o: TypingRunOptions) {
    this.deck = new WordDeck(o.lang === 'en' ? EN_WORDS : JA_WORDS, o.random);
    this.spawn();
  }

  private get active(): boolean {
    return !this.st.over && this.st.frozen <= 0 && this.st.piece !== null;
  }

  /** 時間を進める。画面が変わったら true */
  tick(dt: number): boolean {
    const st = this.st;
    if (st.over) return false;
    if (st.frozen > 0) {
      st.frozen = Math.max(0, st.frozen - dt);
      if (st.frozen === 0) {
        st.field = emptyField();
        this.spawn();
      }
      return true;
    }
    this.wait += dt * 1000;
    let changed = false;
    while (this.active && this.wait >= dropInterval(st.level)) {
      this.wait -= dropInterval(st.level);
      const p = st.piece!;
      if (collides(st.field, p.matrix, p.x, p.y + 1)) this.lock(false);
      else p.y += 1;
      changed = true;
    }
    return changed;
  }

  move(dx: number): void {
    const p = this.st.piece;
    if (p && this.active && !collides(this.st.field, p.matrix, p.x + dx, p.y)) p.x += dx;
  }

  rotate(): void {
    const p = this.st.piece;
    if (!p || !this.active) return;
    const r = tryRotatePiece(this.st.field, p.type, p.rotation, p.x, p.y, 1);
    if (r) Object.assign(p, { matrix: r.matrix, rotation: r.rotation, x: r.x, y: r.y });
  }

  /** 入力欄の中身を受け取る。正しく打てている間だけ進み、打ち切ると落ちる */
  type(raw: string): void {
    const st = this.st;
    if (!this.active) return;
    // かな入力は「か」→「が」のように打ち途中で違う字になるので、弾かずに受け取り、終わりが単語と同じになったら正解にする。
    // 打ち間違えても、消さずに打ち直せる
    if (this.o.lang === 'ja' && hasKana(raw)) {
      st.input = katakanaToHiragana(raw.trim());
      if (st.input.endsWith(st.word.text)) this.drop();
      return;
    }
    const next = raw.toLowerCase().replace(/[^a-z\-']/g, '');
    if (this.o.lang === 'en') {
      if (!st.word.text.startsWith(next)) return;
      st.input = next;
      if (next === st.word.text) this.drop();
    } else {
      const m = matchPartialRomaji(st.word.text, next);
      if (!m.isValid) return;
      st.input = next;
      if (m.isComplete) this.drop();
    }
  }

  /** 相手から送られてきたおじゃまラインを下に足す（hole の列だけ空ける） */
  addGarbage(count: number, hole: number): void {
    const st = this.st;
    if (!this.active || count <= 0) return;
    const n = Math.min(count, FIELD_ROW);
    if (st.field.slice(0, n).some((r) => r.some((v) => v !== 0))) {
      this.topOut();
      return;
    }
    st.field = [
      ...st.field.slice(n),
      ...Array.from({ length: n }, () => Array.from({ length: FIELD_COL }, (_, c) => (c === hole ? 0 : GARBAGE))),
    ];
    // 落下中のピースが重なるなら上へ逃がす。逃がせなければ積み上がり
    const p = st.piece!;
    let lift = 0;
    while (collides(st.field, p.matrix, p.x, p.y - lift) && lift <= n) lift++;
    if (collides(st.field, p.matrix, p.x, p.y - lift)) this.topOut();
    else p.y -= lift;
  }

  private drop(): void {
    const p = this.st.piece!;
    while (!collides(this.st.field, p.matrix, p.x, p.y + 1)) p.y += 1;
    this.lock(true);
  }

  private lock(bonus: boolean): void {
    const st = this.st;
    const p = st.piece!;
    const field = st.field.map((r) => [...r]);
    p.matrix.forEach((row, my) =>
      row.forEach((v, mx) => {
        if (v && field[p.y + my]) field[p.y + my][p.x + mx] = p.type;
      }),
    );
    const { field: cleared, cleared: rows } = clearFullLines(field);
    st.field = cleared;
    let gained = [0, 100, 300, 500, 800][rows.length] * st.level;
    st.lines += rows.length;
    let blast = false;
    if (bonus) {
      st.typedWords += 1;
      st.combo += 1;
      st.bestCombo = Math.max(st.bestCombo, st.combo);
      gained += 10 * st.word.answer.length * comboMultiplier(st.combo);
      if (st.combo % BLAST_EVERY === 0) {
        blast = true;
        st.blasts += 1;
        gained += 100 * st.level;
        st.field = [Array(FIELD_COL).fill(0), ...st.field.slice(0, -1)];
      }
    } else {
      st.misses += 1;
      st.combo = 0;
    }
    st.score += gained;
    st.level = levelFor(st.typedWords, st.lines);
    this.wait = 0;
    this.o.onLock?.({ rows: rows.length, bonus, blast, gained });
    this.spawn();
  }

  private takeFromBag(): number {
    const st = this.st;
    if (st.bag.length === 0) {
      st.bag = [1, 2, 3, 4, 5, 6, 7];
      for (let i = st.bag.length - 1; i > 0; i--) {
        const j = Math.floor(this.o.random() * (i + 1));
        [st.bag[i], st.bag[j]] = [st.bag[j], st.bag[i]];
      }
    }
    return st.bag.shift()!;
  }

  private spawn(): void {
    const st = this.st;
    const type = st.next || this.takeFromBag();
    st.next = this.takeFromBag();
    const text = this.deck.next(tierForLevel(st.level));
    st.word = { text, answer: this.o.lang === 'en' ? text : getFirstRomajiPattern(text) };
    st.input = '';
    const matrix = getPieceMatrix(type, 0);
    if (collides(st.field, matrix, SPAWN_X, 0)) {
      this.topOut();
      return;
    }
    st.piece = { type, rotation: 0, x: SPAWN_X, y: 0, matrix };
  }

  private topOut(): void {
    const st = this.st;
    st.piece = null;
    st.input = '';
    st.combo = 0;
    st.knockouts += 1;
    if (this.o.revive) {
      st.frozen = REVIVE_SEC;
      this.o.onKnockout?.();
    } else {
      st.over = true;
      this.o.onOver?.();
    }
  }
}
