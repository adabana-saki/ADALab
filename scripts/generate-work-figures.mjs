// 制作事例・製品ページの解説図（SVG）を作るスクリプト。
//   node scripts/generate-work-figures.mjs
// 図を画像ファイルにしているのは、画像検索と OGP で使えるようにするため。
// 書く内容は lib/works.ts の本文にある事実だけにする。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'works');
const W = 560;

const C = {
  bg: '#0F1118',
  box: '#161922',
  line: '#303645',
  text: '#E6E7E9',
  muted: '#A4A8B0',
  accent: '#2BD0DC',
  ok: '#5FB37E',
  ng: '#E57368',
};
const TONE = {
  base: { stroke: C.line, fill: C.box },
  accent: { stroke: C.accent, fill: '#0E2226' },
  ok: { stroke: C.ok, fill: '#17211C' },
  ng: { stroke: C.ng, fill: '#241918' },
};
const FONT = "'IBM Plex Sans JP','Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic','Noto Sans JP','Noto Sans CJK JP',Meiryo,sans-serif";

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** おおよその文字幅（全角 1em・半角 0.58em） */
const width = (s, size) => [...s].reduce((w, c) => w + (c.charCodeAt(0) < 0x2000 ? 0.58 : 1), 0) * size;

function text(x, y, s, { size = 21, color = C.text, weight = 400, anchor = 'start', max } = {}) {
  if (max && width(s, size) > max) console.warn(`はみ出し: 「${s}」 ${Math.round(width(s, size))} > ${max}`);
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`;
}

/** 見出し（title）と補足（sub）を縦に並べた箱。中身は上下中央 */
function box(x, y, w, h, { no, title, sub = [], tone = 'base', center = false, size = 21, subSize = 16.5 }) {
  const t = TONE[tone];
  const titles = [].concat(title);
  const lines = [
    ...titles.map((s) => ({ s, size, lh: size * 1.38, weight: 600, color: C.text })),
    ...sub.map((s, i) => ({ s, size: subSize, lh: subSize * 1.5 + (i === 0 ? 3 : 0), weight: 400, color: C.muted })),
  ];
  const total = lines.reduce((a, l) => a + l.lh, 0);
  let cy = y + (h - total) / 2;
  const pad = 16;
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.5"/>`;
  if (no) out += text(x + w - 12, y + 22, no, { size: 13, color: C.muted, anchor: 'end' });
  for (const l of lines) {
    cy += l.lh;
    out += text(center ? x + w / 2 : x + pad, +(cy - l.lh * 0.28).toFixed(1), l.s, {
      size: l.size, weight: l.weight, color: l.color, anchor: center ? 'middle' : 'start', max: w - pad * 2 + 6,
    });
  }
  return out;
}

function arrow(x1, y1, x2, y2, { color = C.muted, dash = false } = {}) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2"${dash ? ' stroke-dasharray="5 5"' : ''} marker-end="url(#a)"/>`;
}

function mark(x, y, kind) {
  if (kind === 'ok') return `<path d="M${x} ${y} l5 6 l10 -12" fill="none" stroke="${C.ok}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (kind === 'ng') return `<path d="M${x + 1} ${y - 5} l11 11 m0 -11 l-11 11" fill="none" stroke="${C.ng}" stroke-width="2.6" stroke-linecap="round"/>`;
  return `<circle cx="${x + 7}" cy="${y}" r="3.5" fill="${C.accent}"/>`;
}

function save(name, { h, title, desc, body }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-labelledby="t d" font-family="${FONT}">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<defs><marker id="a" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${C.muted}"/></marker></defs>
<rect width="${W}" height="${h}" rx="10" fill="${C.bg}"/>
${body}
</svg>
`;
  fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
}

const M = 22; // 外側の余白

/** 4つまでの箱を 1→2↓3←4 の順でつなぐ */
function loop(nodes, { bh = 104, gapY = 54, note } = {}) {
  const gx = 56;
  const bw = (W - M * 2 - gx) / 2;
  const L = M;
  const R = M + bw + gx;
  const y1 = M;
  const y2 = M + bh + gapY;
  const pos = [[L, y1], [R, y1], [R, y2], [L, y2]];
  let b = nodes.map((n, i) => box(pos[i][0], pos[i][1], bw, bh, { no: String(i + 1), ...n })).join('');
  b += arrow(L + bw + 6, y1 + bh / 2, R - 6, y1 + bh / 2);
  if (nodes.length > 2) b += arrow(R + bw / 2, y1 + bh + 6, R + bw / 2, y2 - 6);
  if (nodes.length > 3) b += arrow(R - 6, y2 + bh / 2, L + bw + 6, y2 + bh / 2);
  let h = nodes.length > 2 ? y2 + bh + M : y1 + bh + M;
  if (note) {
    for (const [i, s] of [].concat(note).entries()) b += text(W / 2, h + 8 + i * 26, s, { size: 17, color: C.accent, anchor: 'middle', max: W - 30 });
    h += 26 * [].concat(note).length + 6;
  }
  return { h, body: b };
}

