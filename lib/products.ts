// プロダクト一覧のデータ（/products とトップページで共通）
export interface ProductEntry {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  features: string[];
  externalUrl?: string;
}

export const productsData: Record<'ja' | 'en', ProductEntry[]> = {
  ja: [
    {
      slug: 'adalabstudy',
      name: 'adalab focus',
      tagline: '集中力を可視化する PWA',
      description: 'TODO・ポモドーロ・学習記録・統計・カウントダウンを 1 つにまとめた集中管理 PWA。みんなで集中できる自習室と Discord 連携つき。PC とスマホで自動同期、オフライン対応。',
      image: '/images/products/adalab-focus-v3.webp',
      features: ['TODO 管理', 'ポモドーロ', '自習室', 'Discord 連携'],
      externalUrl: 'https://study.adalabtech.com',
    },
    {
      slug: 'adalab-shield',
      name: 'adalab shield',
      tagline: '集中ガード拡張機能',
      description: 'adalab focus と連携し、フォーカス中の誘惑サイトを自動ブロック・休憩中は解除するブラウザ拡張機能。ペアリングすれば adalab focus のタブを開いていなくてもタイマーに追従します',
      image: '/images/products/adalab-shield-v3.webp',
      features: ['adalab focus 連携', 'タブなしで追従', '読み込み前ブロック', 'ブロック統計'],
    },
    {
      slug: 'nanashinokoe',
      name: 'ナナシノコエ',
      tagline: '知らない誰かと、声か文字で。数分だけ。',
      description: '匿名で雑談できる、18歳以上向けのサービス。音声通話かチャットを選ぶと、相手は自動で決まります。最初はお互いのことは何も表示されず、通話を2人とも延長するか、チャットでやりとりが続くと名前・ID・年代が表示されます。ブラウザだけで使えます',
      image: '/images/products/nanashinokoe.webp',
      features: ['音声通話・チャット', '18歳以上限定', '音声は保存しない', 'ブラウザで完結'],
    },
    {
      slug: 'sumio',
      name: 'Sumio',
      tagline: 'AI要約アシスタント',
      description: '閲覧中のWebページをChrome内蔵AIで要約。データは外に出ず、無料で使えるブラウザ拡張機能',
      image: '/images/products/Sumio.webp',
      features: ['社外秘も安心', '判例・法律モード', 'Ankiカード', 'ページに質問'],
    },
    {
      slug: 'rem',
      name: 'Rem bot',
      tagline: 'Discord多機能Bot',
      description: 'リマインダー、投票、読み上げ、ゲーム、サーバー管理など、Discordライフを便利にする多機能Bot',
      image: '/images/products/Rembot.webp',
      features: ['リマインダー', '投票', '読み上げ（TTS）', 'ロール管理'],
    },
    {
      slug: 'navi',
      name: 'Navi',
      tagline: '片手操作トラックパッド',
      description: '画面下部をトラックパッドにして、片手でカーソル操作・タップ・スクロールを実現するAndroidアプリ',
      image: '/images/products/navi-v3.webp',
      features: ['トラックパッド操作', 'カーソル＆タップ', 'スクロール＆ドラッグ', '37種のアクション'],
    },
    {
      slug: 'potsu',
      name: 'おぼえるモールス信号 ポツ',
      tagline: 'ロボットと話しておぼえるモールス信号',
      description: '夜の木に一文字ずつ光を灯して、モールス信号をおぼえるAndroidアプリ。おぼえた文字だけで、海の底のロボット「ポツ」と信号で話せます。カナとA–Zの両方に対応',
      image: '/images/products/potsu.webp',
      features: ['見て、打って、聞き分ける', 'ポツとの会話', '耳だけの練習', '模擬試験'],
    },
    {
      slug: 'kuzushiji',
      name: 'くずし字ドリル',
      tagline: 'のれんの字から始める、くずし字の練習',
      description: '変体仮名286字と、古い本によく出る漢字150字を練習するAndroidアプリ。江戸時代の本から切り抜いた写真で読み、指で書いて採点します。読めない字は、書いて調べられます',
      image: '/images/products/kuzushiji.webp',
      features: ['江戸時代の本の写真', '変体仮名286字', '書いて調べる', '指で書いて採点'],
    },
    {
      slug: 'qraft',
      name: 'QRaft',
      tagline: '期限切れしない、だまされないQRコード',
      description: 'QRコードの読み取りと生成をブラウザで。サーバーを経由しないので期限切れなし、パスワードも外に出ません。読んだURLは詐欺サイトチェックつき',
      image: '/images/products/qraft-v2.webp',
      features: ['期限切れしない', 'QR詐欺チェック', '読み取り確認', '4か国語Wi-Fiポスター'],
      externalUrl: 'https://qraft.adalabtech.com',
    },
    {
      slug: 'puzzme',
      name: 'PuzzMe',
      tagline: '写真をパズルに',
      description: '好きな写真をスライドパズルやジグソーパズルにして遊べる Web アプリ。登録なしで、ブラウザだけで遊べます',
      image: '/images/products/puzzme-v4.webp',
      features: ['スライド', 'ジグソー', '4段階の難易度', '実績・ベストタイム'],
      externalUrl: 'https://puzzme.adalabtech.com',
    },
    {
      slug: 'boolshoot',
      name: 'BoolShoot',
      tagline: '弾幕を吸収して撃ち返す',
      description: '敵の弾幕を吸収フィールドでエネルギーに変え、スキルで撃ち返すブラウザ弾幕アクション。6機の機体と2体のボス、レベルアップごとに強化を選べます。PC でもスマホでも、インストールなしで遊べます',
      image: '/images/products/boolshoot-v2.webp',
      features: ['弾を吸収して反撃', '6機の機体', 'ボス2体', 'PC・スマホ対応'],
      externalUrl: 'https://boolshoot.adalabtech.com',
    },
  ],
  en: [
    {
      slug: 'adalabstudy',
      name: 'adalab focus',
      tagline: 'Visualize Your Focus',
      description: 'A focus management PWA combining TODO, Pomodoro, study records, statistics, and countdowns, with a shared study room and Discord integration. Auto-syncs between PC and phone with full offline support.',
      image: '/images/products/adalab-focus-v3.webp',
      features: ['TODO', 'Pomodoro', 'Study room', 'Discord'],
      externalUrl: 'https://study.adalabtech.com',
    },
    {
      slug: 'adalab-shield',
      name: 'adalab shield',
      tagline: 'Focus Guard Extension',
      description: 'A browser extension that syncs with adalab focus: distracting sites are blocked during focus sessions and unblocked during breaks. Once paired, it follows the timer even without an adalab focus tab open',
      image: '/images/products/adalab-shield-v3.webp',
      features: ['adalab focus sync', 'Works without a tab', 'Pre-load blocking', 'Block stats'],
    },
    {
      slug: 'nanashinokoe',
      name: 'Nanashinokoe',
      tagline: 'A stranger, by voice or text. Just a few minutes.',
      description: 'An anonymous small-talk service in Japanese for adults 18+. Pick a voice call or a text chat and you are matched automatically. At first neither of you sees anything about the other; names, IDs and age groups show only after you both extend the call or keep the chat going. Runs in the browser',
      image: '/images/products/nanashinokoe.webp',
      features: ['Voice & chat', '18+ only', 'Voice never recorded', 'Browser only'],
    },
    {
      slug: 'sumio',
      name: 'Sumio',
      tagline: 'AI Summary Assistant',
      description: 'Summarizes the page you are viewing with Chrome\'s built-in AI. Private and free',
      image: '/images/products/Sumio.webp',
      features: ['Private', 'Law mode', 'Anki cards', 'Ask the page'],
    },
    {
      slug: 'rem',
      name: 'Rem bot',
      tagline: 'Multi-functional Discord Bot',
      description: 'A feature-rich bot for reminders, polls, text-to-speech, games, server management, and more to enhance your Discord experience',
      image: '/images/products/Rembot.webp',
      features: ['Reminders', 'Polls', 'Text-to-speech', 'Role Management'],
    },
    {
      slug: 'navi',
      name: 'Navi',
      tagline: 'One-handed Trackpad',
      description: 'An Android app that turns the bottom of your screen into a trackpad for one-handed cursor control, tapping, and scrolling',
      image: '/images/products/navi-v3.webp',
      features: ['Trackpad Control', 'Cursor & Tap', 'Scroll & Drag', '37 Actions'],
    },
    {
      slug: 'potsu',
      name: 'Potsu: Learn Morse Code',
      tagline: 'Learn Morse by talking to a robot',
      description: 'An Android app for learning Morse code by lighting a night tree letter by letter. Use the letters you know to talk in signals with Potsu, a small robot on the seabed. Covers A–Z and Japanese kana',
      image: '/images/products/potsu.webp',
      features: ['See it, key it, hear it', 'Talk to Potsu', 'Ears-only practice', 'Mock exams'],
    },
    {
      slug: 'kuzushiji',
      name: 'Kuzushiji Drill',
      tagline: 'Read the cursive letters of old Japan',
      description: 'An Android app for learning 286 hentaigana and 150 kanji common in old books. Read photos cut from Edo-period books, write with a finger, and look up letters you cannot read by drawing them. In Japanese',
      image: '/images/products/kuzushiji.webp',
      features: ['Photos of Edo-period books', '286 hentaigana', 'Look up by drawing', 'Scored writing'],
    },
    {
      slug: 'qraft',
      name: 'QRaft',
      tagline: 'QR codes that never expire, and never fool you',
      description: 'Scan and create QR codes in your browser. No redirect server, so codes never expire; passwords never leave your device; scanned links are checked for scams',
      image: '/images/products/qraft-v2.webp',
      features: ['Never expires', 'Scam check', 'Verified on creation', '4-language Wi-Fi poster'],
      externalUrl: 'https://qraft.adalabtech.com',
    },
    {
      slug: 'puzzme',
      name: 'PuzzMe',
      tagline: 'Turn Photos into Puzzles',
      description: 'A web app that turns your photos into sliding and jigsaw puzzles. No sign-up, plays right in the browser',
      image: '/images/products/puzzme-v4.webp',
      features: ['Sliding', 'Jigsaw', '4 difficulty levels', 'Achievements'],
      externalUrl: 'https://puzzme.adalabtech.com',
    },
    {
      slug: 'boolshoot',
      name: 'BoolShoot',
      tagline: 'Absorb the bullet hell, fire it back',
      description: 'A bullet-hell action game in the browser: an absorb field turns enemy bullets into energy for skills you fire back. Six ships, two bosses and an upgrade pick on every level-up. Plays on PC and phone with no install',
      image: '/images/products/boolshoot-v2.webp',
      features: ['Absorb bullets', '6 ships', '2 bosses', 'PC & mobile'],
      externalUrl: 'https://boolshoot.adalabtech.com',
    },
  ],
};

// 公開状況（トップの一覧・会社概要と同じ表記にそろえる）
export type ProductStatus = 'live' | 'beta' | 'review' | 'dev';
export const productStatus: Record<string, ProductStatus> = {
  adalabstudy: 'live',
  'adalab-shield': 'beta',
  // 公開時刻（next.config.js）より前のビルドでは「開発中」、後のビルドでは「公開中」
  nanashinokoe: process.env.NEXT_PUBLIC_NANASHINOKOE_LIVE === '1' ? 'live' : 'dev',
  sumio: 'live',
  rem: 'dev',
  navi: 'dev',
  potsu: 'dev',
  kuzushiji: 'dev',
  qraft: 'live',
  puzzme: 'live',
  boolshoot: 'live',
};
