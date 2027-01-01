import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { onRequestPost } from '../../functions/api/games/play';

const table = /CREATE TABLE IF NOT EXISTS play_count[\s\S]*?;/.exec(readFileSync('db/schema.sql', 'utf8'))![0];
let sq: DatabaseSync;
const DB = { prepare: (q: string) => ({ bind: (...v: (string | number)[]) => ({ run: async () => sq.prepare(q).run(...v) }) }) };
const post = (body: string, origin = 'https://danmakui.adalabtech.com') =>
  (onRequestPost as unknown as (c: unknown) => Promise<Response>)({
    request: new Request('https://adalabtech.com/api/games/play', { method: 'POST', body, headers: { Origin: origin } }),
    env: { DB },
  });
const rows = () => sq.prepare('SELECT game, plays, people FROM play_count ORDER BY game').all().map((r) => ({ ...r }));

describe('遊ばれた回数', () => {
  beforeEach(() => {
    sq = new DatabaseSync(':memory:');
    sq.exec(table);
  });
  it('回数と、その日はじめての端末の数を足す', async () => {
    for (const b of ['danmakui 1', 'danmakui 0', 'danmakui 1', '2048-tetris 1']) expect((await post(b)).status).toBe(204);
    expect(rows()).toEqual([{ game: '2048-tetris', plays: 1, people: 1 }, { game: 'danmakui', plays: 3, people: 2 }]);
  });
  it('知らないゲーム、形の違う本文、よその住所は数えない', async () => {
    for (const b of ['unknown 1', 'danmakui', 'danmakui 9', 'danmakui 1 x']) expect((await post(b)).status).toBe(400);
    expect((await post('danmakui 1', 'https://example.com')).status).toBe(403);
    expect(rows()).toEqual([]);
  });
  it('1日の上限で止まる', async () => {
    await post('danmakui 1');
    sq.exec('UPDATE play_count SET plays = 3000');
    await post('danmakui 1');
    expect(rows()).toEqual([{ game: 'danmakui', plays: 3000, people: 1 }]);
  });
});
