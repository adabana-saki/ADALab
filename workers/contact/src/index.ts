// お問い合わせの受け口。控えを D1 に残し、運営者へメールで知らせる。
// 送った人への自動返信は、サイト側の EmailJS が受け持つ（components/sections/Contact.tsx）。

export interface Env {
  DB: D1Database;
  EMAIL: SendEmail;
  LIMITER: RateLimit;
  ALLOWED_ORIGINS: string;
}

const TO = 'info.adalabtech@gmail.com';
const FROM = { email: 'contact@adalabtech.com', name: 'ADA Lab お問い合わせ' };
/** 1日に受け付ける上限。いたずらの大量送信で受信箱とD1が埋まるのを防ぐ */
const DAILY_LIMIT = 300;
/** 控えを残す日数 */
const KEEP_DAYS = 180;

interface Inquiry {
  name: string;
  email: string;
  type: string;
  message: string;
}

/** 1行の項目。改行などの制御文字は、件名や差出人に混ざらないよう空白にする */
function line(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const text = value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
  return text.length <= max ? text : null;
}

export function parseInquiry(body: unknown): Inquiry | null {
  if (typeof body !== 'object' || body === null) return null;
  const b = body as Record<string, unknown>;
  const name = line(b.name, 100);
  const email = line(b.email, 254);
  const type = line(b.type, 50);
  const message = typeof b.message === 'string' ? b.message.trim() : '';
  if (!name || !email || type === null) return null;
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return null;
  if (message.length < 1 || message.length > 5000) return null;
  return { name, email, type: type || '未選択', message };
}

/** 控えを残す。残せたら id、1日の上限なら 'full'、失敗なら null */
async function store(db: D1Database, q: Inquiry): Promise<number | 'full' | null> {
  try {
    const today = await db
      .prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE created_at > datetime('now', '-1 day')")
      .first<{ n: number }>();
    if ((today?.n ?? 0) >= DAILY_LIMIT) return 'full';
    const [inserted] = await db.batch([
      db
        .prepare('INSERT INTO contact_messages (name, email, type, message) VALUES (?, ?, ?, ?)')
        .bind(q.name, q.email, q.type, q.message),
      db.prepare(`DELETE FROM contact_messages WHERE created_at < datetime('now', '-${KEEP_DAYS} days')`),
    ]);
    return inserted.meta.last_row_id;
  } catch (error) {
    console.error('contact: store failed', error);
    return null;
  }
}

async function notify(env: Env, q: Inquiry): Promise<boolean> {
  try {
    await env.EMAIL.send({
      to: TO,
      from: FROM,
      replyTo: { email: q.email, name: q.name },
      subject: `お問い合わせ: ${q.type}`,
      text: `お名前: ${q.name}\nメール: ${q.email}\n種別: ${q.type}\n\n${q.message}\n\n--\nこのメールに返信すると、${q.email} に届きます。\n`,
    });
    return true;
  } catch (error) {
    console.error('contact: notify failed', (error as { code?: string }).code, error);
    return false;
  }
}

export async function handle(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin') ?? '';
  if (!env.ALLOWED_ORIGINS.split(',').includes(origin)) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }
  const headers = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (new URL(request.url).pathname !== '/api/contact') {
    return Response.json({ error: 'not_found' }, { status: 404, headers });
  }
  if (request.method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, { status: 405, headers });
  }

  const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
  if (!success) return Response.json({ error: 'too_many' }, { status: 429, headers });

  const inquiry = parseInquiry(await request.json().catch(() => null));
  if (!inquiry) return Response.json({ error: 'invalid' }, { status: 400, headers });

  const id = await store(env.DB, inquiry);
  if (id === 'full') return Response.json({ error: 'too_many' }, { status: 429, headers });

  const notified = await notify(env, inquiry);
  if (notified && id !== null) {
    await env.DB.prepare('UPDATE contact_messages SET notified = 1 WHERE id = ?')
      .bind(id)
      .run()
      .catch((error) => console.error('contact: mark failed', error));
  }
  // notified が false なら、サイト側が EmailJS で知らせ直す
  return Response.json({ stored: id !== null, notified }, { headers });
}

export default {
  fetch: (request, env) => handle(request, env),
} satisfies ExportedHandler<Env>;
