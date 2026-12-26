// 本物では起こしにくい失敗（メールが送れない、控えが残せない、上限）を、にせ物の env で確かめる
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handle, parseInquiry } from '../src/index.ts';

const ok = { name: '太郎', email: 'a@example.com', type: 'その他', message: '本文です' };

function setup({ mailFails = false, dbFails = false, today = 0, limited = false } = {}) {
  const log = { sent: [], sql: [] };
  const statement = (sql) => {
    if (dbFails) throw new Error('db down');
    log.sql.push(sql);
    return { bind: () => statement(sql), first: async () => ({ n: today }), run: async () => ({}) };
  };
  const env = {
    ALLOWED_ORIGINS: 'https://adalabtech.com',
    DB: { prepare: statement, batch: async (list) => list.map(() => ({ meta: { last_row_id: 7 } })) },
    EMAIL: {
      send: async (mail) => {
        if (mailFails) throw Object.assign(new Error('x'), { code: 'E_SENDER_DOMAIN_NOT_CONFIGURED' });
        log.sent.push(mail);
      },
    },
    LIMITER: { limit: async () => ({ success: !limited }) },
  };
  const post = async (body = ok) => {
    const res = await handle(
      new Request('https://w.example/api/contact', {
        method: 'POST',
        headers: { Origin: 'https://adalabtech.com' },
        body: JSON.stringify(body),
      }),
      env
    );
    return [res.status, await res.json()];
  };
  return { log, post };
}

test('送れたら notified になり、返信先は送った人', async () => {
  const { log, post } = setup();
  assert.deepEqual(await post(), [200, { stored: true, notified: true }]);
  assert.equal(log.sent[0].to, 'info.adalabtech@gmail.com');
  assert.deepEqual(log.sent[0].replyTo, { email: 'a@example.com', name: '太郎' });
  assert.equal(log.sent[0].subject, 'お問い合わせ: その他');
  assert.ok(log.sql.some((s) => s.startsWith('UPDATE')));
});

test('メールの設定前は、控えだけ残して notified: false', async () => {
  const { log, post } = setup({ mailFails: true });
  assert.deepEqual(await post(), [200, { stored: true, notified: false }]);
  assert.ok(!log.sql.some((s) => s.startsWith('UPDATE')));
});

test('控えが残せなくても、メールは送る', async () => {
  const { log, post } = setup({ dbFails: true });
  assert.deepEqual(await post(), [200, { stored: false, notified: true }]);
  assert.equal(log.sent.length, 1);
});

test('連続送信と1日の上限は 429 で、メールは送らない', async () => {
  for (const s of [setup({ limited: true }), setup({ today: 300 })]) {
    assert.equal((await s.post())[0], 429);
    assert.equal(s.log.sent.length, 0);
  }
});

test('入力の確かめ', () => {
  assert.equal(parseInquiry({ ...ok, name: '太郎\r\nBcc: b@example.com' }).name, '太郎 Bcc: b@example.com');
  assert.equal(parseInquiry({ ...ok, type: '' }).type, '未選択');
  assert.equal(parseInquiry({ ...ok, message: 'あ'.repeat(5001) }), null);
  assert.equal(parseInquiry({ ...ok, email: 'a@b' }), null);
  assert.equal(parseInquiry(null), null);
});
