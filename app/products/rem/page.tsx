'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ProductShots } from '@/components/design/ProductShots';
import { ArrowLeft, Clock, ExternalLink, ShieldCheck, Table2, Ticket, Volume2, Workflow } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

// Rem Bot の公式サイト（www.rem-bot.com）に載っている機能だけを書く
const OFFICIAL = { ja: 'https://www.rem-bot.com/ja', en: 'https://www.rem-bot.com/en' };

const featuresData = {
  ja: [
    {
      icon: ShieldCheck,
      title: '荒らし対策',
      description: '連投やメンションスパムのほか、乗っ取られた人による大量BANやチャンネル削除も見つけて止めます。',
    },
    {
      icon: Ticket,
      title: 'チケット',
      description: 'ボタンを押すと、本人と運営だけが見られる部屋ができます。閉じると、会話はファイルで残ります。',
    },
    {
      icon: Table2,
      title: 'チャンネル権限の見直し',
      description: 'だれがどこを見られるかを表で確かめて、まとめて変更。押す前に、変わるところを全部見せます。',
    },
    {
      icon: Clock,
      title: 'リマインダー・投票・イベント',
      description: '毎日や曜日指定のくり返し、匿名投票、出欠表、参加者の管理まで。',
    },
    {
      icon: Volume2,
      title: '読み上げ',
      description: 'メッセージの言語を見分けて、その言語の声でVCに届けます。',
    },
    {
      icon: Workflow,
      title: 'ワークフロー',
      description: 'RSS・Webhook・スケジュールを画面でつないで、自動化を組めます。コードは要りません。',
    },
  ],
  en: [
    {
      icon: ShieldCheck,
      title: 'Raid protection',
      description: 'Stops message and mention spam, and spots mass bans or channel deletions by a hijacked account.',
    },
    {
      icon: Ticket,
      title: 'Tickets',
      description: 'One button opens a room only the member and your staff can see. The conversation is kept as a file.',
    },
    {
      icon: Table2,
      title: 'Channel permission checks',
      description: 'See who can view what in one table and change it in bulk, with every change shown first.',
    },
    {
      icon: Clock,
      title: 'Reminders, polls and events',
      description: 'Daily or weekday repeats, anonymous polls, availability tables and event sign-ups.',
    },
    {
      icon: Volume2,
      title: 'Text-to-speech',
      description: 'Detects the language of each message and reads it in a matching voice.',
    },
    {
      icon: Workflow,
      title: 'Workflows',
      description: 'Connect RSS, webhooks and schedules on screen to automate your server. No code needed.',
    },
  ],
};

const faqsData = {
  ja: [
    {
      q: '無料で使えますか？',
      a: 'はい。基本の機能は無料です。お金がかかるのは、AIや読み上げなどをたくさん使うサーバーが、自分で有料プランに申し込んだときだけです。',
    },
    {
      q: '管理者権限は必要ですか？',
      a: '求めません。招待するときに求めるのは、実際に使う機能の分の権限だけです。',
    },
    {
      q: '日本語以外でも使えますか？',
      a: 'はい。日本語・英語・スペイン語・ポルトガル語・フランス語・ドイツ語・繁体字中国語の7言語に対応しています。',
    },
    {
      q: 'どうやって導入しますか？',
      a: '公式サイトの「導入する」からDiscordサーバーに追加できます。設定はブラウザの管理画面でできます。',
    },
    {
      q: 'サポートはありますか？',
      a: 'Discord サポートサーバーで質問や要望を受け付けています。',
    },
  ],
  en: [
    {
      q: 'Is it free to use?',
      a: 'Yes. The basic features are free. You only pay if your server uses a lot of things like AI or text-to-speech and you sign up for a paid plan yourself.',
    },
    {
      q: 'Does it need Administrator permission?',
      a: 'No. The invite asks only for the permissions its features actually use.',
    },
    {
      q: 'Which languages does it support?',
      a: 'Seven: Japanese, English, Spanish, Portuguese, French, German and Traditional Chinese.',
    },
    {
      q: 'How do I add it?',
      a: 'Add it from the official site, then set it up in the browser dashboard.',
    },
    {
      q: 'Is there support?',
      a: 'We accept questions and requests on our Discord support server.',
    },
  ],
};

export default function RemPage() {
  const { language } = useLanguage();
  const features = featuresData[language];
  const faqs = faqsData[language];

  const content = {
    ja: {
      backToProducts: '製品一覧に戻る',
      tagline: '荒らし対策もチケットも予定も、ひとつのDiscord Bot',
      official: '公式サイトを見る',
      inviteBot: 'Botを招待',
      supportServer: 'サポートサーバー',
      featuresTitle: '機能',
      faqTitle: 'よくある質問',
    },
    en: {
      backToProducts: 'Back to Products',
      tagline: 'One Discord bot for moderation, tickets and schedules',
      official: 'Visit the official site',
      inviteBot: 'Invite Bot',
      supportServer: 'Support Server',
      featuresTitle: 'Features',
      faqTitle: 'FAQ',
    },
  };

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {content[language].backToProducts}
            </Link>

            {/* Hero */}
            <div className="mb-16 border-b border-border pb-12">
              <div className="icon-frame !w-20 !h-20 md:!w-24 md:!h-24 !rounded-[18px] mb-6">
                <Image
                  src="/images/products/Rembot.webp"
                  alt="Rem Bot"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <h1 className="text-[32px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">Rem Bot</h1>
              <p className="text-base md:text-lg leading-[1.85] text-muted-foreground mb-8">
                {content[language].tagline}
              </p>
              <div className="flex flex-wrap gap-3">
                <a href={OFFICIAL[language]} target="_blank" rel="noopener" className="btn btn-primary">
                  {content[language].official}
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href="https://discord.com/oauth2/authorize?client_id=1288117077237248072"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                >
                  {content[language].inviteBot}
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href="https://discord.gg/qvEHyPJyEN"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                >
                  {content[language].supportServer}
                </a>
              </div>
            </div>

            <ProductShots slug="rem" language={language} />

            {/* Features */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{content[language].featuresTitle}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {features.map((feature) => (
                  <div key={feature.title} className="card-i p-6">
                    <feature.icon className="w-5 h-5 text-muted-foreground mb-4" />
                    <h3 className="text-base font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm leading-[1.8] text-muted-foreground">{feature.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-xl font-semibold mb-6">{content[language].faqTitle}</h2>
              <div className="space-y-3">
                {faqs.map((faq) => (
                  <div key={faq.q} className="card-i p-6">
                    <h3 className="font-semibold mb-2">{faq.q}</h3>
                    <p className="text-sm leading-[1.8] text-muted-foreground">{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
