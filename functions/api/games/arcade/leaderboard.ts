// 新しいゲームの共通ランキング（D1）。/api/games/arcade/leaderboard?game=2048-tetris
import { getCorsHeaders, getOptionalAuth, errorResponse, successResponse } from '../../../lib/auth';

interface Env {
  DB: D1Database;
  ALLOWED_ORIGIN?: string;
}

/** 受け付けるゲームと、点数の上限（ありえない値を弾くため） */
const GAMES: Record<string, { maxScore: number; detailKeys: string[] }> = {
  '2048-tetris': { maxScore: 50_000_000, detailKeys: ['max', 'chain'] },
  'typing-tetris': { maxScore: 10_000_000, detailKeys: ['lines', 'words', 'lang'] },
  // 2分チャレンジ（エンドレスとは点数の出方が違うので分ける）
  '2048-tetris-2m': { maxScore: 5_000_000, detailKeys: ['max', 'chain'] },
  'typing-tetris-2m': { maxScore: 1_000_000, detailKeys: ['lines', 'words', 'combo', 'lang'] },
};

interface Body {
  game?: unknown;
  nickname?: unknown;
  score?: unknown;
  detail?: unknown;
  device_id?: unknown;
}

function parseGame(v: unknown): string | null {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(GAMES, v) ? v : null;
}

/** detail は決めたキーの、短い数字か文字だけを残す */
function cleanDetail(game: string, v: unknown): string | null {
  if (!v || typeof v !== 'object') return null;
  const out: Record<string, number | string> = {};
  for (const k of GAMES[game].detailKeys) {
    const x = (v as Record<string, unknown>)[k];
    if (typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 100_000_000) out[k] = Math.floor(x);
    else if (typeof x === 'string' && /^[a-z]{1,8}$/.test(x)) out[k] = x;
  }
  return Object.keys(out).length ? JSON.stringify(out) : null;
}

async function top(db: D1Database, game: string, limit: number) {
  const r = await db
    .prepare(
      `SELECT id, nickname, score, detail, date, user_id
       FROM game_arcade_leaderboard
       WHERE game = ?
       ORDER BY score DESC, id ASC
       LIMIT ?`
    )
    .bind(game, limit)
    .all();
  return r.results;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const corsHeaders = getCorsHeaders(env);
  const url = new URL(request.url);
  const game = parseGame(url.searchParams.get('game'));
  if (!game) return errorResponse('Unknown game', 400, corsHeaders);
  const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '10') || 10, 1), 50);
  try {
    return successResponse({ leaderboard: await top(env.DB, game, limit) }, corsHeaders, 'public, max-age=30');
  } catch (error) {
    console.error('Arcade leaderboard GET error:', error);
    return errorResponse('Failed to fetch leaderboard', 500, corsHeaders);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const corsHeaders = getCorsHeaders(env);
  try {
    const body = (await request.json()) as Body;
    const game = parseGame(body.game);
    if (!game) return errorResponse('Unknown game', 400, corsHeaders);

    if (typeof body.nickname !== 'string') return errorResponse('Invalid nickname', 400, corsHeaders);
    const nickname = body.nickname.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20);
    if (!nickname) return errorResponse('Invalid nickname', 400, corsHeaders);

    const score = body.score;
    if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > GAMES[game].maxScore) {
      return errorResponse('Invalid score', 400, corsHeaders);
    }

    const detail = cleanDetail(game, body.detail);
    const deviceId =
      typeof body.device_id === 'string' && /^[0-9a-f-]{8,64}$/i.test(body.device_id) ? body.device_id : null;
    const auth = await getOptionalAuth(request, env.DB);
    const userId = auth?.userId ?? null;
    const date = new Date().toISOString();

    if (!userId && !deviceId) return errorResponse('Missing identity', 400, corsHeaders);

    const field = userId ? 'user_id' : 'device_id';
    const existing = await env.DB.prepare(
      `SELECT id, score FROM game_arcade_leaderboard WHERE game = ? AND ${field} = ?`
    )
      .bind(game, userId ?? deviceId)
      .first<{ id: number; score: number }>();

    if (existing) {
      if (score > existing.score) {
        await env.DB.prepare(
          `UPDATE game_arcade_leaderboard SET nickname = ?, score = ?, detail = ?, date = ?, user_id = COALESCE(?, user_id) WHERE id = ?`
        )
          .bind(nickname, score, detail, date, userId, existing.id)
          .run();
      } else {
        // 点数は更新しないが、名前だけは最新にする
        await env.DB.prepare(`UPDATE game_arcade_leaderboard SET nickname = ? WHERE id = ?`).bind(nickname, existing.id).run();
      }
    } else {
      await env.DB.prepare(
        `INSERT INTO game_arcade_leaderboard (game, nickname, score, detail, date, device_id, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(game, nickname, score, detail, date, deviceId, userId)
        .run();
    }

    return successResponse({ success: true, leaderboard: await top(env.DB, game, 10) }, corsHeaders);
  } catch (error) {
    console.error('Arcade leaderboard POST error:', error);
    return errorResponse('Failed to submit score', 500, corsHeaders);
  }
};

export const onRequestOptions: PagesFunction<Env> = async ({ env }) => {
  return new Response(null, { headers: getCorsHeaders(env) });
};
