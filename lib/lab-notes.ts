// 製品ページに載せていない、試作・研究・開発中のプロジェクト。
// 状態は正直に書く（動くデモや公開物がないものは「試作」）。
export type LabNoteStatus = 'dev' | 'proto' | 'school';

export interface LabNote {
  name: string;
  status: LabNoteStatus;
  year: string;
  ja: string;
  en: string;
  stack: string;
  href?: string;
}

export const labNotes: LabNote[] = [
  {
    name: 'StudyBot',
    status: 'dev',
    year: '2026',
    ja: 'AI で勉強を続けやすくする Discord Bot。ポモドーロ・学習ログ・XP とレベル、資料の要約やクイズ作成、Web とスマホからも使える。',
    en: 'A Discord bot that helps you keep studying: Pomodoro, study logs, XP and levels, AI summaries and quizzes, with web and mobile access.',
    stack: 'Python · OpenAI · Web / Mobile',
  },
  {
    name: '野菜の画像認識とレシピ提案',
    status: 'school',
    year: '2024',
    ja: '大学で作った AI の Web アプリ。写真から20種類の野菜を見分け、その野菜を使うレシピを提案する。',
    en: 'A university AI project: recognizes 20 kinds of vegetables from a photo and suggests recipes that use them.',
    stack: 'Python · TensorFlow / Keras · Flask',
    href: 'https://github.com/adabana-saki/Vegetable-Recognition-And-Recipe-Recommender',
  },
  {
    name: 'Dedupr',
    status: 'proto',
    year: '2026',
    ja: '写真や動画の重複ファイルを見つけて整理するコマンドラインツール。',
    en: 'A command-line tool that finds and cleans up duplicate photos and videos.',
    stack: 'Python · CLI',
  },
  {
    name: 'VersionNote',
    status: 'proto',
    year: '2025',
    ja: 'Git のように変更の履歴が残る学習ノート。復習のタイミングを計算する間隔反復（SM-2）つき。',
    en: 'Study notes with Git-like version history and SM-2 spaced repetition.',
    stack: 'TypeScript · Markdown',
  },
  {
    name: 'Remember',
    status: 'proto',
    year: '2025',
    ja: '忘れるころに復習を出す、間隔反復の暗記アプリ。',
    en: 'A flashcard app that brings cards back right before you forget them.',
    stack: 'TypeScript · React Native · PostgreSQL',
  },
  {
    name: 'OneDaySNS',
    status: 'proto',
    year: '2025',
    ja: '1日1回しか投稿できない SNS。情報が多すぎて疲れる SNS への、逆の発想の試作。',
    en: 'A social app where you can post only once a day — a counter to information overload.',
    stack: 'TypeScript',
  },
  {
    name: '占星術アプリ',
    status: 'proto',
    year: '2025',
    ja: '天体の位置から出生図を計算し、AI が毎日の読み解きを書く Web アプリ。',
    en: 'Calculates a birth chart from planetary positions and writes a daily reading with AI.',
    stack: 'TypeScript · Express · OpenAI',
  },
  {
    name: 'MorseTrainer',
    status: 'proto',
    year: '2026',
    ja: 'モールス信号を聞いて覚える Android アプリ。',
    en: 'An Android app for learning Morse code by ear.',
    stack: 'Kotlin · Jetpack Compose',
  },
];