/** 上下2段で「前 / 後」を比べる。各段は箱3つまで */
function beforeAfter(rows, { bh = 86 } = {}) {
  let b = '';
  let y = M;
  rows.forEach((r) => {
    b += `<rect x="${M}" y="${y + 1}" width="4" height="20" rx="2" fill="${r.tone === 'ok' ? C.ok : C.ng}"/>`;
    b += text(M + 14, y + 18, r.label, { size: 18, weight: 600, color: r.tone === 'ok' ? C.ok : C.ng, max: W - 60 });
    y += 36;
    const n = r.nodes.length;
    const gx = 32;
    const bw = (W - M * 2 - gx * (n - 1)) / n;
    r.nodes.forEach((node, i) => {
      const x = M + i * (bw + gx);
      b += box(x, y, bw, bh, { size: 18, subSize: 15, center: true, tone: i === n - 1 ? r.tone : 'base', ...node });
      if (i) b += arrow(x - gx + 3, y + bh / 2, x - 3, y + bh / 2);
    });
    y += bh + 34;
  });
  return { h: y - 34 + M, body: b };
}

/** 1つの問いから「はい / いいえ」に分かれる */
function branch({ from, q, yes, no }) {
  let b = '';
  let y = M;
  const full = W - M * 2;
  if (from) {
    b += box(M, y, full, 70, { center: true, ...from });
    b += arrow(W / 2, y + 76, W / 2, y + 108);
    y += 114;
  }
  b += box(M, y, full, 66, { center: true, tone: 'accent', title: q });
  const by = y + 66 + 58;
  const gx = 28;
  const bw = (full - gx) / 2;
  [[M, yes], [M + bw + gx, no]].forEach(([x, n]) => {
    b += arrow(x + bw / 2, y + 72, x + bw / 2, by - 6);
    b += text(x + bw / 2 + 14, y + 72 + 26, n.when, { size: 17, color: C.accent, weight: 600 });
    b += box(x, by, bw, 104, { center: true, size: 20, subSize: 16, ...n });
  });
  return { h: by + 104 + M, body: b };
}

/** 見出しつきの列。項目には ○ × の印 */
function columns(cols, { note } = {}) {
  const gx = 18;
  const bw = (W - M * 2 - gx * (cols.length - 1)) / cols.length;
  const rows = Math.max(...cols.map((c) => c.items.reduce((a, it) => a + [].concat(it).length + 0.45, 0)));
  const bh = 62 + rows * 26 + 6;
  let b = '';
  cols.forEach((c, i) => {
    const x = M + i * (bw + gx);
    const t = TONE[c.tone ?? 'base'];
    b += `<rect x="${x}" y="${M}" width="${bw}" height="${bh}" rx="8" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.5"/>`;
    b += text(x + 16, M + 34, c.title, { size: 20, weight: 600, max: bw - 28 });
    let y = M + 72;
    c.items.forEach((it) => {
      b += mark(x + 16, y - 6, c.mark);
      [].concat(it).forEach((s) => {
        b += text(x + 42, y, s, { size: 17, color: C.text, max: bw - 48 });
        y += 26;
      });
      y += 26 * 0.45;
    });
  });
  let h = M + bh + M;
  if (note) {
    b += text(W / 2, h + 6, note, { size: 17, color: C.accent, anchor: 'middle', max: W - 24 });
    h += 28;
  }
  return { h, body: b };
}

/** 数字を大きく見せる 2x2 */
function tiles(items, { note } = {}) {
  const gx = 16;
  const bw = (W - M * 2 - gx) / 2;
  const bh = 104;
  let b = '';
  items.forEach((it, i) => {
    const x = M + (i % 2) * (bw + gx);
    const y = M + Math.floor(i / 2) * (bh + gx);
    b += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${C.box}" stroke="${C.line}" stroke-width="1.5"/>`;
    b += text(x + 18, y + 54, it.value, { size: 36, weight: 600, color: C.accent });
    b += text(x + 18, y + 84, it.label, { size: 17, color: C.text, max: bw - 30 });
  });
  let h = M + 2 * bh + gx + M;
  if (note) {
    b += text(W / 2, h + 6, note, { size: 17, color: C.muted, anchor: 'middle', max: W - 24 });
    h += 28;
  }
  return { h, body: b };
}

