// 制作事例（/works）のデータ。
// ここに書く数字・事実は、各リポジトリの仕様書・ブログ記事・Search Console で確かめられるものだけにする。

export interface WorkDecision {
  title: string;
  body: string;
}

export interface WorkLink {
  label: string;
  href: string;
}

export interface WorkShot {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

/** 構成図の1列。左から右へ流れる */
export interface ArchColumn {
  title: string;
  nodes: { label: string; sub?: string; highlight?: boolean }[];
}

export interface Work {
  slug: string;
  name: string;
  /** 一覧と見出しに出す一文 */
  catch: string;
  /** 検索結果・OGP 用の説明 */
  description: string;
  period: string;
  role: string;
  status: string;
  stack: string[];
  /** なぜ作ったか・解きたかった困りごと */
  problem: string;
  /** 設計で決めたこと（判断とその理由） */
  decisions: WorkDecision[];
  /** つまずいて直したこと */
  challenges: WorkDecision[];
  /** 確かめられる事実・数字 */
  facts: string[];
  /** AI をどう使い、どこを自分で判断したか */
  aiUsage: string;
  links: WorkLink[];
  shots: WorkShot[];
  architecture: ArchColumn[];
}

export const works: Work[] = [
  {
    slug: 'nanashinokoe',
    name: 'ナナシノコエ',
    catch: '18歳以上向けの匿名音声通話・チャットを、安全設計と法務の確認から作って本番運用している',
    description:
      'ブラウザだけで使える匿名の音声通話・チャット「ナナシノコエ」の制作事例。Cloudflare Durable Objects と Realtime SFU でのリアルタイム通信、通報・制限などの安全設計、実装とレビューを分けた AI 開発の進め方をまとめました。',
    period: '2026年12月〜（2026年12月18日 本番公開）',
    role: '企画・仕様・設計・実装・運用を一人で担当（実装とレビューは AI と分担）',
    status: '本番運用中',
    stack: [
      'TypeScript',
      'React 19 + Vite',
      'Hono（Cloudflare Workers）',
      'Durable Objects + WebSocket',
      'Cloudflare Realtime SFU（WebRTC）',
      'D1（SQLite）',
      'Zod',
      'Vitest',
      'Playwright',
      'GitHub Actions',
    ],
    problem:
      '既存のランダム通話サービスは、性別や地域で相手を選ばせて「出会い」の方向に寄りがちです。知らない人と気軽に雑談できる場所を、出会い目的に寄せず、運営の中身を正直に見せる形で作れないかと考えて始めました。匿名で人と人をつなぐサービスなので、機能より先に「何を保存しないか」「困ったときにどう止めるか」を決める必要がありました。',
    decisions: [
      {
        title: '保存しないことを先に決めた',
        body: '音声は保存しない、チャットの文章は会話が終わったら消す、生年月日は入力自体をやめて「18歳以上の自己申告」と年代だけを使う。収集する項目と保存期間はデータ保持の仕様書で管理し、禁止した列がテーブルに入っていないかを CI で毎回確かめています。',
      },
      {
        title: '性別・地域での絞り込みを入れない',
        body: '出会い目的の利用を呼び込まないため、性別や地域の表示・絞り込み、相手の評価やランキングは作らないと決めました。代わりに、話し続けたいときだけ2人とも延長すると名前・年代が見える仕組みにしています。',
      },
      {
        title: 'Cloudflare 中心・無料枠優先・止められる設計',
        body: 'マッチングと部屋の状態は Durable Objects、音声は Realtime SFU、永続データは D1。費用が利用者数に比例して膨らまないよう、上限の8割で警告を出すコストガードを入れ、混んだときに機能を絞って動き続ける縮退モードも設計しました。',
      },
      {
        title: '自動化してよい処分の範囲を決めた',
        body: '自動でやってよいのは、同時接続の上限・最長48時間のクールダウン・明らかなスパムの保留まで。永久停止は人の確認を必須にし、処分には理由・期限・異議申立ての方法を必ず添える方針です。',
      },
    ],
    challenges: [
      {
        title: '放置した部屋が約10秒で消える',
        body: 'Durable Objects の WebSocket Hibernation で、静かな部屋がメモリから追い出されていました。ping と「半開き」接続の見張りで直し、待ち時間を入れたテストで再発を防いでいます。',
      },
      {
        title: '2人同時の操作をテストする',
        body: 'Playwright で2人分のブラウザを同時に動かし、通話・チャット・回線断までを自動テストにしました。偽のメディアデバイスを使い、マイクの音は送らずに確かめています。',
      },
      {
        title: '法律の線引きを確かめてから公開',
        body: '電気通信事業の届出や出会い系サイト規制法との関係を調べ、総合通信局・警察への問い合わせ文を用意してから公開しました。「実装していない安全機能を規約や広告に書かない」も決まりにしています。',
      },
    ],
    facts: [
      'Playwright の E2E テスト 40 ファイル、テストファイル合計 100 以上',
      '仕様の決定を記録した決定メモ 148 項目（日付と判断理由つき）',
      'CI で lint・型検査・単体テスト・禁止列の検査・本番と検証環境の分離チェック・依存関係の監査を実行',
      'X OAuth 2.0（PKCE）とメールの確認番号でログイン。メールアドレスやログイン方法は相手に見えない',
    ],
    aiUsage:
      '実装は Claude Code に任せ、レビューは実装の会話を持たない別の Claude Code セッションが、差分と仕様書とレビュー方針だけを見て行います。AI が自分の PR を自分で承認しない決まりです。どの機能を作るか、何を保存しないか、法務上どこまでやるかといった判断は自分で決め、決定メモに残しています。',
    links: [
      { label: 'ナナシノコエを開く', href: 'https://nanashinokoe.jp' },
      { label: '製品ページ', href: '/products/nanashinokoe' },
      { label: 'Durable Objects で部屋が消える原因と対策', href: '/blog/durable-objects-websocket-room-lost' },
      { label: 'Playwright で2人同時操作の E2E', href: '/blog/playwright-multi-user-e2e' },
      { label: '画像のリサイズ（EXIF・HEIC 対応）', href: '/blog/browser-image-resize-exif-heic' },
    ],
    shots: [
      { src: '/images/works/nanashinokoe-desktop.jpg', alt: 'ナナシノコエのPC画面。「名前を出さずに、少しだけ話す」の見出しと「はじめる」ボタン、左に話す・マイク・ランキングなどのメニュー', width: 1280, height: 800, caption: 'PC のトップ画面。最初に見えるのは「はじめる」だけにして、迷わせない' },
      { src: '/images/works/nanashinokoe-mobile.jpg', alt: 'ナナシノコエのスマホ画面', width: 600, height: 1298, caption: 'スマホでもブラウザだけで使える' },
    ],
    architecture: [
      { title: 'ブラウザ', nodes: [{ label: 'React SPA', sub: 'Vite・React Router' }] },
      { title: 'Cloudflare Workers', nodes: [{ label: 'API（Hono）', sub: '認証・入力の検査（Zod）', highlight: true }] },
      {
        title: '状態とデータ',
        nodes: [
          { label: 'MatchmakerDO', sub: '相手探しの待機列' },
          { label: 'SessionRoomDO', sub: '会話の部屋・延長の判定' },
          { label: 'UserGuardDO', sub: '異常な使い方の検知と段階的な制限' },
          { label: 'D1', sub: '最小限の永続データ' },
        ],
      },
      { title: '音声', nodes: [{ label: 'Realtime SFU', sub: 'WebRTC・音声は保存しない' }] },
    ],
  },
  {
    slug: 'adalab-focus',
    name: 'adalab focus',
    catch: 'オフラインでも止まらず、PC とスマホで自動同期する学習集中アプリを、月額0円で運用している',
    description:
      'TODO・ポモドーロ・学習記録をまとめた PWA「adalab focus」の制作事例。IndexedDB を正にしたローカルファースト設計、Outbox パターンでの同期、ブラウザ拡張 adalab shield との連携をまとめました。',
    period: '2025年〜',
    role: '企画・設計・実装・運用を一人で担当',
    status: '公開中',
    stack: [
      'React 19 + Vite（PWA）',
      'TypeScript',
      'Dexie（IndexedDB）',
      'Cloudflare Pages Functions',
      'D1',
      'ULID',
      'Chrome 拡張（declarativeNetRequest）',
    ],
    problem:
      '勉強中にタイマー・TODO・学習記録の3つのアプリを行き来するのが面倒で、それを1つにまとめたのが始まりです。作る前に「オフラインで完全に動く」「PC とスマホで自動同期する」「運用費は月0円」の3つを条件にしました。オフライン動作はデータを端末に、同期はデータをサーバーに置くことを求めるので、普通に作ると矛盾します。',
    decisions: [
      {
        title: '書き込みは常にローカルへ',
        body: '画面の読み書きはすべて IndexedDB（Dexie）に対して行い、サーバーは同期のためだけに使うローカルファースト設計にしました。通信が切れていても操作は止まりません。',
      },
      {
        title: '同期は Outbox パターンで1本の流れに',
        body: '変更を outbox テーブルに積み、順番にサーバーへ流します。競合は Last-Write-Wins で解決し、削除は論理削除にして端末間の食い違いを防いでいます。ID は端末で作れる ULID にしました。',
      },
      {
        title: 'SSR をやめて静的配信に',
        body: 'ログイン後のデータは端末にあるので、サーバーで描画する利点が小さいと判断しました。静的な PWA と Pages Functions に絞ったことで、費用と構成の両方が小さくなっています。',
      },
      {
        title: '誘惑サイトのブロックは拡張機能に分けた',
        body: 'ブラウザ拡張 adalab shield がタイマーと連動して、集中中だけ SNS などを読み込み前にブロックします。Web アプリとは postMessage でつなぎ、なりすましを前提にメッセージを検証しています。',
      },
    ],
    challenges: [
      {
        title: '素朴な同期は電波の悪い場所で壊れる',
        body: '画面ごとに API を呼ぶ作りだと、途中で切れたときに一部だけ反映されます。流れを Outbox の1本にまとめて解決しました。',
      },
      {
        title: 'ブロックを JavaScript ではなくネットワーク層で',
        body: 'ページを開いてから消す方式では一瞬見えてしまうため、declarativeNetRequest でページ読み込みの前に止める方式にしました。',
      },
    ],
    facts: [
      '公開から現在まで、サーバー費用の請求額は0円（Cloudflare の無料枠内）',
      'Web（PWA）と Android で利用でき、オフラインでも動作',
      'みんなで集中できる自習室と Discord 連携つき',
    ],
    aiUsage:
      '実装は AI と一緒に進めましたが、「オフライン・自動同期・月0円」という条件と、そこから導いたローカルファースト・Outbox・SSR をやめる判断は自分で決めました。設計の理由はブログ記事にまとめています。',
    links: [
      { label: 'adalab focus を開く', href: 'https://study.adalabtech.com' },
      { label: '月額0円の構成のすべて', href: '/blog/adalab-focus-architecture' },
      { label: 'Outbox パターンでのオフライン同期', href: '/blog/offline-first-sync-outbox-pattern' },
      { label: 'Web アプリと拡張機能の連携', href: '/blog/webapp-extension-bridge' },
      { label: 'ポモドーロタイマーの状態設計', href: '/blog/pomodoro-timer-state-design' },
    ],
    shots: [
      { src: '/images/works/focus-lp.jpg', alt: 'adalab focus のスマホのトップ画面。FOCUS. TRACK. LEVEL UP. の見出しと Google でログインのボタン', width: 600, height: 1298, caption: 'スマホのトップ画面' },
      { src: '/images/works/focus-pomodoro.jpg', alt: 'adalab focus のポモドーロ画面。25:00 のタイマーと開始ボタン', width: 600, height: 1298, caption: 'ポモドーロ。オフラインでも動き、記録は後で同期' },
      { src: '/images/works/shield-store.jpg', alt: '拡張機能 adalab shield のストア用画像', width: 1280, height: 800, caption: '連携する拡張機能 adalab shield（集中中は誘惑サイトをブロック）' },
    ],
    architecture: [
      { title: '端末', nodes: [{ label: 'PWA（React）', sub: '画面はローカルだけを読む' }, { label: 'adalab shield', sub: '拡張機能・postMessage で連携' }] },
      { title: '端末の保存先', nodes: [{ label: 'IndexedDB（Dexie）', sub: 'ここが正のデータ', highlight: true }, { label: 'outbox', sub: '送る予定の変更の列' }] },
      { title: 'Cloudflare', nodes: [{ label: 'Pages Functions', sub: '同期 API' }, { label: 'D1', sub: '端末どうしの同期用' }] },
    ],
  },
  {
    slug: 'sumio',
    name: 'Sumio',
    catch: 'API キーもサーバーもいらない、Chrome 内蔵 AI で動くページ要約拡張',
    description:
      'Chrome 拡張「Sumio」の制作事例。運営者の API キーで動かすプロキシをやめ、Chrome 内蔵 AI（Summarizer API・Prompt API）に作り替えた判断と、最小権限のサイドパネル設計をまとめました。',
    period: '2026年12月 Chrome ウェブストア公開（v3 系）',
    role: '企画・設計・実装・ストア公開を一人で担当',
    status: '公開中（Chrome ウェブストア）',
    stack: [
      'Chrome 拡張（Manifest V3）',
      'Side Panel API',
      'Chrome 内蔵 AI（Summarizer API / Prompt API）',
      'JSON Schema による構造化出力',
      'CSS Custom Highlight API',
    ],
    problem:
      '読んでいるページを手早く要約したいが、本文を外部のサーバーに送りたくない場面（社外秘の資料、判例など）もあります。最初は自分の Gemini API キーで動くプロキシを立てていましたが、費用が利用者数に比例し、「誰でも叩ける穴」にもなりかねない構成でした。',
    decisions: [
      {
        title: 'プロキシごと捨てて端末内の AI に',
        body: 'v3.0 で既定の処理を Chrome 内蔵 AI に変えました。本文が端末の外に出ず、運営側の費用もかからず、モデルの提供終了に追いかけられることもなくなりました。',
      },
      {
        title: 'プライバシー表記を実態に合わせた',
        body: '以前、本文を外部 API に送っているのに「ローカル処理」と書いていた時期がありました。気づいた時点で訂正し、構成そのものを表記どおりに変えています。',
      },
      {
        title: 'ポップアップをやめてサイドパネルへ、権限は最小に',
        body: 'ページを見ながら使えるサイドパネルに作り直し、activeTab と任意権限だけで動くようにしました。機能も絞り、ページを書き換えずに CSS Custom Highlight API で印を付けています。',
      },
    ],
    challenges: [
      {
        title: '内蔵 AI の入力上限',
        body: '長いページは上限に合わせて分割して要約し、最後にまとめ直す方式にしました。',
      },
      {
        title: '内蔵 AI が使えない PC',
        body: '対応していない環境向けに、AI を使わない抽出型の簡易要約を用意し、API キーを持っている人向けの逃げ道も残しています。',
      },
    ],
    facts: [
      'Chrome ウェブストアで無料公開、登録不要',
      '判例・法律モード、ページへの質問、Anki カード書き出しに対応',
      '運営者のサーバー・API キーなしで動作',
    ],
    aiUsage:
      'AI を「使う側」としては、端末内 AI の制約（入力上限・対応端末）に合わせた分割や代替の設計を自分で考えました。開発そのものも AI と進めていますが、プロキシをやめる・権限を減らす・機能を削るという判断は、費用とプライバシーを見て自分で決めたものです。',
    links: [
      { label: '製品ページ', href: '/products/sumio' },
      { label: 'Chrome 内蔵 AI でサーバーなしの要約拡張を作る', href: '/blog/sumio-chrome-built-in-ai' },
      { label: 'サイドパネルへの作り直しと権限の削減', href: '/blog/sumio-side-panel-extension' },
      { label: 'Anki 書き出しとストア公開', href: '/blog/sumio-anki-export-and-store-release' },
    ],
    shots: [
      { src: '/images/works/sumio-sidepanel.jpg', alt: 'このサイトの LazyVim の記事を開き、右のサイドパネルで Sumio が要点を5つの箇条書きで要約している画面', width: 1340, height: 859, caption: 'このサイトの記事を、サイドパネルで要約したところ。内蔵 AI がない PC だったので、AI を使わない簡易要約（抽出型）で動いている' },
    ],
    architecture: [
      { title: 'ブラウザ', nodes: [{ label: '読んでいるページ', sub: '本文を取り出す' }] },
      { title: '拡張機能', nodes: [{ label: 'サイドパネル', sub: 'activeTab だけで動く', highlight: true }] },
      {
        title: '要約の処理（端末内）',
        nodes: [
          { label: 'Summarizer API', sub: '長文は分割して要約' },
          { label: 'Prompt API', sub: '質問・クイズ（JSON Schema）' },
          { label: '抽出型の簡易要約', sub: '内蔵 AI がない PC 向け' },
        ],
      },
    ],
  },
];

export function getWork(slug: string): Work | undefined {
  return works.find((w) => w.slug === slug);
}
