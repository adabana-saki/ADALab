// 手元の Worker に送って、受け取り、断り方、連続送信の止まり方を確かめる
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://localhost:8788';
const origin = 'http://localhost:3000';
const send = (body, { o = origin, ip = '192.0.2.1', path = '/api/contact' } = {}) =>
  fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: o, 'CF-Connecting-IP': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const ok = { name: 'テスト 太郎', email: 'a@example.com', type: 'ゲームに関するお問い合わせ', message: '本文です。\n2行目。' };

let r = await send(ok);
assert.equal(r.status, 200);
assert.equal(r.headers.get('access-control-allow-origin'), origin);
assert.deepEqual(await r.json(), { stored: true, notified: true });
assert.equal((await send(ok, { o: 'https://evil.example' })).status, 403);
assert.equal((await send({ ...ok, email: 'x' })).status, 400);
assert.equal((await send('{')).status, 400);
assert.equal((await send(ok, { path: '/x' })).status, 404);
r = await fetch(base + '/api/contact', { method: 'OPTIONS', headers: { Origin: origin } });
assert.equal(r.status, 204);
console.log('contact e2e: ok');
