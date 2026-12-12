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
      lastUpdated: '最終更新日: 2026年12月11日',
      sections: [
        {
          title: '収集する情報',
          content: 'お問い合わせフォームから送信されたメールアドレスや名前を収集することがあります。これらはお問い合わせへの返信にのみ使用します。',
        },
        {
          title: 'アクセス解析',
          content: '当サイトではアクセス状況の把握に Google Analytics（GA4）を使用しています。GA4 は Cookie を使ってアクセスを計測しますが、氏名や連絡先などの個人を特定する情報は取得しません。計測はブラウザの設定や Google のオプトアウト機能で無効化できます。',
        },
        {
          title: '各サービスでのデータ',
          content: '• Rem bot: Discordサーバー内のコマンド使用履歴を一時保存（サーバー退出時に削除）\n• ブラウザ拡張機能: すべてのデータはローカル保存、外部送信なし（Sumio で自分のAPIキーを設定した場合を除く。下記「Sumio プライバシーポリシー」参照）\n• モバイルアプリ（Navi）: 下記「Navi プライバシーポリシー」をご参照ください',
        },
        {
          title: '第三者への提供',
          content: '法令に基づく場合を除き、個人情報を第三者に提供することはありません。',
        },
        {
          title: 'お問い合わせ',
          content: 'プライバシーに関するご質問は info.adalabtech@gmail.com までお気軽にどうぞ。',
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
          content: '• SYSTEM_ALERT_WINDOW: カーソルとトラックパッドをオーバーレイ表示するために必要\n• ユーザー補助サービス: タップ・スクロール等のジェスチャー実行に必要\n• INTERNET: 広告表示およびGoogle Play課金通信に使用\n\n個人データの送信には使用しません。',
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
      lastUpdated: 'Last Updated: December 11, 2026',
      sections: [
        {
          title: 'Information We Collect',
          content: 'We may collect your email address and name when you use our contact form. This is only used to respond to your inquiry.',
        },
        {
          title: 'Analytics',
          content: 'This site uses Google Analytics (GA4) to understand traffic. GA4 uses cookies to measure visits but does not collect personally identifiable information such as your name or contact details. You can opt out via your browser settings or Google\'s opt-out tools.',
        },
        {
          title: 'Data in Our Services',
          content: '• Rem bot: Temporarily stores command usage history within Discord servers (deleted when bot leaves)\n• Browser extensions: All data stored locally, nothing sent externally (except when you add your own API key in Sumio; see "Sumio Privacy Policy" below)\n• Mobile apps (Navi): See "Navi Privacy Policy" section below',
        },
        {
          title: 'Third-Party Sharing',
          content: 'We do not share personal information with third parties, except as required by law.',
        },
        {
          title: 'Contact',
          content: 'Privacy questions? Email us at info.adalabtech@gmail.com.',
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
          content: '• SYSTEM_ALERT_WINDOW: Required to display cursor and trackpad as overlay\n• Accessibility Service: Required for tap, scroll, and gesture execution\n• INTERNET: Used for ad display and Google Play Billing\n\nNo personal data is transmitted.',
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
      <div className="min-h-screen bg-background">
        <PageHeader eyebrow="Legal" en="Privacy" label={t.title} sub={t.lastUpdated} />

        <div className="container mx-auto px-4 pt-12 pb-16 max-w-4xl">


        {/* Content */}
        <div className="space-y-10">
          {t.sections.map((section, index) => (
            <section key={index} className="border-t border-foreground/15 pt-6">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight mb-4">
                {section.title}
              </h2>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                {section.content}
              </p>
            </section>
          ))}
        </div>

        {/* Sumio Privacy Policy */}
        <div id="sumio" className="mt-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 holographic-text">
            {t.sumioTitle}
          </h2>
          <div className="space-y-10">
            {t.sumioSections.map((section, index) => (
              <section key={index} className="border-t border-foreground/15 pt-6">
                <h3 className="text-xl md:text-2xl font-bold tracking-tight mb-4">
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
          <h2 className="text-3xl md:text-4xl font-bold mb-8 holographic-text">
            {t.naviTitle}
          </h2>
          <div className="space-y-10">
            {t.naviSections.map((section, index) => (
              <section key={index} className="border-t border-foreground/15 pt-6">
                <h3 className="text-xl md:text-2xl font-bold tracking-tight mb-4">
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
      </div>
      <Footer />
    </>
  );
}