/* ---------- ナナシノコエ ---------- */
save('fig-nanashinokoe-data', {
  title: 'ナナシノコエが保存するもの・しないもの',
  desc: '保存しないものは音声と生年月日。チャットの文章は会話が終わったら消す。使うのは18歳以上の自己申告と年代だけ。',
  ...columns([
    { title: '保存しない', tone: 'ng', mark: 'ng', items: ['音声', ['生年月日', '（入力もしない）'], ['チャットの文章', '（会話後に消す）']] },
    { title: '使う', tone: 'ok', mark: 'ok', items: [['18歳以上の', '自己申告'], '年代'] },
  ], { note: '禁止した列がテーブルにないかを CI で毎回確認' }),
});
save('fig-nanashinokoe-extend', {
  title: 'ナナシノコエの会話の流れ',
  desc: '通話が始まったときはお互い何も見えない。2人とも延長を選ぶと名前・ID・年代が見える。どちらかが選ばなければ会話は終わる。',
  ...branch({
    from: { title: '話しはじめる', sub: ['お互いのことは何も見えない'] },
    q: '2人とも「延長する」を押した？',
    yes: { when: 'はい', title: '続けて話す', sub: ['名前・ID・年代が見える'], tone: 'ok' },
    no: { when: 'いいえ', title: '会話は終わり', sub: ['何も見えないまま'] },
  }),
});
save('fig-nanashinokoe-sanctions', {
  title: '自動でしてよい処分と、人が確認する処分',
  desc: '自動でよいのは同時接続の上限、最長48時間のクールダウン、明らかなスパムの保留。永久停止は人の確認が必須。',
  ...columns([
    { title: '自動でしてよい', mark: 'dot', items: ['同時接続の上限', ['クールダウン', '（最長48時間）'], ['明らかなスパム', 'の保留']] },
    { title: '人の確認が必須', tone: 'accent', mark: 'dot', items: ['永久停止'] },
  ], { note: '処分には、理由・期限・異議申立ての方法を添える' }),
});
save('fig-nanashinokoe-room', {
  title: '静かな部屋が消える不具合と直し方',
  desc: '直す前は、静かな部屋が約10秒でメモリから追い出されて消えていた。直した後は、ping と半開き接続の見張りで部屋が残る。',
  ...beforeAfter([
    { label: '直す前', tone: 'ng', nodes: [{ title: ['だれも', '操作しない'] }, { title: '約10秒', sub: ['メモリから', '追い出される'] }, { title: ['部屋が', '消える'] }] },
    { label: '直した後', tone: 'ok', nodes: [{ title: ['だれも', '操作しない'] }, { title: 'ping', sub: ['半開きの接続も', '見張る'] }, { title: ['部屋が', '残る'] }] },
  ]),
});
save('fig-ai-review', {
  title: '実装する AI とレビューする AI を分ける進め方',
  desc: '自分が何を作るかを決め、実装する AI がコードを書く。実装の会話を持たない別の AI が差分・仕様書・レビュー方針だけを見て確認し、テストと CI で確かめてから自分で本番に出す。',
  ...loop([
    { title: '自分', sub: ['何を作るか・何を', '保存しないかを決める'], tone: 'accent' },
    { title: '実装する AI', sub: ['Claude Code'] },
    { title: 'レビューする AI', sub: ['実装の会話を', '持たない別の AI'] },
    { title: '自分', sub: ['テストと CI を見て', '本番に出す'], tone: 'accent' },
  ], { bh: 116, note: 'AI は、自分の変更を自分で承認しない' }),
});

