import { BattleRoom, type BasePlayer, type RoomConfig } from '../framework/BattleRoom';

/**
 * 2048テトリスの対戦部屋。
 * 2人に同じ乱数のタネを配り、制限時間内の点数で競う。連鎖したり大きい数字を作ったりすると、相手に石を降らせる。
 * 盤面は毎回まるごと相手へ中継し、相手の画面をリアルタイムに見られるようにする。
 */

const COLS = 5;
const ROWS = 7;
/** 盤面に置ける数字の上限（2^24）。これを超える値は壊れたデータとして捨てる */
const MAX_TILE = 2 ** 24;
/** 中継の間隔の下限（ミリ秒）。速すぎる送信は間引く */
const MIN_RELAY_GAP_MS = 40;
/** 石の連打を防ぐ間隔と、1回に送れる上限 */
const MIN_ATTACK_GAP_MS = 200;
const MAX_ATTACK_STONES = 5;

interface MergeDropPlayer extends BasePlayer {
  maxTile: number;
  bestChain: number;
  sent: number;
  lastRelay: number;
  lastAttack: number;
}

function isPowerOfTwoOrZero(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAX_TILE && (v === 0 || (v & (v - 1)) === 0);
}

function cleanGrid(v: unknown): number[][] | null {
  if (!Array.isArray(v) || v.length !== ROWS) return null;
  const out: number[][] = [];
  for (const row of v) {
    if (!Array.isArray(row) || row.length !== COLS || !row.every(isPowerOfTwoOrZero)) return null;
    out.push(row as number[]);
  }
  return out;
}

function cleanFalling(v: unknown): { col: number; y: number; value: number } | null {
  if (!v || typeof v !== 'object') return null;
  const f = v as Record<string, unknown>;
  const col = f.col;
  const y = f.y;
  if (typeof col !== 'number' || !Number.isInteger(col) || col < 0 || col >= COLS) return null;
  if (typeof y !== 'number' || !Number.isFinite(y) || y < -1 || y > ROWS) return null;
  if (!isPowerOfTwoOrZero(f.value) || f.value === 0) return null;
  return { col, y: Math.round(y * 100) / 100, value: f.value };
}

function cleanCount(v: unknown, max: number): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : null;
}

export class MergeDropRoom extends BattleRoom<MergeDropPlayer> {
  protected readonly config: RoomConfig = { maxPlayers: 2, countdownSeconds: 3, timeLimit: 120 };

  protected createPlayer(id: string, nickname: string): MergeDropPlayer {
    return { id, nickname, isReady: false, isFinished: false, score: 0, maxTile: 0, bestChain: 0, sent: 0, lastRelay: 0, lastAttack: 0 };
  }

  protected resetPlayer(p: MergeDropPlayer): void {
    p.maxTile = 0;
    p.bestChain = 0;
    p.sent = 0;
    p.lastRelay = 0;
    p.lastAttack = 0;
  }

  protected startPayload() {
    return { cols: COLS, rows: ROWS };
  }

  protected resultOf(p: MergeDropPlayer) {
    return { id: p.id, nickname: p.nickname, score: p.score, maxTile: p.maxTile, bestChain: p.bestChain, sent: p.sent };
  }

  /** 点数が同じなら、大きい数字を作った方を上にする */
  protected compare(a: MergeDropPlayer, b: MergeDropPlayer): number {
    return b.score - a.score || b.maxTile - a.maxTile;
  }

  protected onGameMessage(p: MergeDropPlayer, msg: Record<string, unknown>): void {
    if (msg.type === 'state') {
      const grid = cleanGrid(msg.grid);
      const score = cleanCount(msg.score, 1_000_000_000);
      if (!grid || score === null) return;
      // 点数は下がらない
      p.score = Math.max(p.score, score);
      p.maxTile = Math.max(p.maxTile, ...grid.flat());
      const chain = cleanCount(msg.chain, 100);
      if (chain !== null) p.bestChain = Math.max(p.bestChain, chain);

      const now = Date.now();
      // 合体が起きた知らせ（chain > 0）は間引かない。落下中の動きだけ間引く
      if (now - p.lastRelay < MIN_RELAY_GAP_MS && !chain) return;
      p.lastRelay = now;
      this.relayToOthers(p.id, {
        type: 'opponent_state',
        grid,
        falling: cleanFalling(msg.falling),
        next: isPowerOfTwoOrZero(msg.next) ? msg.next : 0,
        score: p.score,
        chain: chain ?? 0,
      });
      return;
    }

    if (msg.type === 'attack') {
      const stones = cleanCount(msg.stones, MAX_ATTACK_STONES);
      const now = Date.now();
      if (!stones || now - p.lastAttack < MIN_ATTACK_GAP_MS) return;
      p.lastAttack = now;
      p.sent += stones;
      // 石が落ちる列はサーバーが決める（送る側が都合のよい列を選べないように）
      this.relayToOthers(p.id, { type: 'garbage', cols: Array.from({ length: stones }, () => Math.floor(Math.random() * COLS)) });
      return;
    }

    if (msg.type === 'topped_out') {
      const score = cleanCount(msg.score, 1_000_000_000);
      if (score !== null) p.score = Math.max(p.score, score);
      this.finishPlayer(p);
    }
  }
}
