import { BOOLSHOOT } from '@/lib/boolshoot';

export type NewsType = 'announcement' | 'maintenance' | 'important' | 'info';

export interface NewsItem {
  date: string;
  type: NewsType;
  title: string;
  content: string;
}

/**
 * ニュースデータ（一元管理）
 * 新しいニュースは配列の先頭に追加してください
 */
export const newsData: Record<'ja' | 'en', NewsItem[]> = {
  ja: [
    {
      date: '2026-12-28',
      type: 'announcement',
      title: `BoolShoot を、新作「${BOOLSHOOT.name.ja}」に作り直しました`,
      content: `弾幕アクション「BoolShoot」を一から作り直し、「${BOOLSHOOT.name.ja}（${BOOLSHOOT.origin.ja}）」として公開しました。触れている間は弾を吸い、はなすと撃ち返します。図形を育てて融合させると、返る弾の形が変わります。遊べる場所は ${BOOLSHOOT.host} です。以前の BoolShoot の記録とコインは引き継がれません。`,
    },
    {
      date: '2026-12-28',
      type: 'announcement',
      title: 'GitHub プロフィール用の「commit-toybox」「commitfolk」を公開しました',
      content: 'GitHub の名前を入れると自分だけの生き物がトレカになる「commit-toybox」と、1年分の草を世界の14の手仕事で描き直す「commitfolk」を公開しました。どちらも無料のオープンソースで、お試しページなら登録なしですぐ見られます。',
    },
    {
      date: '2026-12-12',
      type: 'announcement',
      title: '「Sumio」が Chrome ウェブストアで公開されました',
      content: 'ページ要約の Chrome 拡張機能「Sumio」の審査が通り、Chrome ウェブストアからインストールできるようになりました。無料で、登録も不要です。インストール方法は製品ページをご覧ください。',
    },
    {
      date: '2026-12-11',
      type: 'announcement',
      title: 'Web アプリ「QRaft」「PuzzMe」を公開しました',
      content: 'QR コードの読み取りと生成をブラウザで行える「QRaft」（qraft.adalabtech.com）と、写真をスライドパズルやジグソーパズルにして遊べる「PuzzMe」（puzzme.adalabtech.com）を公開しました。どちらも登録不要・広告なしで、すぐに使えます。',
    },
    {
      date: '2026-12-11',
      type: 'announcement',
      title: '弾幕アクションゲーム「BoolShoot」を公開しました',
      content: `敵の弾幕を吸収してエネルギーに変え、スキルをクラフトして戦うアクションゲーム「BoolShoot」を公開しました。（追記：現在は新作「${BOOLSHOOT.name.ja}」に置き換わっています）`,
    },
    {
      date: '2026-12-11',
      type: 'announcement',
      title: 'Chrome 拡張機能「Sumio」を公開します',
      content: '読んでいるページをサイドパネルで要約し、内容について質問したり、理解度をクイズで確かめたりできる Chrome 拡張機能「Sumio」を公開します。Chrome 内蔵の AI を使って端末内で処理するため、サーバーやアカウントは不要で無料です。判例・法律モードや Anki カードの書き出しにも対応しています。現在 Chrome ウェブストアで審査中です。詳しくは製品ページをご覧ください。',
    },
    {
      date: '2026-06-12',
      type: 'announcement',
      title: '学習管理アプリ「adalab focus」を公開しました',
      content: 'TODO・ポモドーロタイマー・学習記録・統計・試験カウントダウンを 1 つにまとめた集中管理アプリ「adalab focus」を公開しました。PWA としてスマホにもインストールでき、Google アカウントでログインすると PC とスマホで自動同期、オフラインでも動作します。学習時間のシェア画像生成や、同じ時間に勉強している人が見えるランキングなどコミュニティ機能も搭載しています。study.adalabtech.com からご利用いただけます。',
    },
    {
      date: '2026-06-12',
      type: 'announcement',
      title: '集中ガード拡張機能「adalab shield」v0.2 を公開しました',
      content: 'adalab focus のポモドーロと連携し、フォーカス中は YouTube や TikTok などの誘惑サイトを自動でブロックするブラウザ拡張機能「adalab shield」v0.2 を GitHub で公開しました。休憩中は自動で解除され、ブロック画面にはフォーカスの残り時間と取組中のタスクが表示されます。現在ストア申請を準備中です。',
    },
    {
      date: '2026-03-03',
      type: 'announcement',
      title: 'ミニゲーム「リバーシ」を公開しました',
      content: 'AIと対戦できるリバーシゲームを公開しました。かんたん・ふつう・むずかしいの3つの難易度に加え、実績システムやオンライン対戦機能も搭載しています。',
    },
    {
      date: '2026-01-18',
      type: 'announcement',
      title: 'ミニゲーム「マインスイーパー」を公開しました',
      content: 'クラシックな地雷除去パズルゲーム「マインスイーパー」を公開しました。初級・中級・上級の3難易度に加え、オンライン対戦機能も搭載しています。',
    },
    {
      date: '2025-12-30',
      type: 'announcement',
      title: '全ゲームにオンライン対戦機能を追加しました',
      content: 'Tetris、2048、Snake、Typingの全ゲームでリアルタイムオンライン対戦が可能になりました。クイックマッチで即座にマッチング、またはルームコードで友達と対戦できます。',
    },
    {
      date: '2025-12-30',
      type: 'announcement',
      title: 'ミニゲーム「Snake」「Typing」を公開しました',
      content: 'クラシックなスネークゲームとタイピング速度測定ゲームを公開しました。タイピングは日本語・英語・プログラミング用語モードを搭載しています。',
    },
    {
      date: '2025-12-30',
      type: 'announcement',
      title: 'ミニゲーム「2048」を公開しました',
      content: 'ブラウザで遊べる2048パズルゲームを公開しました。スワイプ操作対応、アンドゥ機能（3回まで）、ベストスコア記録機能を搭載しています。',
    },
    {
      date: '2025-12-30',
      type: 'announcement',
      title: 'テトリスに新機能を多数追加しました',
      content: 'タイムアタックモード（2分間スコアアタック）、キーバインドカスタマイズ、期間別ランキング（今日/今週/今月/全期間）、実績システム、SNS共有機能、プレイ統計ダッシュボードを追加しました。',
    },
    {
      date: '2025-12-21',
      type: 'announcement',
      title: 'カスタムドメイン adalabtech.com に移行しました',
      content: 'SEO対策強化のため、adalabtech.com への移行が完了しました。旧URL（adalab.pages.dev）からは自動的にリダイレクトされます。',
    },
    {
      date: '2025-12-20',
      type: 'announcement',
      title: 'ミニゲーム「テトリス」を公開しました',
      content: 'ブラウザで遊べるクラシックテトリスを公開しました。時間経過による加速、T-Spin、Back-to-Backボーナス、ニックネーム付きランキング機能など、本格的な機能を搭載しています。',
    },
    {
      date: '2025-12-01',
      type: 'announcement',
      title: 'ブログ機能をリリースしました',
      content: '技術ブログ機能を公開しました。Omarchy、Linux、Web開発などの技術情報を発信していきます。',
    },
    {
      date: '2025-11-26',
      type: 'announcement',
      title: 'ADA Lab 公式サイトを公開しました',
      content: 'ADA Labの公式サイトを公開しました。プロダクト情報や技術ブログを発信していきます。',
    },
  ],
  en: [
    {
      date: '2026-12-28',
      type: 'announcement',
      title: `BoolShoot Is Reborn as ${BOOLSHOOT.name.en}`,
      content: `We rebuilt our bullet-hell game "BoolShoot" from scratch and released it as ${BOOLSHOOT.name.en}, from ${BOOLSHOOT.origin.en}. Hold to absorb bullets and release to fire them back; the shapes you grow and fuse change the pattern they return in. Play it at ${BOOLSHOOT.host}. Records and coins from the old BoolShoot do not carry over. The game is in Japanese.`,
    },
    {
      date: '2026-12-28',
      type: 'announcement',
      title: '"commit-toybox" and "commitfolk" for GitHub Profiles Released',
      content: 'We have released "commit-toybox", which hatches a one-of-a-kind trading card from any GitHub name, and "commitfolk", which redraws your year of contributions in 14 crafts from around the world. Both are free and open source, and you can try them without signing up.',
    },
    {
      date: '2026-12-12',
      type: 'announcement',
      title: '"Sumio" Is Now on the Chrome Web Store',
      content: 'Our page-summary Chrome extension "Sumio" has passed review and can now be installed from the Chrome Web Store. It is free and needs no account. See the product page for the install link.',
    },
    {
      date: '2026-12-11',
      type: 'announcement',
      title: 'Web Apps "QRaft" and "PuzzMe" Released',
      content: 'We have released "QRaft" (qraft.adalabtech.com), which scans and creates QR codes right in your browser, and "PuzzMe" (puzzme.adalabtech.com), which turns your photos into sliding and jigsaw puzzles. Both are free to use with no sign-up and no ads.',
    },
    {
      date: '2026-12-11',
      type: 'announcement',
      title: 'Bullet-Hell Action Game "BoolShoot" Released',
      content: `We have released "BoolShoot", an action game where you absorb enemy bullets, turn them into energy, and craft skills to fight back. (Update: it has since been replaced by ${BOOLSHOOT.name.en}.)`,
    },
    {
      date: '2026-12-11',
      type: 'announcement',
      title: 'Introducing the Chrome Extension "Sumio"',
      content: 'We are releasing "Sumio", a Chrome side-panel extension that summarizes the page you are reading, answers questions about it, and quizzes you to check your understanding. It runs on your computer with Chrome\'s built-in AI, so it needs no server or account and is free. It also offers a law mode for case study and Anki card export. It is currently under review on the Chrome Web Store. See the product page for details.',
    },
    {
      date: '2026-06-12',
      type: 'announcement',
      title: 'Study Management App "adalab focus" Released',
      content: 'We have released "adalab focus", a focus management app that combines TODO, Pomodoro timer, study logs, statistics, and exam countdowns in one place. As a PWA it can be installed on smartphones, syncs automatically between PC and mobile with a Google account, and works fully offline. It also features share-card image generation and community features such as a live study ranking. Available at study.adalabtech.com.',
    },
    {
      date: '2026-06-12',
      type: 'announcement',
      title: 'Focus Guard Extension "adalab shield" v0.2 Released',
      content: 'We have released "adalab shield" v0.2 on GitHub, a browser extension that works with the adalab focus Pomodoro to automatically block distracting sites like YouTube and TikTok during focus sessions. Blocking is lifted automatically during breaks, and the block page shows the remaining focus time and your current task. Store submission is in preparation.',
    },
    {
      date: '2026-03-03',
      type: 'announcement',
      title: 'Mini Game "Reversi" Released',
      content: 'We have released a Reversi game where you can play against AI. Features 3 difficulty levels (Easy, Normal, Hard), achievement system, and online battle mode.',
    },
    {
      date: '2026-01-18',
      type: 'announcement',
      title: 'Mini Game "Minesweeper" Released',
      content: 'We have released the classic mine-clearing puzzle game "Minesweeper". Features 3 difficulty levels (Beginner, Intermediate, Expert) and online battle mode.',
    },
    {
      date: '2025-12-30',
      type: 'announcement',
      title: 'Online Battle Mode Added to All Games',
      content: 'Real-time online battles are now available for all games: Tetris, 2048, Snake, and Typing. Use Quick Match for instant matchmaking, or create a room code to play with friends.',
    },
    {
      date: '2025-12-30',
      type: 'announcement',
      title: 'Mini Games "Snake" and "Typing" Released',
      content: 'We have released a classic Snake game and a typing speed test game. Typing features Japanese, English, and programming terminology modes.',
    },
    {
      date: '2025-12-30',
      type: 'announcement',
      title: 'Mini Game "2048" Released',
      content: 'We have released a 2048 puzzle game playable in browser. Features include swipe controls, undo function (up to 3 times), and best score tracking.',
    },
    {
      date: '2025-12-30',
      type: 'announcement',
      title: 'Added Multiple New Features to Tetris',
      content: 'We have added Time Attack mode (2-min score attack), key binding customization, period-based leaderboard (daily/weekly/monthly/all-time), achievement system, SNS sharing, and play statistics dashboard.',
    },
    {
      date: '2025-12-21',
      type: 'announcement',
      title: 'Migrated to Custom Domain adalabtech.com',
      content: 'We have completed the migration to adalabtech.com for better SEO. The old URL (adalab.pages.dev) will automatically redirect.',
    },
    {
      date: '2025-12-20',
      type: 'announcement',
      title: 'Mini Game "Tetris" Released',
      content: 'We have released a classic Tetris game playable in browser. Features include time-based acceleration, T-Spin, Back-to-Back bonuses, and a nickname-based leaderboard.',
    },
    {
      date: '2025-12-01',
      type: 'announcement',
      title: 'Blog Feature Released',
      content: 'We have launched our technical blog. We will share information about Omarchy, Linux, Web development and more.',
    },
    {
      date: '2025-11-26',
      type: 'announcement',
      title: 'ADA Lab Official Site Launched',
      content: 'We have launched the official ADA Lab website. We will share product information and technical blog posts.',
    },
  ],
};

/**
 * 最新のニュースを取得
 */
export function getLatestNews(language: 'ja' | 'en', count: number = 3): NewsItem[] {
  return newsData[language].slice(0, count);
}

/**
 * すべてのニュースを取得
 */
export function getAllNews(language: 'ja' | 'en'): NewsItem[] {
  return newsData[language];
}