/* ---------- adalab focus ---------- */
save('fig-focus-outbox', {
  title: 'Outbox パターンでの同期の流れ',
  desc: '画面の操作はまず端末の IndexedDB に書き、変更を outbox に積む。つながっているときに順番にサーバーへ送り、別の端末に届く。',
  ...loop([
    { title: '画面の操作', sub: ['通信を待たない'] },
    { title: 'IndexedDB', sub: ['端末の中。ここが正'], tone: 'accent' },
    { title: 'outbox', sub: ['送る変更を順番に', '並べておく列'] },
    { title: 'サーバー（D1）', sub: ['ほかの端末へ同期'] },
  ], { note: 'オフラインの間は outbox にたまり、後から送る' }),
});
save('fig-focus-sync', {
  title: '画面ごとに API を呼ぶ同期と、Outbox にまとめた同期の違い',
  desc: '画面ごとに API を呼ぶと、途中で通信が切れたときに一部だけ反映される。Outbox にまとめると、残りは列に残り、後から順番に送れる。',
  ...beforeAfter([
    { label: '画面ごとに API を呼ぶ', tone: 'ng', nodes: [{ title: ['変更を', '別々に送る'] }, { title: ['途中で', '切れる'] }, { title: ['一部だけ', '反映'] }] },
    { label: 'Outbox の1本にまとめる', tone: 'ok', nodes: [{ title: ['変更を', '列に積む'] }, { title: ['途中で', '切れる'] }, { title: ['残りは後で', '順番に送る'] }] },
  ]),
});
save('fig-focus-block', {
  title: '誘惑サイトを止めるタイミングの違い',
  desc: 'ページを開いてから JavaScript で消すと一瞬見えてしまう。declarativeNetRequest ならページを読み込む前に止まる。',
  ...beforeAfter([
    { label: 'JavaScript で消す', tone: 'ng', nodes: [{ title: ['ページを', '読み込む'] }, { title: ['一瞬', '見える'] }, { title: ['あとから', '消す'] }] },
    { label: 'declarativeNetRequest で止める', tone: 'ok', nodes: [{ title: ['ページを', '開こうとする'] }, { title: ['読み込む前に', '止まる'] }] },
  ]),
});

/* ---------- Sumio ---------- */
save('fig-sumio-local', {
  title: 'Sumio の構成の変化：プロキシから端末内の AI へ',
  desc: '以前はページの本文を運営者のプロキシから外部の Gemini API へ送っていた。v3.0 からは、既定では Chrome 内蔵 AI が端末の中で要約し、本文は外に出ない。',
  ...beforeAfter([
    { label: '以前：本文が外に出る', tone: 'ng', nodes: [{ title: 'ページの本文' }, { title: ['運営者の', 'プロキシ'] }, { title: 'Gemini API', sub: ['外部のサーバー'] }] },
    { label: 'v3.0 から：既定は端末の中だけ', tone: 'ok', nodes: [{ title: 'ページの本文' }, { title: 'サイドパネル' }, { title: ['Chrome', '内蔵 AI'] }] },
  ]),
});
save('fig-sumio-split', {
  title: '長いページを分割して要約する流れ',
  desc: '入力上限を超える長いページは、上限に合わせて分割し、部分ごとに要約してから、最後に1つにまとめ直す。',
  ...loop([
    { title: '長いページ', sub: ['内蔵 AI の', '入力上限を超える'] },
    { title: '分割する', sub: ['上限に合わせて'] },
    { title: '部分ごとに要約', sub: ['Summarizer API'] },
    { title: 'まとめ直す', sub: ['1つの要約に'], tone: 'accent' },
  ]),
});
save('fig-sumio-fallback', {
  title: '内蔵 AI が使えない PC での動き',
  desc: 'Chrome 内蔵 AI が使えるときは内蔵 AI で要約する。使えないときは AI を使わない簡易要約に切り替え、理由と直し方を画面で案内する。',
  ...branch({
    from: { title: '要約ボタンを押す' },
    q: 'Chrome 内蔵 AI が使える PC？',
    yes: { when: 'はい', title: '内蔵 AI で要約', sub: ['端末の中で処理'], tone: 'ok' },
    no: { when: 'いいえ', title: '簡易要約に切替', sub: ['使えない理由と', '直し方も案内'] },
  }),
});

/* ---------- Rem Bot ---------- */
save('fig-rembot-limits', {
  title: 'Rem Bot のワークフローにかけている上限',
  desc: '1回の実行は30秒・100ステップまで。変数は10KBまで、ブロックは50個まで。',
  ...tiles([
    { value: '30秒', label: '1回の実行時間' },
    { value: '100', label: '1回のステップ数' },
    { value: '10KB', label: '変数の大きさ' },
    { value: '50個', label: 'ブロックの数' },
  ], { note: '実行の回数にも、1時間あたりの上限がある' }),
});
save('fig-rembot-ssrf', {
  title: '外部への HTTP リクエストを送る前の確認',
  desc: 'ワークフローから外部へ HTTP リクエストを送る前に、宛先を名前解決する。社内向けのアドレスなら拒否し、そうでなければ送る。リダイレクトは追わない。',
  ...branch({
    from: { title: 'HTTP リクエストのブロック', sub: ['宛先の名前を IP アドレスに直す'] },
    q: '社内向けのアドレス？',
    yes: { when: 'はい', title: '送らずに拒否', sub: ['SSRF 対策'], tone: 'ng' },
    no: { when: 'いいえ', title: '送る', sub: ['リダイレクトは追わない'], tone: 'ok' },
  }),
});
save('fig-rembot-commands', {
  title: 'コマンド一覧をコードから自動で作る流れ',
  desc: 'コマンドのコードからスクリプトで一覧を書き出し、ヘルプと管理画面に出す。実際のコマンドと一致しているかをテストで確かめる。',
  ...loop([
    { title: 'コマンドのコード', sub: ['ここを直す'], tone: 'accent' },
    { title: '一覧を書き出す', sub: ['スクリプトで自動'] },
    { title: '一致を確かめる', sub: ['ずれたらテストが失敗'] },
    { title: 'ヘルプ・管理画面', sub: ['書き出した一覧を表示'] },
  ]),
});

