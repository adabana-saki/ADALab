export interface FAQItem {
  question: string;
  answer: string;
}

/** よくある質問（/faq の表示・構造化データ・llms.txt で共通） */
export const faqData: Record<'ja' | 'en', FAQItem[]> = {
  ja: [
    {
      question: 'ADA Lab はどんなことをしていますか？',
      answer: 'ADA Lab（アダラボ）は Adabana Saki が運営する個人開発ラボです。自分が困ったものを自分で使う形にして、adalab focus・ナナシノコエ・Sumio などを公開しています。\n\n作っている人については「プロフィール」、代表作の設計は「制作事例」にまとめています。',
    },
    {
      question: '今すぐ使えるアプリはどれですか？',
      answer: '学習集中アプリの adalab focus、匿名の音声通話・チャットのナナシノコエ、ページ要約の Chrome 拡張 Sumio、QR コードの QRaft、写真パズルの PuzzMe を公開しています。Navi・おぼえるモールス信号 ポツ・くずし字ドリル（いずれも Android アプリ）は公開準備中です。',
    },
    {
      question: 'adalab focus は無料で使えますか？',
      answer: 'はい、無料で使えます。ブラウザからそのまま使えるアプリ（PWA）で、study.adalabtech.com から始められます。',
    },
    {
      question: 'PC とスマホでデータは同期できますか？',
      answer: 'はい。Google ログインをすると、TODO・ポモドーロ・学習記録などが PC とスマホで自動同期します。',
    },
    {
      question: 'Sumio で要約したページの内容は、外部に送られますか？',
      answer: '標準の設定では送られません。Chrome に内蔵された AI が、パソコンの中だけで要約します。ご自身で OpenAI・Gemini・Claude の API キーを登録したときだけ、そのサービスに内容が送られます。',
    },
    {
      question: 'ゲームは登録なしで遊べますか？',
      answer: 'はい。テトリス・2048・タイピング・リバーシなど8タイトルを、無料・登録なしでブラウザから遊べます。8タイトルとも、3段階の強さの CPU と対戦でき、部屋を作れば友達とオンラインで対戦することもできます。',
    },
    {
      question: 'アカウントやデータを削除したいときは？',
      answer: 'adalab focus は、アプリ内の設定から削除できます。うまくいかないときは info.adalabtech@gmail.com までご連絡ください。',
    },
    {
      question: 'お仕事や開発の相談はできますか？',
      answer: '可能です。遠慮なくご相談ください。トップページのお問い合わせフォーム、メール（info.adalabtech@gmail.com）、X（@adasaki_159tech）から受け付けています。',
    },
  ],
  en: [
    {
      question: 'What does ADA Lab do?',
      answer: 'ADA Lab is the personal development lab run by Adabana Saki. I turn problems I have into tools I use myself, such as adalab focus, Nanashinokoe and Sumio.\n\nSee the Profile page for who I am, and the Case Studies for how the main products were designed.',
    },
    {
      question: 'Which apps can I use right now?',
      answer: 'adalab focus (study and focus app), Nanashinokoe (anonymous voice and text chat, in Japanese), Sumio (a Chrome extension that summarizes pages), QRaft (QR codes) and PuzzMe (photo puzzles) are live. Navi, Potsu and Kuzushiji Drill, all Android apps, are being prepared for release.',
    },
    {
      question: 'Is adalab focus free to use?',
      answer: 'Yes, it\'s free. It\'s a web app (PWA) that runs right in your browser. Get started at study.adalabtech.com.',
    },
    {
      question: 'Can I sync data between my PC and phone?',
      answer: 'Yes. Sign in with Google and your to-dos, Pomodoro sessions and study logs sync automatically between PC and phone.',
    },
    {
      question: 'Does Sumio send the pages I summarize anywhere?',
      answer: 'Not by default. The AI built into Chrome summarizes on your computer. Page content is sent to an outside service only if you add your own OpenAI, Gemini or Claude API key.',
    },
    {
      question: 'Can I play the games without signing up?',
      answer: 'Yes. Eight games, including Tetris, 2048, typing and Reversi, are free and need no account. All eight support online battles, and you can create a room to play with friends.',
    },
    {
      question: 'How do I delete my account or data?',
      answer: 'For adalab focus, you can delete it from the in-app settings. If anything goes wrong, email info.adalabtech@gmail.com.',
    },
    {
      question: 'Can I contact you about work or a project?',
      answer: 'Yes. Feel free to get in touch through the contact form on the home page, by email (info.adalabtech@gmail.com) or on X (@adasaki_159tech).',
    },
  ],
};
