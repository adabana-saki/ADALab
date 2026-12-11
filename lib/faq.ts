/**
 * よくある質問。トップページ（先頭の数件）と /faq（全件）の両方がここを読む。
 *
 * answer はブロックの配列: 文字列は段落、配列は箇条書き。
 * 箇条書きの各項目は「見出し: 説明」の形にすると見出し部分が太字になる。
 */
export type FAQBlock = string | string[];

export interface FAQEntry {
  id: string;
  question: string;
  answer: FAQBlock[];
}

/** トップページに出す件数 */
export const HOME_FAQ_COUNT = 4;

export const faqData: Record<'ja' | 'en', FAQEntry[]> = {
  ja: [
    {
      id: 'what',
      question: 'ADA Lab とは？',
      answer: [
        '自分が困ったことを解決するために作ったアプリやゲームを公開している、個人の開発ラボです。会社ではなく、一人で作っています。',
      ],
    },
    {
      id: 'available',
      question: 'いま使えるものは？',
      answer: [
        'どれもブラウザや拡張機能ですぐに使えます。',
        [
          'adalab focus: ポモドーロ・学習記録・試験カウントダウンをまとめた集中管理アプリ（study.adalabtech.com）',
          'adalab shield: フォーカス中に誘惑サイトをブロックするブラウザ拡張',
          'QRaft: QR コードの読み取りと作成（qraft.adalabtech.com）',
          'PuzzMe: 写真をスライドパズルやジグソーパズルにして遊べる（puzzme.adalabtech.com）',
          'ゲーム: BoolShoot（弾幕アクション）のほか、テトリスやリバーシなどを Games ページに置いています',
        ],
        'Chrome 拡張「Sumio」はウェブストアへの申請準備中で、Rem・Navi は開発中です。',
      ],
    },
    {
      id: 'free',
      question: '料金はかかりますか？',
      answer: [
        'いま公開しているものはすべて無料です。将来有料のプランを作ることがあっても、今ある機能を後から有料にすることはしません。',
      ],
    },
    {
      id: 'contact',
      question: '不具合の報告や要望はどこに送ればいい？',
      answer: [
        '一人で対応しているので、即日の返信はできませんが、だいたい 2〜3 日で返します。',
        [
          'X（@ADA_Lab_tech）・Discord: いちばん早く気づけます',
          'メール: info.adalabtech@gmail.com',
        ],
        'もらった要望は、かなりの割合でそのまま取り入れています。',
      ],
    },
    {
      id: 'data',
      question: '入力したデータはどこに保存されますか？',
      answer: [
        'アプリによって違います。',
        [
          'adalab focus: Google でログインして使います。TODO や学習記録は Cloudflare（D1）に保存し、PC とスマホで同期します',
          'QRaft・Sumio: 読み取った内容やページの文章は端末の中で処理し、サーバーには送りません',
          'ゲーム: スコアや進み具合はブラウザ内に保存します',
        ],
      ],
    },
    {
      id: 'offline',
      question: 'adalab focus はオフラインでも使えますか？',
      answer: [
        '使えます。アプリとしてインストールできる Web アプリ（PWA）なので、オフラインのあいだも記録でき、つながったときに自動で同期します。',
      ],
    },
    {
      id: 'delete',
      question: 'アカウントやデータを削除したいときは？',
      answer: [
        'adalab focus は、アプリの設定から削除できます。うまくいかないときは info.adalabtech@gmail.com に連絡してもらえれば、こちらで削除します。',
      ],
    },
    {
      id: 'request',
      question: '開発の依頼はできますか？',
      answer: [
        '基本は自分のプロダクトを作っていますが、余裕があるときは相談に乗れることもあります。About ページの連絡先からどうぞ。',
      ],
    },
  ],
  en: [
    {
      id: 'what',
      question: 'What is ADA Lab?',
      answer: [
        "It's a one-person dev lab where I publish the apps and games I built to solve my own problems. Not a company — just me.",
      ],
    },
    {
      id: 'available',
      question: 'What can I use right now?',
      answer: [
        'All of these run in your browser or as an extension:',
        [
          'adalab focus: a focus app with Pomodoro, a study log and an exam countdown (study.adalabtech.com)',
          'adalab shield: a browser extension that blocks distracting sites during focus sessions',
          'QRaft: scan and create QR codes (qraft.adalabtech.com)',
          'PuzzMe: turn your photos into sliding and jigsaw puzzles (puzzme.adalabtech.com)',
          'Games: BoolShoot (a bullet-hell action game), plus Tetris, Reversi and more on the Games page',
        ],
        'The Chrome extension Sumio is being prepared for the Web Store, and Rem and Navi are still in development.',
      ],
    },
    {
      id: 'free',
      question: 'Does it cost anything?',
      answer: [
        "Everything published today is free. If I ever add a paid plan, I won't move existing features behind it.",
      ],
    },
    {
      id: 'contact',
      question: 'Where do I report a bug or request a feature?',
      answer: [
        "I handle everything myself, so I can't reply the same day, but I usually get back within 2–3 days.",
        [
          'X (@ADA_Lab_tech) or Discord: where I notice things fastest',
          'Email: info.adalabtech@gmail.com',
        ],
        'A good share of the requests I get end up shipped as-is.',
      ],
    },
    {
      id: 'data',
      question: 'Where is my data stored?',
      answer: [
        'It depends on the app.',
        [
          'adalab focus: you sign in with Google, and your TODOs and study log are stored on Cloudflare (D1) and synced between PC and phone',
          'QRaft and Sumio: scanned codes and page text are processed on your device and never sent to a server',
          'Games: scores and progress are saved in your browser',
        ],
      ],
    },
    {
      id: 'offline',
      question: 'Does adalab focus work offline?',
      answer: [
        "Yes. It's an installable web app (PWA), so you can keep logging offline and it syncs once you're back online.",
      ],
    },
    {
      id: 'delete',
      question: 'How do I delete my account or data?',
      answer: [
        "In adalab focus, you can delete it from the app's settings. If that doesn't work, email info.adalabtech@gmail.com and I'll delete it for you.",
      ],
    },
    {
      id: 'request',
      question: 'Can I hire you for development work?',
      answer: [
        'I mostly build my own products, but when I have room I can sometimes help. Reach out through the contact details on the About page.',
      ],
    },
  ],
};

/** 構造化データ用に、回答を1つのプレーンテキストにする */
export function faqAnswerToText(answer: FAQBlock[]): string {
  return answer
    .map((block) =>
      typeof block === 'string'
        ? block
        : block.map((item) => `・${item}`).join('\n')
    )
    .join('\n');
}
