// 経歴ページ（/career）のデータ。
// 会社名・サービス名・取引先など、勤務先や個人が特定されうる名前は書かない。

/** git log --graph の「枝」。0: 仕事・インターン / 1: 個人開発 / 2: 学校 */
export type Lane = 0 | 1 | 2;

export const laneMeta: Record<Lane, { name: string; branch: string }> = {
  0: { name: '仕事・インターン', branch: 'work' },
  1: { name: '個人開発', branch: 'lab' },
  2: { name: '大学', branch: 'edu' },
};

export interface CareerCommit {
  date: string;
  lane: Lane;
  title: string;
  /** 一行の説明（閉じているときに見える） */
  summary: string;
  /** 開いたときの箇条書き */
  details?: string[];
  /** このとき増えたスキル（diff の + 行） */
  added?: string[];
  tags: string[];
  link?: { label: string; href: string };
  /** 図を出す場合のキー */
  figure?: 'provisioning' | 'campus';
}

export const careerTags = ['AI', 'TypeScript', 'Python', 'Go', 'C#', '認証', 'テスト', '自動化', 'Cloudflare', '語学'] as const;

export const commits: CareerCommit[] = [
  {
    date: '2026-12',
    lane: 1,
    title: 'ナナシノコエを本番公開',
    summary: '匿名の音声通話・チャットを、安全設計と法律の確認をしてから公開。',
    details: [
      'Durable Objects と WebRTC（Realtime SFU）でのリアルタイム通信',
      '実装する AI とレビューする AI を別のセッションに分けた開発の進め方',
      'Playwright で2人同時操作の E2E テスト',
    ],
    added: ['Durable Objects', 'WebRTC', 'Playwright'],
    tags: ['AI', 'TypeScript', 'Cloudflare', 'テスト'],
    link: { label: '制作事例を読む', href: '/works/nanashinokoe' },
  },
  {
    date: '2026-06',
    lane: 1,
    title: 'adalab focus をローカルファーストで作り直し',
    summary: 'オフラインでも動き、PC とスマホで自動同期する学習集中アプリ。運用費は月0円。',
    added: ['IndexedDB（Dexie）', 'Outbox パターン', 'D1'],
    tags: ['TypeScript', 'Cloudflare'],
    link: { label: '制作事例を読む', href: '/works/adalab-focus' },
  },
  {
    date: '2026-02',
    lane: 0,
    title: 'SaaS 企業を退職',
    summary: '個人開発と学習に時間を使うため退職。ここから ADA Lab での開発が本格化。',
    tags: [],
  },
  {
    date: '2025-12',
    lane: 1,
    title: 'adalab shield を OSS で公開',
    summary: '勉強中につい開いてしまうショート動画を、集中している間だけブロックする拡張機能。',
    added: ['Manifest V3', 'declarativeNetRequest'],
    tags: ['TypeScript', 'テスト'],
  },
  {
    date: '2025-11',
    lane: 1,
    title: 'ADA Lab（このサイト）を開設',
    summary: 'プロダクト、技術ブログ、オンライン対戦ゲームをまとめたサイト。',
    added: ['Next.js', 'Cloudflare Pages', 'GitHub Actions'],
    tags: ['TypeScript', 'Cloudflare'],
  },
  {
    date: '2025',
    lane: 2,
    title: '大学を卒業',
    summary: '台湾の大学を卒業。情報・EC とマーケティング・外国語の3つを軸に学んだ。',
    tags: ['語学', 'Python', 'C#', 'AI'],
  },
  {
    date: '2024-12',
    lane: 0,
    title: 'SaaS 企業に入社（SaaS 管理サービスの開発）',
    summary:
      '会社で使う SaaS のアカウントを一か所で管理するサービスの開発チームで、外部 SaaS との連携を担当。',
    details: [
      '十数種類の外部 SaaS の API を調べて連携を実装（初めて触るものばかりで、公式ドキュメントを読み込み、早めに先輩に相談しながら進めた）',
      '入社・異動・退職に合わせたアカウントの自動作成・権限変更・停止・削除（プロビジョニング／デプロビジョニング）',
      'OAuth 2.0 / PKCE と、AWS AssumeRole + External ID によるアカウントをまたぐ認証の調査から実装まで',
      '単体テストとシナリオテストの作成',
      '人事・管理部門の確認作業（反社チェックなど）の自動化と、AI を使った業務の自動化',
      '調べた内容を OpenAPI の仕様書や Wiki に残し、次の人が同じ調査をしなくて済むようにした',
    ],
    added: ['Go', 'AWS（Lambda・S3・IAM）', 'OAuth 2.0 / PKCE', 'OpenAPI', 'GitLab'],
    tags: ['TypeScript', 'Go', 'Python', '認証', 'テスト', '自動化', 'AI'],
    figure: 'provisioning',
  },
  {
    date: '2024-09',
    lane: 0,
    title: 'インターン：ゲーム開発会社',
    summary: 'クイズゲームの新しい出題の仕組みを作り、バグを直した（〜2024-11）。',
    details: ['Unity と C# での機能開発とバグ修正', 'かんばんでのタスク管理とチームでの開発'],
    added: ['C#', 'Unity'],
    tags: ['C#'],
  },
  {
    date: '2024-04',
    lane: 0,
    title: 'インターン：AI 活用のスタートアップ',
    summary: '生成 AI を使ったサービスのデモを作った（〜2024-11）。',
    details: ['AI チャットサービスのデモ作成', '社内資料を読ませて答える RAG チャットボットの試作'],
    added: ['Python', 'LangChain', 'Dify', 'RAG'],
    tags: ['AI', 'Python', 'TypeScript'],
  },
  {
    date: '2021-09',
    lane: 2,
    title: '台湾の大学に入学',
    summary: '授業は英語と中国語。情報・EC とマーケティング・外国語の3つを軸に学ぶ。',
    details: [
      '情報の授業で Python・Java・C# を学び、AI の基礎も学んだ',
      '授業で、写真から野菜を見分けてレシピを提案する AI の Web アプリを作った（TensorFlow・Flask）',
      'EC とマーケティングの授業で、ネットでのものの売り方を学んだ',
      '中国語は日常会話、英語は技術文書の読み書きができる程度',
    ],
    added: ['Python', 'Java', 'C#', 'AI の基礎', 'TensorFlow', '英語', '中国語'],
    tags: ['語学', 'Python', 'C#', 'AI'],
    figure: 'campus',
  },
];

/** スキル × 使った場面。true: しっかり使った / 'light': 軽く使った */
export type Use = true | 'light' | false;
export const skillContexts = ['大学', 'インターン', '業務', '個人開発'] as const;
export const skillMatrix: { skill: string; use: [Use, Use, Use, Use] }[] = [
  { skill: 'TypeScript', use: [false, 'light', true, true] },
  { skill: 'Python', use: [true, true, true, 'light'] },
  { skill: 'Java', use: [true, false, false, false] },
  { skill: 'Go', use: [false, false, true, false] },
  { skill: 'C# / Unity', use: [true, true, false, false] },
  { skill: '認証（OAuth・AWS IAM）', use: [false, false, true, true] },
  { skill: '外部 API 連携', use: [false, 'light', true, true] },
  { skill: 'テスト（単体・E2E）', use: [false, false, true, true] },
  { skill: 'AI（基礎・生成 AI の活用）', use: [true, true, true, true] },
  { skill: 'Cloudflare', use: [false, false, false, true] },
  { skill: 'ドキュメント・技術記事', use: [false, false, true, true] },
  { skill: '英語・中国語', use: [true, false, false, false] },
];
