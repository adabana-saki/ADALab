// 制作事例（/works）のデータ。
// ここに書く数字・事実は、各リポジトリの仕様書・ブログ記事・Search Console で確かめられるものだけにする。

export interface WorkDecision {
  title: string;
  body: string;
  /** 本文を図にしたもの（scripts/generate-work-figures.mjs で作る） */
  figures?: WorkShot[];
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
  aiFigure?: WorkShot;
  links: WorkLink[];
  /** 一覧・トップ・事例の先頭に出す代表の画像（16:10） */
  cover: WorkShot;
  /** 先頭の画像のほかに見せる画面 */
  shots: WorkShot[];
  architecture: ArchColumn[];
}

/** 解説図（幅560の SVG） */
function fig(name: string, height: number, alt: string, caption: string): WorkShot {
  return { src: `/images/works/fig-${name}.svg`, width: 560, height, alt, caption };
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
        figures: [fig('nanashinokoe-data', 305, 'ナナシノコエが保存しないもの（音声・生年月日・会話後のチャット）と、使うもの（18歳以上の自己申告・年代）をまとめた図', '保存しないものと、使うもの')],
      },
      {
        title: '性別・地域での絞り込みを入れない',
        body: '出会い目的の利用を呼び込まないため、性別や地域の表示・絞り込み、相手の評価やランキングは作らないと決めました。代わりに、話し続けたいときだけ2人とも延長すると名前・年代が見える仕組みにしています。',
        figures: [fig('nanashinokoe-extend', 386, 'ナナシノコエの会話の流れ図。2人とも延長を押したときだけ名前・ID・年代が見え、押さなければ何も見えないまま会話が終わる', '2人とも延長したときだけ、お互いが見える')],
      },
      {
        title: 'Cloudflare 中心・無料枠優先・止められる設計',
        body: 'マッチングと部屋の状態は Durable Objects、音声は Realtime SFU、永続データは D1。費用が利用者数に比例して膨らまないよう、上限の8割で警告を出すコストガードを入れ、混んだときに機能を絞って動き続ける縮退モードも設計しました。',
      },
      {
        title: '自動化してよい処分の範囲を決めた',
        body: '自動でやってよいのは、同時接続の上限・最長48時間のクールダウン・明らかなスパムの保留まで。永久停止は人の確認を必須にし、処分には理由・期限・異議申立ての方法を必ず添える方針です。',
        figures: [fig('nanashinokoe-sanctions', 305, '自動でしてよい処分（同時接続の上限・最長48時間のクールダウン・明らかなスパムの保留）と、人の確認が必須の処分（永久停止）を分けた図', '自動でする処分と、人が確かめる処分')],
      },
    ],
    challenges: [
      {
        title: '放置した部屋が約10秒で消える',
        body: 'Durable Objects の WebSocket Hibernation で、静かな部屋がメモリから追い出されていました。ping と「半開き」接続の見張りで直し、待ち時間を入れたテストで再発を防いでいます。',
        figures: [fig('nanashinokoe-room', 322, 'Durable Objects の部屋が約10秒でメモリから追い出されて消えていた流れと、ping と接続の見張りで部屋が残るようになった流れを比べた図', '直す前と直した後')],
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
    aiFigure: fig('ai-review', 362, '自分が決めたことを AI が実装し、実装の会話を持たない別の AI がレビューし、テストと CI を見て自分で本番に出す流れの図', '実装とレビューを別の AI に分ける'),
    links: [
      { label: 'ナナシノコエを開く', href: 'https://nanashinokoe.jp' },
      { label: '製品ページ', href: '/products/nanashinokoe' },
      { label: 'Durable Objects で部屋が消える原因と対策', href: '/blog/durable-objects-websocket-room-lost' },
      { label: 'Playwright で2人同時操作の E2E', href: '/blog/playwright-multi-user-e2e' },
      { label: '画像のリサイズ（EXIF・HEIC 対応）', href: '/blog/browser-image-resize-exif-heic' },
    ],
    cover: { src: '/images/works/cover-nanashinokoe.webp', alt: 'ナナシノコエの PC とスマホの画面。「名前を出さずに、少しだけ話す」の見出しと「はじめる」ボタン', width: 1280, height: 800, caption: 'PC とスマホのトップ画面。最初に見えるのは「はじめる」だけにして、迷わせない' },
    shots: [
      { src: '/images/works/nanashinokoe-mobile.webp', alt: 'ナナシノコエのスマホ画面。「はじめる」ボタンと、18歳以上限定・1対1で話す・名前は出ないという説明', width: 600, height: 1298, caption: 'スマホでもブラウザだけで使える' },
      { src: '/images/works/nanashinokoe-share.webp', alt: '「どのナナシで話す？」の文字のまわりに、いろいろな顔のキャラクターが並んだナナシノコエの画像', width: 1200, height: 630, caption: 'リンクを共有したときに出る画像' },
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
        figures: [fig('focus-outbox', 338, 'Outbox パターンの同期の流れ図。画面の操作を IndexedDB に書き、変更を outbox に積んで、サーバーの D1 を通してほかの端末へ同期する', '端末に書いてから、順番に送る')],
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
        figures: [fig('focus-sync', 322, '画面ごとに API を呼ぶ同期は途中で切れると一部だけ反映され、Outbox にまとめた同期は残りを後で順番に送れることを比べた図', '途中で通信が切れたときの違い')],
      },
      {
        title: 'ブロックを JavaScript ではなくネットワーク層で',
        body: 'ページを開いてから消す方式では一瞬見えてしまうため、declarativeNetRequest でページ読み込みの前に止める方式にしました。',
        figures: [fig('focus-block', 322, 'JavaScript で消す方式はページが一瞬見え、declarativeNetRequest はページを読み込む前に止まることを比べた図', '止めるタイミングの違い')],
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
    cover: { src: '/images/works/cover-adalab-focus.webp', alt: 'adalab focus の PC のトップ画面と、スマホのポモドーロ画面（25:00 のタイマー）', width: 1280, height: 800, caption: 'PC のトップ画面と、スマホのポモドーロ' },
    shots: [
      { src: '/images/works/focus-lp.webp', alt: 'adalab focus のスマホのトップ画面。FOCUS. TRACK. LEVEL UP. の見出しと Google でログインのボタン', width: 600, height: 1298, caption: 'スマホのトップ画面' },
      { src: '/images/works/focus-pomodoro.webp', alt: 'adalab focus のポモドーロ画面。25:00 のタイマーと開始ボタン', width: 600, height: 1298, caption: 'ポモドーロ。オフラインでも動き、記録は後で同期' },
      { src: '/images/works/shield-store.webp', alt: '拡張機能 adalab shield のストア用画像', width: 1280, height: 800, caption: '連携する拡張機能 adalab shield（集中中は誘惑サイトをブロック）' },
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
        figures: [fig('sumio-local', 322, '以前の構成（ページの本文を運営者のプロキシから Gemini API へ送る）と、v3.0 からの構成（サイドパネルから Chrome 内蔵 AI へ渡し端末の中で処理する）を比べた図', 'v3.0 での構成の変化')],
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
        figures: [fig('sumio-split', 306, '長いページを入力上限に合わせて分割し、部分ごとに要約してから1つにまとめ直す流れの図', '長いページは分けて要約し、まとめ直す')],
      },
      {
        title: '内蔵 AI が使えない PC',
        body: '対応していない環境向けに、AI を使わない抽出型の簡易要約を用意し、API キーを持っている人向けの逃げ道も残しています。',
        figures: [fig('sumio-fallback', 386, 'Chrome 内蔵 AI が使える PC では内蔵 AI で要約し、使えない PC では簡易要約に切り替えて理由と直し方を案内する分かれ道の図', '使えない PC でも止まらない')],
      },
      {
        title: '「なぜ使えないのか」が分からない',
        body: '内蔵 AI は Chrome のバージョン、メモリや CPU、空き容量などの条件がそろわないと動きません。使えない理由を画面で診断し、当てはまる直し方だけを案内する仕組みを v3.2 で足しました。',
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
    cover: { src: '/images/works/sumio-sidepanel.webp', alt: 'このサイトの LazyVim の記事を開き、右のサイドパネルで Sumio が要点を5つの箇条書きで要約している画面', width: 1340, height: 859, caption: 'このサイトの記事を、サイドパネルで要約したところ。内蔵 AI がない PC だったので、AI を使わない簡易要約（抽出型）で動いている' },
    shots: [],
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
  {
    slug: 'rem-bot',
    name: 'Rem Bot',
    catch: 'Discord の多機能 Bot と、ブロックをつないで自動化を組めるブラウザの管理画面を、無料枠の中で一人で作り続けている',
    description:
      'Discord の多機能 Bot「Rem Bot」の制作事例。リマインダーや投票などの機能に加え、ブロックをつないで自動化を組めるワークフロー機能と WebUI 管理画面を、Python と React で作りました。無料枠で動かすための設計と、自動化機能の安全対策をまとめています。',
    period: '2025年9月〜（開発を継続中）',
    role: '企画・設計・実装・運用を一人で担当（AI と分担して開発）',
    status: '開発中',
    stack: [
      'Python 3.11',
      'discord.py',
      'FastAPI',
      'asyncpg + PostgreSQL',
      'React 18 + Vite',
      'React Flow（ワークフローエディタ）',
      'Docker（Railway）',
      'pytest',
    ],
    problem:
      'Discord サーバーを運営していると、リマインダー、投票、読み上げ、入退室のお知らせなど、細かな用事がいくつも出てきます。用途ごとに別々の Bot を入れると、権限も設定画面もばらばらになります。ひとつの Bot にまとめ、設定はコマンドを覚えなくてもブラウザから触れるようにしたいと考えて作り始めました。',
    decisions: [
      {
        title: 'Bot と管理画面を1つのサービスで、無料枠に収める',
        body: 'Bot と WebUI（FastAPI）を同じプロセスで動かし、ホスティングは Railway、DB は Neon の無料枠にしています。DB の接続プールは Bot 用と管理画面用に分けて最小1・最大3に絞り、よく読む設定はサーバーごとの LRU キャッシュに置いて、少ないメモリでも動くようにしました。',
      },
      {
        title: '管理者権限を求めない',
        body: '招待するときに「管理者（Administrator）」の権限を要求しない方針にしています。機能ごとに必要な権限だけを選んでもらう形にしました。',
      },
      {
        title: '自動化機能は「できること」より「止まること」を先に決めた',
        body: 'ワークフローは、1回の実行を30秒・100ステップまで、変数は10KBまで、ブロックは50個まで、実行は1時間あたりの上限つきにしています。外部への HTTP リクエストは、宛先を名前解決してから社内向けのアドレスを拒否し（SSRF 対策）、リダイレクトは追いません。任意の Python を動かせるブロックは、安全に保てないと判断して機能ごと削除しました。',
        figures: [
          fig('rembot-limits', 296, 'Rem Bot のワークフローの上限。1回の実行は30秒・100ステップまで、変数は10KBまで、ブロックは50個まで', 'ワークフローにかけている上限'),
          fig('rembot-ssrf', 386, '外部への HTTP リクエストの前に宛先を名前解決し、社内向けのアドレスなら拒否、そうでなければリダイレクトを追わずに送る分かれ道の図', '外部へ送る前の確認（SSRF 対策）'),
        ],
      },
    ],
    challenges: [
      {
        title: 'コマンドを足すたびに一覧がずれる',
        body: 'ヘルプや管理画面に出すコマンド一覧を、コードから自動で書き出すスクリプトにし、実際のコマンドと一覧が一致しているかをテストで確かめるようにしました。',
        figures: [fig('rembot-commands', 306, 'コマンドのコードから一覧を自動で書き出し、テストで一致を確かめて、ヘルプと管理画面に出す流れの図', '一覧はコードから作る')],
      },
      {
        title: '実機でしか出ない不具合',
        body: 'テストが通っても、実際の Discord サーバーで動かすと出る不具合がありました。実機で一通り触って見つけたものを、まとめて直しています。',
      },
    ],
    facts: [
      '機能は16のまとまり（リマインダー・投票・読み上げ・ゲーム・スパム対策・監査ログなど）',
      'ワークフローのきっかけは5種類（予定の時刻、Discord の出来事、Bot の出来事、RSS、外部からの Webhook）',
      'テストファイル67本、テスト関数は約1,000件（pytest）',
      '2025年9月から1,300回以上のコミット',
    ],
    aiUsage:
      '実装の多くは AI（Claude Code）と進めています。リポジトリに作業の決まりを書いた指示ファイルを置き、テストとリンターを通すことを前提にしています。ワークフローの安全対策も AI に監査させましたが、どこまで制限するか、任意コードのブロックを捨てるかは、自分で使い方を考えて決めました。',
    links: [{ label: '製品ページ', href: '/products/rem' }],
    cover: { src: '/images/works/rembot-workflow.webp', alt: '管理画面のワークフローエディタ。左にブロックの一覧、右に「!checkin コマンド → 前回のチェックインを読む → 日付で分岐 → ポイントを加算して保存 → 完了メッセージ」とつながったブロックの図', width: 1280, height: 800, caption: 'ワークフローエディタ。テンプレートの「毎日チェックイン」を開いたところ（画面は手元で組み立てた見本のデータ）' },
    shots: [],
    architecture: [
      { title: 'Discord', nodes: [{ label: 'サーバーの出来事', sub: '参加・発言・VC・リアクション' }, { label: 'スラッシュコマンド' }] },
      {
        title: 'Rem Bot（1つのサービス）',
        nodes: [
          { label: 'discord.py の Cog', sub: '16の機能のまとまり' },
          { label: 'ワークフロー実行エンジン', sub: '時間・ステップ・回数の上限つき', highlight: true },
          { label: 'FastAPI の管理 API', sub: 'Discord ログイン・ページごとの権限' },
        ],
      },
      { title: '保存と画面', nodes: [{ label: 'PostgreSQL', sub: 'Neon の無料枠' }, { label: 'React の管理画面', sub: 'ワークフローエディタ' }] },
    ],
  },
  {
    slug: 'qraft',
    name: 'QRaft',
    catch: '読み取りも作成も端末の中だけで行う、広告ゼロ・登録なしの QR コードアプリ',
    description:
      'QR コードアプリ「QRaft」の制作事例。サーバーに何も送らない設計を CSP でブラウザに守らせ、読み取った QR を信用しない作り、作った QR をその場で読み直す確認などをまとめました。',
    period: '2025年11月〜（2026年12月 v1 公開）',
    role: '企画・設計・実装・公開を一人で担当',
    status: '公開中（Web アプリ）',
    stack: ['Next.js 16（静的書き出し）', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'PWA（Service Worker）', 'jsPDF', 'Cloudflare Pages'],
    problem:
      '無料の QR 作成サイトには、あとから「有料プランにしないと使えない」と止まるもの、Wi-Fi のパスワードをサーバーに送ってしまうもの、作ったのに読めないものがあります。QR コード詐欺も増えています。お店の人でも安心して使える QR アプリを、余計なものを足さずに作ろうと考えました。',
    decisions: [
      {
        title: '通信しないことを、ブラウザに守らせる',
        body: '読み取りも作成もすべてブラウザの中で行い、Content-Security-Policy でページ自身以外への通信を禁止しています。「送っていません」と書くだけでなく、送れない作りにしました。解析タグや広告も入れていません。',
        figures: [fig('qraft-local', 279, 'QRaft が端末の中ですること（QR の読み取り・作成・履歴の保存）と、外に送らないもの（読み取った中身・Wi-Fi のパスワード・解析や広告のタグ）をまとめた図', '端末の中ですることと、外に送らないもの')],
      },
      {
        title: '読み取った中身は、他人が作ったものとして扱う',
        body: '開く URL は http と https だけにし、なりすましに見えるドメイン・短縮 URL・IP アドレスなどは開く前に警告します。メールや電話のリンクは、読み取った文字列をそのまま使わず、解析した値から組み立て直しています。',
      },
      {
        title: 'ネイティブ版をやめて、Web に一本化',
        body: '以前はデスクトップ（Electron）とスマホ（React Native）版も持っていましたが、三つを同じ品質で保つのは一人では無理だと判断し、PWA の Web アプリに絞りました。ホーム画面に追加でき、一度開けばオフラインでも動きます。',
      },
    ],
    challenges: [
      {
        title: 'デザインした QR が読めない',
        body: '色や形を変えると読めなくなることがあるので、作った直後に端末の中で読み直し、中身が入力どおりなら「読み取り確認済み」と表示するようにしました。',
        figures: [fig('qraft-verify', 306, 'QR を作った直後に端末の中で読み直し、中身が入力と同じなら「読み取り確認済み」と表示する流れの図', '作ったその場で読み直す')],
      },
      {
        title: 'PDF に日本語が出ない',
        body: '印刷用 PDF を作る jsPDF は、そのままでは日本語を描けません。フォントを丸ごと積むと重くなるので、日本語の部分だけを画像にして描く方法をとりました。',
      },
      {
        title: '履歴に Wi-Fi のパスワードが残る',
        body: '履歴は端末の中だけに保存し、保存する前に Wi-Fi のパスワードを取り除きます。以前の形式で残っていた履歴も、読み込むときに新しい形に直しています。',
      },
    ],
    facts: [
      'サーバーへの送信・解析タグ・広告なし（CSP の connect-src を自分自身だけに制限）',
      'Wi-Fi の案内ポスターを4か国語（日本語・英語・中国語・韓国語）で PDF に',
      'CSV から Wi-Fi の QR を最大100件まとめて作成',
    ],
    aiUsage:
      '実装は AI と進めました。外部への通信をしない、読み取った中身を信用しない、といった決まりは指示ファイルに書いて守らせています。何を作らないか（広告・アカウント・ネイティブ版）を決めたのは自分です。',
    links: [
      { label: 'QRaft を開く', href: 'https://qraft.adalabtech.com' },
      { label: '製品ページ', href: '/products/qraft' },
    ],
    cover: { src: '/images/works/cover-qraft.webp', alt: 'QRaft の3つの画面。ホーム、Wi-Fi の QR を作ったところ、あやしい URL の警告', width: 1280, height: 800, caption: 'ホーム・作成・読み取りの画面' },
    shots: [
      { src: '/images/works/qraft-home.webp', alt: 'QRaft のホーム画面。カメラと画像で読み取るボタン、期限切れしない・パスワードを送らない・読み取り確認つき・QR 詐欺をチェックの4つの特徴、作成メニュー', width: 600, height: 1298, caption: 'ホーム画面（スマホ）' },
      { src: '/images/works/qraft-wifi.webp', alt: 'Wi-Fi の QR コードを作った画面。QR の下に「読み取り確認済み（中身が入力どおりに読めました）」と表示され、PNG・SVG・印刷用 PDF の保存ボタンがある', width: 600, height: 1298, caption: 'Wi-Fi の QR を作った直後。端末内で読み直して確認している' },
      { src: '/images/works/qraft-warning.webp', alt: '読み取った QR の URL が数字のアドレスだったときに、「安全チェック：詐欺サイトの可能性があります」と理由つきで警告している QRaft の画面', width: 1008, height: 756, caption: 'あやしい URL は、開く前に理由つきで警告する（見本の URL で撮影）' },
    ],
    architecture: [
      { title: 'ブラウザ（端末の中だけ）', nodes: [{ label: 'カメラ・画像・貼り付け', sub: '読み取り' }, { label: '入力フォーム', sub: '作成' }] },
      {
        title: '処理',
        nodes: [
          { label: '解析と安全チェック', sub: 'URL のなりすまし・短縮 URL を警告', highlight: true },
          { label: '作成と読み直し確認' },
          { label: '印刷用 PDF', sub: '日本語は画像にして描く' },
        ],
      },
      { title: '保存', nodes: [{ label: '端末の履歴', sub: 'Wi-Fi のパスワードは保存しない' }, { label: 'CSP', sub: '外への通信を禁止' }] },
    ],
  },
];

/** その事例のページに出る画像をすべて返す（画像サイトマップ・構造化データ用） */
export function getWorkImages(work: Work): string[] {
  const inText = [...work.decisions, ...work.challenges].flatMap((d) => d.figures ?? []);
  const all = [work.cover, ...work.shots, ...inText, work.aiFigure];
  return [...new Set(all.flatMap((x) => (x ? [x.src] : [])))];
}

export function getWork(slug: string): Work | undefined {
  return works.find((w) => w.slug === slug);
}
