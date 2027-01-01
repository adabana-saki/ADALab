// 遊ばれた回数を、日付とゲームごとに足す（D1 の play_count）。読むのは運営者の手帳だけで、公開の読み口はない。
// 残すのは件数だけ。IP・Cookie・端末の番号・ニックネームは読まないし、残さない
import type { D1Database, PagesFunction } from '@cloudflare/workers-types';
import { PLAY_GAMES } from '../../../lib/play-games';

interface Env {
  DB: D1Database;
}

/** 1日・1ゲームの上限。いたずらで送られ続けても、D1 の無料枠（書き込み）を使い切らせない */
const DAY_MAX = 3000;

const ORIGINS = new Set(['https://adalabtech.com', 'https://danmakui.adalabtech.com', 'https://puzzme.adalabtech.com']);

// ほかのゲームの住所から、返事を読まない形（no-cors）で届く
const done = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store', 'Cross-Origin-Resource-Policy': 'cross-origin' } });

/** 本文は「ゲーム名 その日はじめてなら1」。例: "tetris 1" */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!ORIGINS.has(request.headers.get('Origin') ?? '')) return done(403) as never;
  if (Number(request.headers.get('Content-Length') ?? 0) > 64) return done(413) as never;
  const m = /^([a-z0-9-]{1,20}) ([01])$/.exec(await request.text());
  if (!m || !(PLAY_GAMES as readonly string[]).includes(m[1])) return done(400) as never;
  const day = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
  try {
    await env.DB.prepare(
      `INSERT INTO play_count (day, game, plays, people) VALUES (?1, ?2, 1, ?3)
       ON CONFLICT(day, game) DO UPDATE SET plays = plays + 1, people = people + ?3 WHERE plays < ${DAY_MAX}`
    )
      .bind(day, m[1], Number(m[2]))
      .run();
    return done(204) as never;
  } catch (error) {
    console.error('play count error:', error);
    return done(500) as never;
  }
};
