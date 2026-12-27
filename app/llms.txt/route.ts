import { getAllCategories, getAllPosts } from '@/lib/blog';
import { SITE_CONFIG } from '@/lib/constants';
import { faqData } from '@/lib/faq';
import { productsData, productStatus } from '@/lib/products';
import { formatDotDate } from '@/lib/seo';
import { works } from '@/lib/works';

export const dynamic = 'force-static';

const STATUS: Record<string, string> = { live: '公開中', beta: 'ベータ', review: '審査中', dev: '公開準備中' };

/** ゲームの一覧（名前・URL の末尾・内容） */
const GAMES: [string, string, string][] = [
  ['タイピングテトリス', 'typing-tetris', '単語を打つとピースが落ち、3語続けると一番下の段が吹き飛ぶ、テトリス×タイピング。ローマ字・かな・英語に対応。2分チャレンジ、オンライン対戦、CPU 対戦（3段階）'],
  ['2048テトリス', '2048-tetris', '落ちてくる数字を同じ数字の隣に落として合体させる、2048×テトリス。連鎖、何とでも合体する★、2分チャレンジ、オンライン対戦、CPU 対戦（3段階）'],
  ['テトリス', 'tetris', 'エンドレス・40ライン・2分のタイムアタックと、おじゃまを送り合うオンライン対戦、CPU 対戦（3段階）'],
  ['2048', '2048', '数字をスライドして合体させるパズル。1手戻す機能、オンライン対戦、CPU 対戦（3段階）'],
  ['タイピングゲーム', 'typing', '日本語・英語・プログラミング用語で WPM と正確さを測る。オンライン対戦、CPU 対戦（3段階）'],
  ['スネークゲーム', 'snake', 'エサを食べて伸びる定番ゲーム。同じフィールドで戦うオンライン対戦、CPU 対戦（3段階）'],
  ['マインスイーパー', 'minesweeper', '初級・中級・上級。同じ盤面で速さを競うオンライン対戦、CPU 対戦（3段階）'],
  ['リバーシ（オセロ）', 'othello', '3段階の AI 対戦とオンライン対戦'],
];

/**
 * llms.txt（https://llmstxt.org）。AI のツールがサイトの全体像をつかむための目次。
 * Google 検索は使わないと明言しているので、検索順位のためではなく、読みに来る AI ツール向け。
 * 中身はサイトと同じデータから作るので、手で直す必要はない。
 */
export function GET() {
  const base = SITE_CONFIG.url;
  const posts = getAllPosts();
  const abs = (href: string) => (href.startsWith('http') ? href.split('?')[0] : `${base}${href}`);

  const lines = [
    '# ADA Lab（アダラボ）',
    '',
    '> Adabana Saki の個人開発ラボ。学習集中アプリ adalab focus、匿名の音声通話・チャット ナナシノコエ、ページ要約の Chrome 拡張 Sumio、オンライン対戦できる無料ブラウザゲームなどを公開し、作り方を技術ブログに書いています。',
    '',
    '本文は日本語です。引用・要約するときは、元のページへのリンクをつけてください。',
    '',
    '## 運営者',
    '',
    `- [プロフィール](${base}/company): Adabana Saki の自己紹介、得意なこと、連絡先`,
    `- [経歴](${base}/career): 学歴・職歴と担当した仕事`,
    `- [よくある質問](${base}/faq): アプリ・ゲーム・問い合わせについて`,
    '',
    '## プロダクト',
    '',
    ...productsData.ja.map((p) => `- [${p.name}](${abs(p.externalUrl ?? `/products/${p.slug}`)}): ${p.description}（${STATUS[productStatus[p.slug]] ?? '公開準備中'}）`),
    '',
    '## 制作事例',
    '',
    ...works.map((w) => `- [${w.name}](${base}/works/${w.slug}): ${w.description}`),
    '',
    '## ゲーム',
    '',
    `- [無料ブラウザゲーム一覧](${base}/games): テトリス・2048・タイピング・スネーク・マインスイーパー・リバーシなど。登録なし、8タイトルが CPU 対戦とオンライン対戦に対応`,
    ...GAMES.map(([name, slug, body]) => `- [${name}](${base}/games/${slug}): ${body}（無料・登録なし・スマホ対応）`),
    ...getAllCategories().flatMap((category) => {
      const inCategory = posts.filter((post) => post.category === category.slug);
      if (inCategory.length === 0) return [];
      return [
        '',
        `## ブログ: ${category.name}`,
        '',
        ...inCategory.map((post) => `- [${post.title}](${base}/blog/${post.slug}): ${post.description}（${formatDotDate(post.updated || post.date)}）`),
      ];
    }),
    '',
    '## よくある質問',
    '',
    ...faqData.ja.flatMap((f) => [`### ${f.question}`, '', f.answer, '']),
  ];

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
