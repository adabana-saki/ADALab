import type { Project } from '@/types';
import { BOOLSHOOT } from '@/lib/boolshoot';

export const PROJECTS: Project[] = [
  {
    id: '0',
    title: 'adalab focus',
    description:
      '集中力を可視化する PWA。TODO・ポモドーロ・学習記録・統計・カウントダウンを 1 つのダークなネオン画面に。',
    longDescription:
      'TickTick / Todoist 系のタスク管理に、ポモドーロタイマー・学習記録・統計・試験カウントダウンを統合した個人向け集中管理 PWA。Cyberpunk Neon デザインで、PC とスマホで自動同期、完全オフライン対応。Cloudflare D1 + Google OAuth で稼働。',
    category: 'web',
    image: '/images/products/adalab-focus-v3.webp',
    technologies: ['React 19', 'TypeScript', 'Vite', 'Tailwind v4', 'Cloudflare Pages', 'D1', 'PWA'],
    features: [
      'TODO 管理',
      'ポモドーロ',
      '学習統計',
      '試験カウントダウン',
      'オフライン PWA',
      'Google ログイン',
    ],
    gradient: 'from-cyan-500 to-purple-500',
    duration: '公開中',
    teamSize: '1名',
    role: 'フルスタック開発',
    challenges: [
      'PWA オフライン同期 (Dexie + Outbox + Background Sync)',
      'Cloudflare D1 + Google OAuth (PKCE) のサーバーレス認証',
      'Cyberpunk Neon デザインシステム構築',
    ],
    results: [
      'study.adalabtech.com で稼働中',
    ],
    link: 'https://study.adalabtech.com',
  },
  {
    id: '1',
    title: 'adalab shield',
    description:
      'フォーカス中の誘惑サイトを自動ブロックする、adalab focus 連携の集中ガード拡張機能。',
    longDescription:
      'adalab focus (study.adalabtech.com) のポモドーロと連携し、フォーカス中は YouTube・TikTok などの誘惑サイトを自動ブロック、休憩中は自動解除。ブロックはページ読み込み前のネットワーク層で行われ、ブロック画面にはフォーカスの残り時間と取組中のタスクが表示されます。拡張のポップアップからタイマーの開始/停止やタスク完了も操作可能。ショート動画ブロック・時間制限・ストリークなど単体でも使える集中機能を搭載し、9 言語に対応しています。',
    category: 'web',
    image: '/images/products/adalab-shield-v3.webp',
    technologies: ['TypeScript', 'React', 'Chrome Extension API (MV3)', 'Firefox WebExtensions', 'declarativeNetRequest'],
    features: [
      'adalab focus 連携 (フォーカス中の自動ブロック・休憩で解除)',
      '読み込み前のネットワーク層ブロック',
      'ブロック画面にフォーカス残り時間・タスク名を表示',
      'ポップアップからタイマー操作・タスク完了',
      'ショート動画ブロック / サイト全体ブロック / カスタムドメイン',
      '時間制限・ストリーク・ブロック統計',
      '9 言語対応',
    ],
    gradient: 'from-orange-500 to-red-500',
    duration: '開発中',
    teamSize: '1名',
    role: 'フルスタック開発',
    challenges: [
      'ポモドーロ状態の Web アプリ ↔ 拡張間リアルタイム同期',
      'declarativeNetRequest による読み込み前ブロックと休憩時の自動解除',
      '拡張を実機読み込みする Playwright E2E テストの構築',
    ],
    results: [
      'v0.3.0 (GitHub で公開中・ストア未公開)',
    ],
    detailPath: '/products/adalab-shield',
  },
  {
    id: '2',
    title: 'Sumio',
    description:
      '閲覧中のWebページをAIが要約。長文記事も数行で把握できるブラウザ拡張機能。',
    longDescription:
      'Chromeに内蔵されたAIで、読んでいるページをパソコンの中だけで要約。サーバーを持たないので無料・データは外に出ません。ページへの質問や理解度クイズにも対応し、任意で自分のAPIキー（OpenAI/Gemini/Claude）も使えます。',
    category: 'web',
    image: '/images/products/Sumio.webp',
    technologies: ['JavaScript', 'Chrome Extension (MV3)', 'Chrome Built-in AI', 'Gemini Nano'],
    features: [
      'ワンクリック要約',
      '端末内AI（無料）',
      'ページへの質問',
      '理解度クイズ',
      '要約履歴・書き出し',
      '多言語対応',
    ],
    gradient: 'from-emerald-500 to-teal-500',
    duration: '公開中',
    teamSize: '1名',
    role: 'フルスタック開発',
    challenges: [
      '様々なWebサイトからのコンテンツ抽出',
      'サーバー不要の構成（運用コストゼロ）',
      'プライバシー保護（端末内処理）',
    ],
    results: [
      'Chrome ウェブストアで公開中',
    ],
    link: 'https://chromewebstore.google.com/detail/ljfbbdniaebhmhlalpjlnbkmjhpafpoc',
    detailPath: '/products/sumio',
  },
  {
    id: '3',
    title: 'Rem Bot',
    description:
      'Discordの多機能管理Bot。リマインド、投票作成、読み上げ、サーバー管理、ゲームなど、これ一つで完結。',
    longDescription:
      'Discordサーバーの運営に必要な機能をオールインワンで提供する多機能Bot。複数のBotを導入する必要がなく、Rem Bot一つで様々なニーズに対応できます。シンプルなコマンドで直感的に操作でき、日本語対応で使いやすさを追求しています。',
    category: 'web',
    image: '/images/products/Rembot.webp',
    technologies: ['Python', 'discord.py', 'PostgreSQL', 'Railway'],
    features: [
      'リマインダー機能',
      '投票作成・集計',
      'テキスト読み上げ',
      'サーバー管理ツール',
      'ミニゲーム',
      '多言語対応',
    ],
    gradient: 'from-cyan-500 to-blue-500',
    duration: '開発中',
    teamSize: '1名',
    role: 'フルスタック開発',
    challenges: [
      '大規模サーバーでのパフォーマンス最適化',
      '多機能でありながらシンプルなUI設計',
      '安定した読み上げ機能の実装',
    ],
    results: [
      'Coming Soon',
    ],
    detailPath: '/products/rem',
  },
  {
    id: '4',
    title: 'Navi',
    description:
      '片手でスマホを完全操作。カーソル操作で満員電車でも快適に使えるモバイルアプリ。',
    longDescription:
      'Android専用アプリ。満員電車や荷物を持っている時など、両手が使えない状況でもスマートフォンを快適に操作できます。親指一本でカーソルを動かし、タップ、スワイプ、スクロールなど全ての操作が可能。アクセシビリティの向上にも貢献します。',
    category: 'mobile',
    image: '/images/products/navi-v3.webp',
    technologies: ['Kotlin', 'Android', 'Jetpack Compose'],
    features: [
      'カーソルによる精密操作',
      'ワンハンドモード',
      'カスタマイズ可能なジェスチャー',
      '省バッテリー設計',
      'アクセシビリティ対応',
      'ダークモード',
    ],
    gradient: 'from-purple-500 to-pink-500',
    duration: '開発中',
    teamSize: '1名',
    role: 'モバイル開発',
    challenges: [
      '直感的で使いやすいカーソル操作の実装',
      'バッテリー消費の最適化',
      '様々な画面サイズへの対応',
    ],
    results: [
      'Coming Soon',
    ],
    detailPath: '/products/navi',
  },
  {
    id: '5',
    title: 'QRaft',
    description:
      '期限切れしない・パスワードを送らないQRコードアプリ。作ったQRはその場で読み取り確認、読んだURLは詐欺サイトチェック。',
    longDescription:
      'カメラを向けるだけでQRコードを読み取り、Wi-Fi・URL・連絡先などのQRコードを作れます。サーバーを経由しないので、作ったQRが期限切れや有料化で使えなくなることはありません。Wi-Fi のパスワードも端末の外に出ません。作った直後にその場で読み取って中身を確認し、読み取ったURLは偽サイト・短縮URLなどをチェックしてから開きます。お店や民泊向けに、日本語・英語・中国語・韓国語の Wi-Fi 案内ポスター（PDF）も作れます。',
    category: 'web',
    image: '/images/products/qraft-v2.webp',
    technologies: ['Next.js', 'TypeScript', 'html5-qrcode', 'qr-code-styling', 'PWA'],
    link: 'https://qraft.adalabtech.com',
    features: [
      '期限切れしない',
      'QR詐欺チェック',
      '読み取り確認',
      '4か国語Wi-Fiポスター',
      'CSV一括生成',
      'PWA',
    ],
    gradient: 'from-violet-500 to-purple-500',
    duration: '公開中',
    teamSize: '1名',
    role: 'フロントエンド開発',
    challenges: [
      '高速かつ正確なQRコード認識',
      '様々なQRコード形式への対応',
      '直感的なUI設計',
    ],
    results: [
      'qraft.adalabtech.com で公開中',
    ],
    detailPath: '/products/qraft',
  },
  {
    id: '6',
    title: 'PuzzMe',
    description:
      '好きな写真がパズルに。スライド・ジグソーなど7種類のパズルを、登録なしでブラウザで遊べます。',
    longDescription:
      'ギャラリーの写真か自分の写真を選び、切り抜いて、スライド・ジグソー・入れ替え・回転・神経衰弱・裏返し・ミックスの7種類のパズルで遊べます。難易度は 3×3 から 6×6 までの4段階。ベストタイム・実績・デイリーチャレンジつきで、記録はブラウザに保存されます。ホーム画面に追加するとアプリのように起動できます。',
    category: 'game',
    image: '/images/products/puzzme-v4.webp',
    technologies: ['React 19', 'TypeScript', 'Vite', 'Tailwind v4', 'Konva', 'Cloudflare Pages', 'PWA'],
    link: 'https://puzzme.adalabtech.com',
    features: [
      '7種類のパズル',
      '写真の切り抜き',
      '4段階の難易度',
      'ベストタイム・実績',
      'デイリーチャレンジ',
      'PWA',
    ],
    gradient: 'from-teal-500 to-amber-500',
    duration: '公開中',
    teamSize: '1名',
    role: 'フロントエンド開発',
    challenges: [
      '写真からジグソーの凸凹ピースを切り出す処理',
      'スマホでも盤面が画面に収まるレイアウト',
      '登録なしでも記録が残るローカル保存',
    ],
    results: [
      'puzzme.adalabtech.com で公開中',
    ],
  },
  {
    id: '7',
    title: BOOLSHOOT.name.ja,
    description:
      '弾幕を喰って、撃ち返す。図形を育てて融合させる、ブラウザの弾幕シューティング。',
    longDescription:
      '触れている間は輪が弾を吸い、はなすと撃ち返します。返る弾は、集めた図形の形に変わります。敵が落とす粒を拾うと図形を1つ選べ、槍・花・渦・輪のうち2つを育てると融合（6種）。30秒ごとに押し寄せる弾の波をしのぎ、2分半で現れるボスを倒すと次のステージへ進みます。始まる図形と体のくせが違う6つの機体は、遊ぶほど開いていきます。PC でもスマホでも、インストールなしで遊べます。',
    category: 'game',
    image: '/images/products/boolshoot-v3.webp',
    technologies: ['JavaScript', 'WebGL', 'Canvas 2D', 'Web Audio API', 'Cloudflare Pages'],
    link: BOOLSHOOT.url,
    features: [
      '弾幕を吸って撃ち返す',
      '図形の育成と6種の融合',
      '6つの機体',
      'ステージごとに違うボス',
      'コインで強化して再挑戦',
      'PC・スマホ対応',
    ],
    gradient: 'from-violet-500 to-amber-500',
    duration: '公開中',
    teamSize: '1名',
    role: 'ゲーム開発',
    challenges: [
      '大量の弾を WebGL でまとめて描く処理',
      '吸った弾を、集めた図形の模様にして返す手触り',
      '効果音と BGM をファイルなしで合成',
    ],
    results: [
      `${BOOLSHOOT.host} で公開中`,
    ],
  },
];

export function getProjectById(id: string): Project | undefined {
  return PROJECTS.find((project) => project.id === id);
}

export function getProjectsByCategory(category: Project['category']): Project[] {
  return PROJECTS.filter((project) => project.category === category);
}
