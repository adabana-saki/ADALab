// ビルドした静的 HTML（out/）を、JS を動かさないクローラーの目で確かめる。
// 使い方: npm run build && node scripts/check-seo.mjs
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'out';
const BASE = 'https://adalabtech.com';
const errors = [];
const fail = (page, message) => errors.push(`${page}: ${message}`);

const files = fs
  .readdirSync(OUT, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(f) && f !== '404.html');
const toPath = (f) => (f === 'index.html' ? '/' : `/${f.replaceAll(path.sep, '/').replace(/\.html$/, '')}`);
const pages = new Map(files.map((f) => [toPath(f), fs.readFileSync(path.join(OUT, f), 'utf8')]));

const blogFiles = new Map(
  fs
    .readdirSync('content/blog', { recursive: true })
    .map(String)
    .filter((f) => f.endsWith('.md'))
    .map((f) => [path.basename(f, '.md'), fs.readFileSync(path.join('content/blog', f), 'utf8').replace(/```[\s\S]*?```/g, '')]),
);
// 公開してはいけないものが、記事（予約中も含む）に入っていないか。線引きは content/blog/_README.md
// CI のログも公開なので、見つけた中身は出さず、種類だけを出す
const SECRETS = {
  'メールアドレス': /(?<![\w.+-]|:\/\/)[\w.+-]+@(?!(?:[\w-]+\.)*example\.(?:com|org|net|jp)\b)[\w-]+\.[a-z]{2,}(?!\w)/gi,
  '電話番号': /(?<![\d.-])0\d{1,3}-(?!1234-5678|9876-5432)\d{2,4}-\d{4}(?!\d)|(?<!\d)0[789]0\d{8}(?!\d)/g,
  '郵便番号': /〒\s*\d{3}/g,
  '鍵やトークン': /-----BEGIN [A-Z ]*PRIVATE KEY|\b(?:sk|rk)_live_\w{8,}|\bsk-[\w-]{20,}|\bgh[pousr]_\w{20,}|\bgithub_pat_\w{20,}|\bAIza[\w-]{30,}|\bAKIA[A-Z\d]{16}\b|\bxox[abp]-[\w-]{10,}|\beyJ[\w-]{15,}\.eyJ[\w-]{10,}/g,
  '端末の中の場所': /\/(?:home|Users)\/(?!(?:user|username|you|yourname|runner)\b)[a-z][\w-]*\/|[A-Z]:\\Users\\/g,
};
for (const f of fs.readdirSync('content/blog', { recursive: true }).map(String).filter((f) => f.endsWith('.md'))) {
  const raw = fs.readFileSync(path.join('content/blog', f), 'utf8');
  for (const [kind, re] of Object.entries(SECRETS)) {
    const lines = [...raw.matchAll(re)].map((m) => raw.slice(0, m.index).split('\n').length);
    if (lines.length) fail(`content/blog/${f}`, `${kind}らしいものがある（${lines.join('、')}行目）`);
  }
}

const titles = new Map();
const descriptions = new Map();
const pick = (html, re) => html.match(re)?.[1] ?? '';

for (const [page, html] of pages) {
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);

  // 構造化データが、静的 HTML に正しい JSON で入っているか
  const ld = [];
  for (const [, json] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(json);
      ld.push(...(data['@graph'] ?? [data]).flatMap((d) => d['@type']));
    } catch {
      fail(page, '構造化データが JSON として読めない');
    }
  }
  if (noindex) continue;

  const title = pick(html, /<title>([\s\S]*?)<\/title>/);
  const description = pick(html, /<meta name="description" content="([^"]*)"/);
  const canonical = pick(html, /<link rel="canonical" href="([^"]*)"/);
  const own = `${BASE}${page === '/' ? '' : page}`;
  const isBattle = page.endsWith('/battle');

  if (!title) fail(page, 'title がない');
  if (/(\| ADA Lab.*){2}/.test(title)) fail(page, `title にサイト名が2回入っている: ${title}`);
  if (!description) fail(page, 'description がない');
  if (canonical !== (isBattle ? own.replace(/\/battle$/, '') : own)) fail(page, `canonical が違う: ${canonical || 'なし'}`);
  if (titles.has(title)) fail(page, `title が ${titles.get(title)} と同じ`);
  if (descriptions.has(description)) fail(page, `description が ${descriptions.get(description)} と同じ`);
  titles.set(title, page);
  descriptions.set(description, page);

  const body = html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '');
  const h1 = body.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) fail(page, `h1 が ${h1} 個ある`);
  const main = pick(body, /<main[^>]*>([\s\S]*)<\/main>/).replace(/<[^>]*>/g, '').replace(/\s+/g, '');
  if (main.length < 60) fail(page, `<main> の本文が静的 HTML にほとんどない（${main.length}文字）`);

  // 記事の画像が、代わりの文つきで本文に出ているか
  if (/^\/blog\/.+/.test(page)) {
    const md = blogFiles.get(page.slice(6));
    const want = [...(md?.matchAll(/^!\[([^\]]*)\]\(/gm) ?? [])];
    const got = body.match(/<figure[^>]*><img[^>]*>/g)?.length ?? 0;
    if (want.length !== got) fail(page, `記事の画像 ${want.length} 枚のうち ${got} 枚しか出ていない`);
    if (want.some(([, alt]) => !alt)) fail(page, '記事の画像に説明の文がない');
  }

  const need = /^\/blog\/.+/.test(page) ? ['BlogPosting', 'BreadcrumbList']
    : /^\/products\/.+/.test(page) ? ['BreadcrumbList']
    : /^\/games\/[^/]+$/.test(page) ? ['VideoGame', 'BreadcrumbList']
    : page === '/faq' ? ['FAQPage']
    : page === '/company' ? ['ProfilePage'] : [];
  for (const type of need) if (!ld.includes(type)) fail(page, `構造化データ ${type} が静的 HTML にない`);

  // サイト内リンクが切れていないか
  for (const [, href] of body.matchAll(/<a[^>]*\shref="(\/[^"#?]*)/g)) {
    const target = href.length > 1 ? href.replace(/\/$/, '') : href;
    if (!pages.has(target) && !fs.existsSync(path.join(OUT, decodeURIComponent(target)))) fail(page, `リンク切れ: ${href}`);
  }
}

// 一覧から、すべての記事にたどり着けるか
const blog = pages.get('/blog') ?? '';
for (const page of pages.keys()) {
  if (page.startsWith('/blog/') && !blog.includes(`href="${page}"`)) fail('/blog', `${page} へのリンクがない`);
}

// サイトマップの URL が、すべて実在して検索に出してよいページか
const sitemap = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
const inSitemap = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, u]) => u.replace(BASE, '') || '/'));
for (const p of inSitemap) if (!pages.has(p)) fail('/sitemap.xml', `ないページが入っている: ${p}`);
for (const [p, html] of pages) {
  if (!inSitemap.has(p) && !p.endsWith('/battle') && !/content="[^"]*noindex/.test(html)) fail('/sitemap.xml', `入っていない: ${p}`);
}

if (!fs.readFileSync(path.join(OUT, 'llms.txt'), 'utf8').startsWith('# ')) fail('/llms.txt', '形式が違う');

if (errors.length > 0) {
  console.error(`SEO の問題が ${errors.length} 件あります\n${errors.map((e) => `- ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`SEO チェック OK（${pages.size} ページ）`);