/* ---------- QRaft ---------- */
save('fig-qraft-local', {
  title: 'QRaft の処理は端末の中だけで終わる',
  desc: '読み取り、作成、履歴の保存はすべて端末の中で行う。ページ自身以外への通信は Content-Security-Policy で禁止している。',
  ...columns([
    { title: '端末の中でする', tone: 'ok', mark: 'ok', items: ['QR の読み取り', 'QR の作成', '履歴の保存'] },
    { title: '外に送らない', tone: 'ng', mark: 'ng', items: ['読み取った中身', ['Wi-Fi の', 'パスワード'], '解析・広告タグ'] },
  ], { note: '外への通信は CSP でブラウザが止める' }),
});
save('fig-qraft-verify', {
  title: '作った QR をその場で読み直して確かめる流れ',
  desc: '入力から QR を作り、色や形をつけた直後に端末の中で読み直す。中身が入力どおりなら「読み取り確認済み」と表示する。',
  ...loop([
    { title: '入力する', sub: ['URL・Wi-Fi など'] },
    { title: 'QR を作る', sub: ['色や形も変えられる'] },
    { title: '読み直す', sub: ['端末の中で自動'], tone: 'accent' },
    { title: '確認済みと表示', sub: ['入力と同じなら'], tone: 'ok' },
  ]),
});

/* ---------- Navi（製品ページ用のイメージ図） ---------- */
{
  const px = 60, py = 24, pw = 190, ph = 302; // 全体を 16:10 にして、製品一覧で切れないようにする
  let b = `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="24" fill="#0D0E10" stroke="${C.line}" stroke-width="2.5"/>`;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) b += `<rect x="${px + 24 + c * 52}" y="${py + 34 + r * 58}" width="38" height="38" rx="9" fill="${C.box}" stroke="${C.line}"/>`;
  b += `<rect x="${px + 10}" y="${py + ph - 136}" width="${pw - 20}" height="124" rx="16" fill="#0E2226" stroke="${C.accent}" stroke-width="2"/>`;
  b += `<circle cx="${px + 118}" cy="${py + ph - 78}" r="17" fill="${C.accent}" fill-opacity="0.3" stroke="${C.accent}" stroke-width="2"/>`;
  b += `<path d="M${px + 78} ${py + ph - 58} Q${px + 88} ${py + ph - 86} ${px + 98} ${py + ph - 80}" fill="none" stroke="${C.accent}" stroke-width="2" stroke-dasharray="4 4"/>`;
  b += `<path d="M${px + 44} ${py + 52} l0 24 l6.5 -5.5 l4.5 10 l5 -2.2 l-4.5 -9.8 l8.5 -0.5 z" fill="${C.text}" stroke="#0D0E10" stroke-width="1.5"/>`;
  const tx = 300;
  b += `<line x1="${tx - 12}" y1="100" x2="${px + 76}" y2="${py + 68}" stroke="${C.muted}" stroke-width="1.5"/>`;
  b += text(tx, 98, 'カーソル', { size: 22, weight: 600 }) + text(tx, 126, '届かない上の方も', { size: 17, color: C.muted }) + text(tx, 151, '押せる', { size: 17, color: C.muted });
  b += `<line x1="${tx - 12}" y1="246" x2="${px + pw - 6}" y2="246" stroke="${C.muted}" stroke-width="1.5"/>`;
  b += text(tx, 244, 'トラックパッド', { size: 22, weight: 600, color: C.accent }) + text(tx, 272, '画面の下を親指で', { size: 17, color: C.muted }) + text(tx, 297, 'なぞって動かす', { size: 17, color: C.muted });
  save('fig-navi', {
    h: 350,
    title: 'Navi の使い方のイメージ図',
    desc: 'スマホの画面下部がトラックパッドになり、親指でなぞると画面上のカーソルが動く。片手では届かない上の方も押せる。',
    body: b,
  });
}
console.log('done');
