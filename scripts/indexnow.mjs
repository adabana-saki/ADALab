// IndexNow で、変わったページを Bing・Yandex・Naver などに知らせる（Google は IndexNow に対応していない）。
// 使い方: node scripts/indexnow.mjs [--all] [--dry-run]
//   ふだんは、サイトマップの lastmod が直近 3 日以内のページだけを送る。--all は全ページ。
const HOST = 'adalabtech.com';
// 鍵は「このサイトの持ち主が送っている」ことを示す公開のファイル名で、秘密の値ではない
const KEY = 'c6df03266e7d7bccdd0d3264627b43b1';
const all = process.argv.includes('--all');
const dryRun = process.argv.includes('--dry-run');

const res = await fetch(`https://${HOST}/sitemap.xml`, { headers: { 'Cache-Control': 'no-cache' } });
if (!res.ok) throw new Error(`サイトマップを読めませんでした: ${res.status}`);
const xml = await res.text();
const since = Date.now() - 3 * 24 * 60 * 60 * 1000;
const urlList = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
  .map(([, body]) => ({ loc: body.match(/<loc>(.*?)<\/loc>/)?.[1], lastmod: body.match(/<lastmod>(.*?)<\/lastmod>/)?.[1] }))
  .filter((u) => u.loc && (all || (u.lastmod && Date.parse(u.lastmod) >= since)))
  .map((u) => u.loc);

console.log(`${urlList.length} ページを送ります`);
urlList.forEach((u) => console.log(`  ${u}`));
if (urlList.length === 0 || dryRun) process.exit(0);

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${r.status}`);
// 200 = 受付、202 = 受付（鍵の確認待ち）
if (r.status !== 200 && r.status !== 202) throw new Error(await r.text());
