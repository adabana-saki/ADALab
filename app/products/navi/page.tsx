'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ProductShots } from '@/components/design/ProductShots';
import { Hand, Zap, Layout, Settings, ArrowLeft, Smartphone, CreditCard } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const featuresData = {
  ja: [
    {
      icon: Hand,
      title: 'トラックパッド操作',
      description: '画面下部をトラックパッドにして直感的にカーソル操作。片手でも画面全体を操作できます。',
    },
    {
      icon: Zap,
      title: 'タップ＆スクロール',
      description: 'カーソル位置でのタップ、スクロールモードで上下左右に快適スクロール。',
    },
    {
      icon: Layout,
      title: 'アプリプロファイル',
      description: 'アプリごとにカスタム設定を保存し、自動で切り替え。使い方に合わせた最適化を。',
    },
    {
      icon: Settings,
      title: '37種のアクション',
      description: '戻る、ホーム、通知、スクリーンショットなど37種のアクションをジェスチャーで実行。',
    },
  ],
  en: [
    {
      icon: Hand,
      title: 'Trackpad Control',
      description: 'Turn the bottom of your screen into a trackpad for intuitive cursor control. Reach the entire screen with one hand.',
    },
    {
      icon: Zap,
      title: 'Tap & Scroll',
      description: 'Tap at cursor position, scroll mode for smooth directional scrolling.',
    },
    {
      icon: Layout,
      title: 'App Profiles',
      description: 'Save custom settings per app with automatic switching. Optimized for your workflow.',
    },
    {
      icon: Settings,
      title: '37 Actions',
      description: 'Execute 37 actions like Back, Home, Notifications, Screenshot and more via gestures.',
    },
  ],
};

const faqsData = {
  ja: [
    {
      q: '対応デバイスは？',
      a: 'Android 8.0以上のデバイスに対応しています。',
    },
    {
      q: 'アクセシビリティサービスって何？',
      a: 'Naviはアクセシビリティサービスを使って画面上にカーソルを表示し、タップやスクロールを実行します。初回起動時に設定画面から有効にしてください。',
    },
    {
      q: '無料で使えますか？',
      a: '基本機能は無料です。Premium（¥490・買い切り）で広告非表示・全37アクション解放など、すべての機能をご利用いただけます。',
    },
  ],
  en: [
    {
      q: 'What devices are supported?',
      a: 'Supports devices with Android 8.0 or higher.',
    },
    {
      q: 'What is the Accessibility Service?',
      a: 'Navi uses the Accessibility Service to display a cursor on screen and perform taps and scrolls. Enable it in your device settings on first launch.',
    },
    {
      q: 'Is it free to use?',
      a: 'Basic features are free. Premium (¥490, one-time purchase) unlocks ad-free experience, all 37 actions, and full functionality.',
    },
  ],
};

export default function NaviPage() {
  const { language } = useLanguage();
  const features = featuresData[language];
  const faqs = faqsData[language];

  const content = {
    ja: {
      backToProducts: '製品一覧に戻る',
      tagline: '片手操作トラックパッド',
      googlePlay: 'Google Play で公開準備中',
      privacyPolicy: 'プライバシーポリシー',
      featuresTitle: '機能',
      infoTitle: '製品情報',
      faqTitle: 'よくある質問',
      os: '対応OS',
      osValue: 'Android 8.0+',
      price: '価格',
      priceValue: '基本無料 / Premium ¥490（買い切り）',
    },
    en: {
      backToProducts: 'Back to Products',
      tagline: 'One-handed Trackpad',
      googlePlay: 'Coming soon to Google Play',
      privacyPolicy: 'Privacy Policy',
      featuresTitle: 'Features',
      infoTitle: 'Product Info',
      faqTitle: 'FAQ',
      os: 'Supported OS',
      osValue: 'Android 8.0+',
      price: 'Price',
      priceValue: 'Free / Premium ¥490 (one-time)',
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
                  src="/images/products/navi-v2.webp"
                  alt="Navi"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <h1 className="text-[32px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">Navi</h1>
              <p className="text-base md:text-lg leading-[1.85] text-muted-foreground mb-8">
                {content[language].tagline}
              </p>
              <div className="flex flex-wrap gap-3">
                {/* TODO: Play Store公開後に Google Play へのリンクに戻す */}
                <span className="inline-flex items-center gap-2 h-10 px-4 rounded-btn border border-dashed border-line-strong text-sm text-muted-foreground">
                  {content[language].googlePlay}
                </span>
                <a
                  href="/privacy#navi"
                  className="btn"
                >
                  {content[language].privacyPolicy}
                </a>
              </div>
            </div>

            <ProductShots slug="navi" language={language} />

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

            {/* Product Info */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{content[language].infoTitle}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="card-i p-6">
                  <Smartphone className="w-5 h-5 text-muted-foreground mb-4" />
                  <h3 className="text-base font-semibold mb-2">{content[language].os}</h3>
                  <p className="text-sm leading-[1.8] text-muted-foreground">{content[language].osValue}</p>
                </div>
                <div className="card-i p-6">
                  <CreditCard className="w-5 h-5 text-muted-foreground mb-4" />
                  <h3 className="text-base font-semibold mb-2">{content[language].price}</h3>
                  <p className="text-sm leading-[1.8] text-muted-foreground">{content[language].priceValue}</p>
                </div>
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
