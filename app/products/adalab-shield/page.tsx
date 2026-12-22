'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ProductShots } from '@/components/design/ProductShots';
import { Focus, BarChart3, Ban, ArrowLeft, Zap, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const featuresData = {
  ja: [
    {
      icon: Zap,
      title: 'adalab focus 連携',
      description: 'study.adalabtech.com のポモドーロと同期。フォーカス中は誘惑サイトを自動ブロック、休憩中は自動解除。ポップアップからタイマー操作やタスク完了も可能。adalab focus の設定で出るコードでペアリングすると、タブを開いていなくてもタイマーに追従します。',
    },
    {
      icon: Ban,
      title: '読み込み前ブロック',
      description: 'ページが表示される前のネットワーク層でブロック。ブロック画面にはフォーカスの残り時間と取組中のタスクが表示されます。',
    },
    {
      icon: Focus,
      title: 'ショート動画・サイトブロック',
      description: 'YouTube Shorts、TikTok、Instagramリールなどをブロック。サイト全体ブロックやカスタムドメインの追加にも対応。',
    },
    {
      icon: BarChart3,
      title: '統計とストリーク',
      description: 'ブロック回数・時間制限・連続達成日数を可視化。ブロック統計は adalab focus の週次レポートにも表示されます。',
    },
  ],
  en: [
    {
      icon: Zap,
      title: 'adalab focus Sync',
      description: 'Syncs with the study.adalabtech.com pomodoro. Sites are auto-blocked during focus and unblocked during breaks. Control the timer and complete tasks from the popup. Pair it with a code from adalab focus settings and it follows the timer even without a tab open.',
    },
    {
      icon: Ban,
      title: 'Pre-load Blocking',
      description: 'Blocks at the network layer before the page renders. The block screen shows your remaining focus time and current task.',
    },
    {
      icon: Focus,
      title: 'Shorts & Site Blocking',
      description: 'Block YouTube Shorts, TikTok, Instagram Reels and more. Full-site blocking and custom domains supported.',
    },
    {
      icon: BarChart3,
      title: 'Stats & Streaks',
      description: 'Visualize block counts, time limits, and streaks. Block statistics also appear in the adalab focus weekly report.',
    },
  ],
};

const faqsData = {
  ja: [
    {
      q: '対応ブラウザは？',
      a: 'Chrome、Firefox、Edgeに対応しています。',
    },
    {
      q: '無料で使えますか？',
      a: 'はい、基本機能はすべて無料でご利用いただけます。',
    },
    {
      q: 'ブロックを一時的に解除できますか？',
      a: 'はい、設定から一時解除が可能です。ただし、解除回数も記録されます。',
    },
    {
      q: 'adalab focus がなくても使えますか？',
      a: 'はい、ショート動画ブロックや時間制限などの機能は単体で利用できます。adalab focus と併用すると、ポモドーロ連動の自動ブロックが有効になります。',
    },
  ],
  en: [
    {
      q: 'Which browsers are supported?',
      a: 'Chrome, Firefox, and Edge are supported.',
    },
    {
      q: 'Is it free to use?',
      a: 'Yes, all basic features are free to use.',
    },
    {
      q: 'Can I temporarily disable blocking?',
      a: 'Yes, you can temporarily disable from settings. However, disable counts are also recorded.',
    },
    {
      q: 'Can I use it without adalab focus?',
      a: 'Yes. Shorts blocking, time limits, and other features work standalone. Pairing with adalab focus enables pomodoro-synced auto blocking.',
    },
  ],
};

export default function AdalabShieldPage() {
  const { language } = useLanguage();
  const features = featuresData[language];
  const faqs = faqsData[language];

  const content = {
    ja: {
      backToProducts: '製品一覧に戻る',
      tagline: 'フォーカス中の誘惑を、仕組みで断つ',
      github: 'GitHub で見る',
      storeSoon: 'ストア版は準備中',
      featuresTitle: '機能',
      faqTitle: 'よくある質問',
    },
    en: {
      backToProducts: 'Back to Products',
      tagline: 'Guard your focus, automatically',
      github: 'View on GitHub',
      storeSoon: 'Store version coming soon',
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
                  src="/images/products/adalab-shield-v3.webp"
                  alt="adalab shield"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <h1 className="text-[32px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">adalab shield</h1>
              <p className="text-base md:text-lg leading-[1.85] text-muted-foreground mb-8">
                {content[language].tagline}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://github.com/adabana-saki/adalab-shield"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  {content[language].github}
                  <ExternalLink className="w-4 h-4" />
                </a>
                <span className="inline-flex items-center gap-2 h-10 px-4 rounded-btn border border-dashed border-line-strong text-sm text-muted-foreground">
                  {content[language].storeSoon}
                </span>
              </div>
            </div>

            <ProductShots slug="adalab-shield" language={language} />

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
