import { BattleRoom, type BasePlayer, type RoomConfig } from '../framework/BattleRoom';

/**
 * タイピングテトリスの対戦部屋。
 * 2人に同じ乱数のタネ（ピースの順番と単語）を配り、3分間の点数で競う。
 * 2ライン以上消すと相手におじゃまラインを送る。盤面と入力中の単語は相手へリアルタイムに中継する。
 */

const COLS = 10;
const ROWS = 20;
/** 盤面の値: 0 空き、1〜7 ピース、8 おじゃま、-1〜-7 ゴースト（着地位置） */
const MIN_CELL = -7;
const MAX_CELL = 8;
const MIN_RELAY_GAP_MS = 60;
/** おじゃまの連打を防ぐ間隔と、1回に送れる上限 */
const MIN_ATTACK_GAP_MS = 250;
const MAX_ATTACK_LINES = 6;

interface TypingTetrisPlayer extends BasePlayer {
  lines: number;
  words: number;
  sent: number;
  lastRelay: number;
  lastAttack: number;
}

function cleanField(v: unknown): number[][] | null {
  if (!Array.isArray(v) || v.length !== ROWS) return null;
  for (const row of v) {
    if (!Array.isArray(row) || row.length !== COLS) return null;
    for (const c of row) if (typeof c !== 'number' || !Number.isInteger(c) || c < MIN_CELL || c > MAX_CELL) return null;
  }
  return v as number[][];
}

function cleanInt(v: unknown, max: number): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : null;
}

function cleanWord(v: unknown): string {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, 24) : '';
}

export class TypingTetrisRoom extends BattleRoom<TypingTetrisPlayer> {
  protected readonly config: RoomConfig = { maxPlayers: 2, countdownSeconds: 3, timeLimit: 180 };

  protected createPlayer(id: string, nickname: string): TypingTetrisPlayer {
    return { id, nickname, isReady: false, isFinished: false, score: 0, lines: 0, words: 0, sent: 0, lastRelay: 0, lastAttack: 0 };
  }

  protected resetPlayer(p: TypingTetrisPlayer): void {
    p.lines = 0;
    p.words = 0;
    p.sent = 0;
    p.lastRelay = 0;
    p.lastAttack = 0;
  }

  /** 対戦は日本語（ローマ字）で行う。2人が同じ単語を打つため */
  protected startPayload() {
    return { lang: 'ja', cols: COLS, rows: ROWS };
  }

  protected resultOf(p: TypingTetrisPlayer) {
    return { id: p.id, nickname: p.nickname, score: p.score, lines: p.lines, words: p.words, sent: p.sent };
  }

  /** 点数が同じなら、消したラインの多い方を上にする */
  protected compare(a: TypingTetrisPlayer, b: TypingTetrisPlayer): number {
    return b.score - a.score || b.lines - a.lines;
  }

  protected onGameMessage(p: TypingTetrisPlayer, msg: Record<string, unknown>): void {
    switch (msg.type) {
      case 'state': {
        const field = cleanField(msg.field);
        const score = cleanInt(msg.score, 100_000_000);
        if (!field || score === null) return;
        p.score = Math.max(p.score, score);
        p.lines = Math.max(p.lines, cleanInt(msg.lines, 100_000) ?? 0);
        p.words = Math.max(p.words, cleanInt(msg.words, 100_000) ?? 0);
        const now = Date.now();
        if (now - p.lastRelay < MIN_RELAY_GAP_MS && !msg.locked) return;
        p.lastRelay = now;
        this.relayToOthers(p.id, {
          type: 'opponent_state',
          field,
          word: cleanWord(msg.word),
          typed: cleanInt(msg.typed, 24) ?? 0,
          score: p.score,
          lines: p.lines,
          words: p.words,
        });
        return;
      }
      case 'attack': {
        const lines = cleanInt(msg.lines, MAX_ATTACK_LINES);
        const now = Date.now();
        if (!lines || now - p.lastAttack < MIN_ATTACK_GAP_MS) return;
        p.lastAttack = now;
        p.sent += lines;
        // 穴の位置はサーバーが決める（送る側が都合のよい穴を選べないように）
        this.relayToOthers(p.id, { type: 'garbage', lines, hole: Math.floor(Math.random() * COLS) });
        return;
      }
      case 'topped_out': {
        const score = cleanInt(msg.score, 100_000_000);
        if (score !== null) p.score = Math.max(p.score, score);
        this.finishPlayer(p);
        return;
      }
    }
  }
}
