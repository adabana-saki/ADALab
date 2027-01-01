'use client';

import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';

export default function PrivacyPolicyPage() {
  const { language } = useLanguage();

  const content = {
    ja: {
      title: 'プライバシーポリシー',
      lastUpdated: '最終更新日: 2027年1月1日',
      sections: [
        {
          title: '収集する情報',
          content: 'お問い合わせフォームから送信された名前、メールアドレス、お問い合わせの種別と内容を受け取ります。これらはお問い合わせへの対応と返信にのみ使用します。控えは Cloudflare のデータベースに保存し、180日を過ぎたものは、次のお問い合わせを受け付けたときに削除します。運営者への通知は Cloudflare、自動返信と予備の通知は EmailJS を通して送り、Gmail で受け取ります。',
        },
        {
          title: 'アクセス解析',
          content: '当サイトではアクセス状況の把握に Google Analytics（GA4）を使用しています。GA4 は Cookie を使ってアクセスを計測しますが、氏名や連絡先などの個人を特定する情報は取得しません。ゲームのページでは、どのゲームを始めたか、最後まで遊んだか、対戦相手を待った時間なども計測します（ニックネームや点数は送りません）。これとは別に、サイトのゲームと「ダンマクイ」「PuzzMe」では、遊ばれた回数と、その日はじめて遊んだ端末の数を、日付ごとの件数だけで当サイトのサーバーに記録します。だれが遊んだかは記録せず、お使いの端末には最後に遊んだ日付だけを保存します。計測はブラウザの設定や Google のオプトアウト機能で無効化できます。',
        },
        {
          title: '各サービスでのデータ',
          content: '• Rem bot: Discordサーバー内のコマンド使用履歴を一時保存（サーバー退出時に削除）\n• ブラウザ拡張機能: 下記「adalab shield」「Sumio」それぞれのプライバシーポリシーをご参照ください\n• モバイルアプリ（Navi、ポツ、くずし字ドリル）: 下記それぞれのプライバシーポリシーをご参照ください',
        },
        {
          title: '第三者への提供',
          content: '法令に基づく場合を除き、個人情報を第三者に提供することはありません。',
        },
        {
          title: 'お問い合わせ',
          content: 'プライバシーに関するご質問は info.adalabtech@gmail.com までお気軽にどうぞ。',
        },
        {
          title: '運営者の氏名・住所・電話番号',
          content: 'ADA Lab は個人で運営しています。運営者の氏名・住所・電話番号は、info.adalabtech@gmail.com までご請求いただければ、メールで遅滞なくお知らせします。このページで案内しているサービスとアプリに共通です。',
        },
      ],
      shieldTitle: "adalab shield プライバシーポリシー",
      shieldSections: [
        {
          title: "基本方針",
          content: "adalab shield は、ショート動画・SNS・気が散るサイトをブロックする ADA Lab のブラウザ拡張機能です。\n\n• 初期設定では、ADA Lab や第三者のサーバーへの通信を一切しません\n• 解析・広告・トラッキング・クラッシュレポートはありません\n• 閲覧履歴や開いたページの URL は記録も送信もしません（ブロックするかどうかはブラウザの中だけで判定します）",
        },
        {
          title: "端末に保存されるもの",
          content: "設定、ブロック回数、サイトごとの利用時間（初期設定で90日分）、タイマーの状態、ロック用 PIN のハッシュ（PIN そのものは保存しません）を、ブラウザ内（storage.local）にだけ保存します。「クラウドに保存」を押したときだけ、設定のコピーがブラウザの同期ストレージ（storage.sync）に書かれます。アンインストールするとすべて削除されます。",
        },
        {
          title: "adalab study との連携（任意）",
          content: "• study.adalabtech.com のページを開いているときは、ブラウザの中でそのページとタイマーの状態・作業名・ブロック回数をやり取りします（サーバーには送りません）。オプションで無効にできます。\n• 接続コードでアカウントにつないだ場合だけ、study.adalabtech.com のサーバーからタイマーの状態を読み、日ごとのブロック回数（数だけ）を送ります。URL・ページ名・追加したドメイン・閲覧履歴は送りません。\n• 拡張機能の「連携を解除」、または adalab study の「連携デバイス」からいつでも解除できます。",
        },
        {
          title: "権限の利用目的",
          content: "• サイトへのアクセス: ショート動画や指定したサイトを見つけてブロック画面を出すため、adalab study と連携するため\n• declarativeNetRequest: ページを読み込む前にブロックするため\n• storage: 設定と記録をローカルに保存するため\n• alarms: タイマー・時間制限・スケジュールのため\n• notifications: タイマー終了や制限到達を知らせるため",
        },
      ],
      sumioTitle: 'Sumio プライバシーポリシー',
      sumioSections: [
        {
          title: '基本方針',
          content: 'Sumio は、あなたが選んだ Web ページを要約する Chrome 拡張機能です。\n\n• サーバーを持たず、アカウント登録も不要です\n• 解析・広告・トラッキングは一切行いません\n• 初期設定では、要約はすべてパソコンの中で行われ、ページの内容は外部に送られません',
        },
        {
          title: '要約の方法とデータの流れ',
          content: '1. 端末内AI（初期設定）: Chrome に内蔵された AI（Gemini Nano）がパソコンの中で要約・質問への回答・クイズ作成を行います。\n2. 簡易要約: 端末内AIが使えないパソコンでは、文章から大事な文を抜き出す方式でパソコンの中だけで要約します。\n3. 自分の API キー（任意）: OpenAI / Google Gemini / Anthropic Claude の API キーを設定した場合に限り、要約・質問・クイズ・Ankiカード作成・判例の整理をするページの本文と質問文が、ブラウザからそのサービスへ直接送られます。その場合は各サービスのプライバシーポリシーが適用されます。',
        },
        {
          title: '端末に保存されるもの',
          content: '設定、入力した API キー、要約履歴、最近の結果のキャッシュ（最大50件）をブラウザ内（chrome.storage.local）にだけ保存します。履歴とキャッシュは「履歴 > すべて削除」で消せます。Sumio をアンインストールするとすべて削除されます。シークレットウィンドウでは動作しません。',
        },
        {
          title: '権限の利用目的',
          content: '• activeTab / scripting: Sumio を開いた・要約を指示したページの本文を読み取り、要点の場所に印を付けるため（ページは書き換えません）\n• サイトへのアクセス（任意）: Chrome が読み取りを許可しない場合に、ボタンを押したときだけ許可を求めます。許可後も、読み取るのは要約などを指示したときだけです\n• sidePanel: 画面の横に表示するため\n• storage: 設定と履歴をローカルに保存するため\n• contextMenus: 右クリックの「要約」メニューのため',
        },
      ],
      kuzushijiTitle: 'くずし字ドリル プライバシーポリシー',
      kuzushijiSections: [
        {
          title: '基本方針',
          content: 'くずし字ドリルは、使う人の情報を開発者に送りません。',
        },
        {
          title: '端末に残るもの',
          content: '学習の記録だけです。端末のバックアップを使っている場合は、そこにも入ります。アプリを消すと、端末の記録も消えます。',
        },
        {
          title: '書いた字',
          content: '練習や「書いて調べる」で書いた字は、端末の中で見くらべるだけで、保存も送信もしません。',
        },
        {
          title: '手紙を送るとき',
          content: 'くずし字の手紙は、端末の中で画像になります。画像は、自分で選んだアプリにだけ渡り、開発者には届きません。画像は、しばらく端末の一時保存の場所に残ります。',
        },
        {
          title: '購入',
          content: '全部入りの購入は Google Play が行います。支払いの情報を開発者が受け取ることはありません。Google が扱う情報は、Google のプライバシーポリシーに従います。\nhttps://policies.google.com/privacy',
        },
        {
          title: '広告と解析',
          content: '広告も、使い方を調べる仕組みも入れていません。',
        },
      ],
      potsuTitle: 'おぼえるモールス信号 ポツ プライバシーポリシー',
      potsuSections: [
        {
          title: '基本方針',
          content: 'ポツは、モールス信号を学ぶ ADA Lab の Android アプリです。\n\n• 使う人の情報を ADA Lab に送ることはありません\n• アカウント登録は不要です\n• 広告も、使い方を調べる仕組みも入れていません',
        },
        {
          title: '端末に保存されるもの',
          content: '学習の記録、アプリの中で打った名前、設定を端末に保存します。端末のバックアップを使っている場合は、そこにも入ります。アプリを消すと、端末の記録も消えます。',
        },
        {
          title: 'カードを送るとき',
          content: '「きょうのひとこと」と「ひみつの手紙」は、端末の中で画像になります。画像と文は、自分で選んだアプリにだけ渡り、ADA Lab には届きません。画像は、しばらく端末の一時保存の場所に残ります。',
        },
        {
          title: '読み上げ',
          content: '「耳だけの練習」の答えは、端末に入っている読み上げの機能が声にします。渡るのは、アプリが選んだ文字や言葉だけです。',
        },
        {
          title: '購入',
          content: '合格パックの購入は Google Play が行います。支払いの情報を ADA Lab が受け取ることはありません。Google が扱う情報は、Google のプライバシーポリシーに従います。\nhttps://policies.google.com/privacy',
        },
        {
          title: '使う権限',
          content: '• 振動: 信号を手で感じるため\n• 画面の制御: 耳だけの練習中、ポケットの中で画面を消すため\n• 課金と通信: Google Play での購入のため',
        },
      ],
      naviTitle: 'Navi プライバシーポリシー',
      naviSections: [
        {
          title: '基本方針',
          content: 'Naviはユーザーのプライバシーを最優先に設計されたAndroidアプリです。\n\n• アカウント登録不要\n• すべての設定はお客様の端末にローカル保存（Android DataStore使用）\n• Navi 自身は個人データを収集・外部送信しません\n• 無料版の広告配信（Google AdMob）では、下記「広告について」のデータが Google により収集されます',
        },
        {
          title: 'ユーザー補助サービス（アクセシビリティサービス）の使用',
          content: 'Naviは、トラックパッドでのカーソル操作・タップ・スクロールを実現するためにAndroidユーザー補助サービスを使用します。\n\n【使用する内容】\n• トラックパッド領域内のタッチ座標とジェスチャーの検出\n• カーソル位置でのタップ・スクロールのジェスチャー注入（dispatchGesture）\n• 戻る・ホーム・通知などのシステムアクション実行（performGlobalAction）\n• いま前面にあるアプリのパッケージ名の取得（アプリ別プロファイルの自動切り替えのため。保存・外部送信はしません）\n\n【アクセスしない内容】\n• 画面に表示されているコンテンツ\n• 他のアプリで入力されたテキストやパスワード\n• ブラウジング履歴、アプリの使用時間などの使用状況\n• 個人を特定できる情報\n\nすべてのジェスチャー処理は完全に端末上で行われ、外部に送信されることはありません。',
        },
        {
          title: '広告について',
          content: 'Naviの無料版ではGoogle AdMobによるバナー広告およびリワード広告を表示します。広告配信のため、Google AdMob SDK が次の情報を収集し、Google と共有します。\n\n• 広告ID などの端末識別子\n• おおよその位置情報（IPアドレスから推定）\n• クラッシュログ・診断情報（広告の表示状況など）\n• 広告の表示・クリックなどの操作回数\n\n• これらは広告の配信・効果測定・不正防止に使われます\n• 欧州経済領域・英国などでは、広告を表示する前に同意を確認します\n• 広告のパーソナライズは端末の Google 設定（広告IDの削除など）で変更できます\n• プレミアム版（買い切り）では広告は表示されず、上記の収集も行われません\n\nGoogle AdMobのプライバシーポリシー:\nhttps://policies.google.com/privacy',
        },
        {
          title: '購入情報',
          content: 'プレミアム版の購入はGoogle Play課金で処理されます。\n\n• 支払い情報（クレジットカード等）には当方はアクセスできません\n• Google Playから匿名化された購入検証トークンのみ提供されます\n• 購入状態はローカルに保存されます',
        },
        {
          title: '必要な権限',
          content: '• ユーザー補助サービス: カーソルとトラックパッドの画面表示、およびタップ・スクロール等のジェスチャー実行に必要\n• INTERNET: 広告表示およびGoogle Play課金通信に使用\n\n個人データの送信には使用しません。',
        },
        {
          title: 'データの削除',
          content: 'アプリをアンインストールすると、すべてのローカルデータが自動的に削除されます。アプリ内の設定画面からいつでも設定をデフォルトにリセットできます。',
        },
        {
          title: '児童のプライバシー',
          content: 'Naviは13歳未満の児童を対象としていません。13歳未満の児童から故意に情報を収集することはありません。',
        },
        {
          title: '対応法令',
          content: '本ポリシーは以下に準拠しています:\n• 一般データ保護規則（GDPR）\n• カリフォルニア州消費者プライバシー法（CCPA）\n• 個人情報保護法（日本）\n• Google Play Developer Program Policies',
        },
      ],
    },
    en: {
      title: 'Privacy Policy',
      lastUpdated: 'Last Updated: January 1, 2027',
      sections: [
        {
          title: 'Information We Collect',
          content: 'When you use our contact form, we receive your name, email address, inquiry type and message. They are only used to handle and answer your inquiry. A copy is stored in a Cloudflare database; copies older than 180 days are deleted when the next inquiry arrives. Notifications to us are sent through Cloudflare, auto-replies and backup notifications through EmailJS, and we receive them in Gmail.',
        },
        {
          title: 'Analytics',
          content: 'This site uses Google Analytics (GA4) to understand traffic. GA4 uses cookies to measure visits but does not collect personally identifiable information such as your name or contact details. On game pages we also measure events such as which game was started, whether it was finished, and how long players waited for an opponent (nicknames and scores are not sent). Separately, for the games on this site, Danmakui, and PuzzMe, our server keeps daily totals of plays and of devices playing for the first time that day. We do not record who played; your device only stores the date you last played. You can opt out via your browser settings or Google\'s opt-out tools.',
        },
        {
          title: 'Data in Our Services',
          content: '• Rem bot: Temporarily stores command usage history within Discord servers (deleted when bot leaves)\n• Browser extensions: See the "adalab shield" and "Sumio" privacy policies below\n• Mobile apps (Navi, Potsu, Kuzushiji Drill): See their privacy policies below',
        },
        {
          title: 'Third-Party Sharing',
          content: 'We do not share personal information with third parties, except as required by law.',
        },
        {
          title: 'Contact',
          content: 'Privacy questions? Email us at info.adalabtech@gmail.com.',
        },
        {
          title: 'Operator Name, Address and Phone Number',
          content: 'ADA Lab is run by an individual. Email info.adalabtech@gmail.com to request the operator\'s name, address and phone number, and we will send them by email without delay. This applies to every service and app covered on this page.',
        },
      ],
      shieldTitle: "adalab shield Privacy Policy",
      shieldSections: [
        {
          title: "Core Principles",
          content: "adalab shield is an ADA Lab browser extension that blocks short-form videos, social media and other distracting sites.\n\n• By default it makes no network requests to ADA Lab or any third party\n• No analytics, ads, tracking or crash reports\n• Visited URLs and browsing history are never recorded or sent (blocking decisions are made inside your browser)",
        },
        {
          title: "Stored on Your Device",
          content: "Settings, block counts, per-site usage time (90 days by default), timer state and a hash of your lock PIN (never the PIN itself) are kept only in your browser (storage.local). A copy of your settings is written to your browser's sync storage (storage.sync) only when you press \"Save to cloud\". Uninstalling removes everything.",
        },
        {
          title: "adalab study Integration (optional)",
          content: "• While study.adalabtech.com is open, the extension exchanges timer state, the task title and block counts with that page inside your browser (no server involved). You can turn this off in Options.\n• Only if you connect your account with a pairing code, it reads your timer state from the study.adalabtech.com server and sends daily block counts (numbers only). URLs, page titles, added domains and browsing history are never sent.\n• Disconnect at any time in the extension or under \"Linked devices\" in adalab study.",
        },
        {
          title: "Permissions",
          content: "• Site access: detect short-video pages and the sites you add, show the block screen, and link with adalab study\n• declarativeNetRequest: block sites before the page loads\n• storage: keep settings and records locally\n• alarms: timers, time limits and schedules\n• notifications: tell you when a timer ends or a limit is reached",
        },
      ],
      sumioTitle: 'Sumio Privacy Policy',
      sumioSections: [
        {
          title: 'Core Principles',
          content: 'Sumio is a Chrome extension that summarizes the web page you choose.\n\n• No servers and no account\n• No analytics, advertising or tracking\n• By default, summarization happens entirely on your computer and page content never leaves your device',
        },
        {
          title: 'How Summaries Are Made',
          content: '1. On-device AI (default): Chrome\'s built-in AI (Gemini Nano) runs on your computer for summaries, answers and quizzes.\n2. Basic summary: on computers that cannot run the on-device AI, Sumio picks the most important sentences locally.\n3. Your own API key (optional): only if you add an OpenAI / Google Gemini / Anthropic Claude API key, the page text (for summaries, questions, quizzes, Anki cards and case-law outlines) and your question are sent directly from your browser to that provider, under its privacy policy.',
        },
        {
          title: 'Stored on Your Device',
          content: 'Settings, your API key, summary history and a cache of recent results (up to 50) are kept only in the browser (chrome.storage.local). Clear history and cache with "History > Clear all". Uninstalling Sumio removes everything. Sumio does not run in Incognito windows.',
        },
        {
          title: 'Permissions',
          content: '• activeTab / scripting: read the page you open Sumio on or ask it to summarize, and mark where the key points are (the page is not modified)\n• Site access (optional): requested only when you press the button after Chrome refuses to let Sumio read a page; even then a page is read only when you ask\n• sidePanel: show Sumio next to the page\n• storage: keep settings and history locally\n• contextMenus: the right-click "Summarize" menu',
        },
      ],
      kuzushijiTitle: 'Kuzushiji Drill (くずし字ドリル) Privacy Policy',
      kuzushijiSections: [
        {
          title: 'Core Principles',
          content: 'Kuzushiji Drill does not send your information to the developer.',
        },
        {
          title: 'Stored on Your Device',
          content: 'Only your learning progress. It is part of your device backup if you use one. Removing the app removes it from the device.',
        },
        {
          title: 'What You Write',
          content: 'Letters you write for practice or to look them up are only compared on your device. They are neither stored nor sent.',
        },
        {
          title: 'Sharing a Letter',
          content: 'A letter in old script is turned into a picture on your device. The picture goes only to the app you choose, never to the developer. It stays in the app\'s temporary storage for a while.',
        },
        {
          title: 'Purchases',
          content: 'Google Play handles the purchase of the full version. The developer never receives payment details. Google\'s own privacy policy covers what Google handles.\nhttps://policies.google.com/privacy',
        },
        {
          title: 'Ads and Analytics',
          content: 'None.',
        },
      ],
      potsuTitle: 'Potsu: Learn Morse Code Privacy Policy',
      potsuSections: [
        {
          title: 'Core Principles',
          content: 'Potsu is an ADA Lab Android app for learning Morse code.\n\n• It does not send your information to ADA Lab\n• No account is needed\n• No ads and no analytics',
        },
        {
          title: 'Stored on Your Device',
          content: 'Your progress, the name you key in the app, and your settings are kept on your device. They are part of your device backup if you use one. Removing the app removes them from the device.',
        },
        {
          title: 'Sharing Cards',
          content: 'The line of the day and your secret letters are turned into pictures on your device. The picture and its text go only to the app you choose, never to ADA Lab. The picture stays in the app\'s temporary storage for a while.',
        },
        {
          title: 'Spoken Answers',
          content: 'In the ears only practice, the text to speech function of your device says the answers. It only gets the letters and words the app chose.',
        },
        {
          title: 'Purchases',
          content: 'Google Play handles the exam pack. ADA Lab never receives payment details. Google\'s own privacy policy covers what Google handles.\nhttps://policies.google.com/privacy',
        },
        {
          title: 'Permissions',
          content: '• Vibration: so you can feel the signal\n• Screen control: turns the screen off in a pocket during the ears only practice\n• Billing and network: purchases through Google Play',
        },
      ],
      naviTitle: 'Navi Privacy Policy',
      naviSections: [
        {
          title: 'Core Principles',
          content: 'Navi is an Android app designed with user privacy as the top priority.\n\n• No account registration required\n• All settings stored locally on your device (Android DataStore)\n• Navi itself does not collect or transmit personal data\n• In the free version, Google AdMob collects the data described under "Advertising" to serve ads',
        },
        {
          title: 'Accessibility Service Usage',
          content: 'Navi uses the Android Accessibility Service to enable cursor control, tapping, and scrolling via the trackpad.\n\n[What we use]\n• Touch coordinate detection within the trackpad area\n• Gesture injection at cursor position (dispatchGesture)\n• System actions like Back, Home, Notifications (performGlobalAction)\n• The package name of the app in front (to switch per-app profiles automatically; never stored or sent)\n\n[What we do NOT access]\n• Screen content displayed by other apps\n• Text or passwords entered in other apps\n• Browsing history or app usage data such as screen time\n• Personally identifiable information\n\nAll gesture processing is performed entirely on your device and is never transmitted externally.',
        },
        {
          title: 'Advertising',
          content: 'The free version of Navi displays banner and rewarded ads via Google AdMob. To serve ads, the Google AdMob SDK collects the following and shares it with Google:\n\n• Device identifiers such as the advertising ID\n• Approximate location (estimated from IP address)\n• Crash logs and diagnostics (e.g. ad display status)\n• Interaction counts such as ad impressions and clicks\n\n• This is used for ad delivery, measurement, and fraud prevention\n• In the EEA, UK and similar regions, we ask for consent before showing ads\n• You can change ad personalization in your device\'s Google settings (e.g. delete your advertising ID)\n• Premium (one-time purchase) shows no ads and none of the above is collected\n\nGoogle AdMob Privacy Policy:\nhttps://policies.google.com/privacy',
        },
        {
          title: 'Purchase Information',
          content: 'Premium purchases are processed through Google Play Billing.\n\n• We have no access to payment information (credit cards, etc.)\n• Google Play only provides anonymized purchase verification tokens\n• Purchase status is stored locally on your device',
        },
        {
          title: 'Required Permissions',
          content: '• Accessibility Service: Required to display the cursor and trackpad and to perform taps, scrolls and gestures\n• INTERNET: Used for ad display and Google Play Billing\n\nNo personal data is transmitted.',
        },
        {
          title: 'Data Deletion',
          content: 'Uninstalling the app automatically deletes all local data. You can reset settings to default anytime from the app\'s settings screen.',
        },
        {
          title: 'Children\'s Privacy',
          content: 'Navi is not directed at children under 13. We do not knowingly collect information from children under 13.',
        },
        {
          title: 'Legal Compliance',
          content: 'This policy complies with:\n• General Data Protection Regulation (GDPR)\n• California Consumer Privacy Act (CCPA)\n• Act on Protection of Personal Information (Japan)\n• Google Play Developer Program Policies',
        },
      ],
    },
  };

  const t = content[language];

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background">
        <PageHeader eyebrow="Legal" en="Privacy" label={t.title} sub={t.lastUpdated} />

        <div className="container mx-auto px-4 pt-12 pb-16 max-w-4xl">


        {/* Content */}
        <div className="space-y-10">
          {t.sections.map((section, index) => (
            <section key={index} className="border-t border-border pt-6">
              <h2 className="text-xl md:text-2xl font-semibold tracking-tight mb-4">
                {section.title}
              </h2>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {section.content}
              </p>
            </section>
          ))}
        </div>

        {/* adalab shield Privacy Policy */}
        <div id="shield" className="mt-16">
          <h2 className="text-2xl font-semibold mb-6">
            {t.shieldTitle}
          </h2>
          <div className="space-y-10">
            {t.shieldSections.map((section, index) => (
              <section key={index} className="border-t border-border pt-6">
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-4">
                  {section.title}
                </h3>
                <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                  {section.content}
                </p>
              </section>
            ))}
          </div>
        </div>

        {/* Sumio Privacy Policy */}
        <div id="sumio" className="mt-16">
          <h2 className="text-2xl font-semibold mb-6">
            {t.sumioTitle}
          </h2>
          <div className="space-y-10">
            {t.sumioSections.map((section, index) => (
              <section key={index} className="border-t border-border pt-6">
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-4">
                  {section.title}
                </h3>
                <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                  {section.content}
                </p>
              </section>
            ))}
          </div>
        </div>

        {/* Kuzushiji Drill Privacy Policy */}
        <div id="kuzushiji" className="mt-16">
          <h2 className="text-2xl font-semibold mb-6">
            {t.kuzushijiTitle}
          </h2>
          <div className="space-y-10">
            {t.kuzushijiSections.map((section, index) => (
              <section key={index} className="border-t border-border pt-6">
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-4">
                  {section.title}
                </h3>
                <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                  {section.content}
                </p>
              </section>
            ))}
          </div>
        </div>

        {/* Potsu Privacy Policy */}
        <div id="potsu" className="mt-16">
          <h2 className="text-2xl font-semibold mb-6">
            {t.potsuTitle}
          </h2>
          <div className="space-y-10">
            {t.potsuSections.map((section, index) => (
              <section key={index} className="border-t border-border pt-6">
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-4">
                  {section.title}
                </h3>
                <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                  {section.content}
                </p>
              </section>
            ))}
          </div>
        </div>

        {/* Navi Privacy Policy */}
        <div id="navi" className="mt-16">
          <h2 className="text-2xl font-semibold mb-6">
            {t.naviTitle}
          </h2>
          <div className="space-y-10">
            {t.naviSections.map((section, index) => (
              <section key={index} className="border-t border-border pt-6">
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-4">
                  {section.title}
                </h3>
                <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                  {section.content}
                </p>
              </section>
            ))}
          </div>
        </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
