'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ProductShots } from '@/components/design/ProductShots';
import { Clock, CheckSquare, Users, MessageSquare, ArrowLeft, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const featuresData = {
  ja: [
    {
      icon: Clock,
      title: 'リマインダー',
      description: '相対・絶対・日付で時間を指定できるリマインダー。毎日・毎週などの繰り返し設定も可能。',
    },
    {
      icon: CheckSquare,
      title: '投票',
      description: 'カスタム投票を作成・集計。匿名投票や締め切り前のリマインドにも対応。',
    },
    {
      icon: Users,
      title: 'ロール管理',
      description: 'リアクションロールや自動ロール付与など、メンバー管理を簡単に。',
    },
    {
      icon: MessageSquare,
      title: '自動応答',
      description: 'カスタムコマンドや自動返信でサーバーを活性化。',
    },
  ],
  en: [
    {
      icon: Clock,
      title: 'Reminders',
      description: 'Set reminders by relative time, clock time or date. Supports daily, weekly and custom recurrence.',
    },
    {
      icon: CheckSquare,
      title: 'Polls',
      description: 'Create and tally custom polls, with anonymous voting and deadline reminders.',
    },
    {
      icon: Users,
      title: 'Role Management',
      description: 'Easily manage members with reaction roles and auto role assignment.',
    },
    {
      icon: MessageSquare,
      title: 'Auto Response',
      description: 'Activate your server with custom commands and auto replies.',
    },
  ],
};

const faqsData = {
  ja: [
    {
      q: '無料で使えますか？',
      a: 'はい、基本機能はすべて無料でご利用いただけます。',
    },
    {
      q: 'どうやって導入しますか？',
      a: '「Botを招待」ボタンからDiscordサーバーに追加できます。',
    },
    {
      q: 'サポートはありますか？',
      a: 'Discord サポートサーバーで質問や要望を受け付けています。',
    },
  ],
  en: [
    {
      q: 'Is it free to use?',
      a: 'Yes, all basic features are free to use.',
    },
    {
      q: 'How do I add it?',
      a: 'Click the "Invite Bot" button to add it to your Discord server.',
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
      tagline: 'Discord多機能Bot',
      inviteBot: 'Botを招待',
      supportServer: 'サポートサーバー',
      featuresTitle: '機能',
      faqTitle: 'よくある質問',
    },
    en: {
      backToProducts: 'Back to Products',
      tagline: 'Multi-functional Discord Bot',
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
                  alt="Rem bot"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <h1 className="text-[32px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">Rem bot</h1>
              <p className="text-base md:text-lg leading-[1.85] text-muted-foreground mb-8">
                {content[language].tagline}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://discord.com/oauth2/authorize?client_id=1288117077237248072"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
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
