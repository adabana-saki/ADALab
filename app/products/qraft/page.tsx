'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ProductShots } from '@/components/design/ProductShots';
import { Infinity as InfinityIcon, Wifi, ShieldCheck, BadgeCheck, ArrowLeft, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const featuresData = {
  ja: [
    {
      icon: InfinityIcon,
      title: '期限切れしない',
      description: 'サーバーを経由しないQRなので、あとから有料化や期限切れで使えなくなることがありません。',
    },
    {
      icon: Wifi,
      title: 'Wi-Fiはかざすだけ',
      description: 'パスワードは端末の外に出しません。お店や民泊向けに4か国語の案内ポスター（PDF）も作れます。',
    },
    {
      icon: ShieldCheck,
      title: 'QR詐欺チェック',
      description: '読み取ったURLを開く前に、なりすましドメインや短縮URLなどを端末内でチェックします。',
    },
    {
      icon: BadgeCheck,
      title: '読み取り確認つき',
      description: '作ったQRをその場で読み取り、中身が入力どおりか確かめます。CSVからの一括生成にも対応。',
    },
  ],
  en: [
    {
      icon: InfinityIcon,
      title: 'Never expires',
      description: 'Static QR codes with no redirect server, so they never stop working or get paywalled later.',
    },
    {
      icon: Wifi,
      title: 'Tap-to-join Wi-Fi',
      description: 'Your password never leaves the device. Print a guest poster in Japanese, English, Chinese and Korean.',
    },
    {
      icon: ShieldCheck,
      title: 'QR scam check',
      description: 'Scanned links are checked on-device for lookalike domains, shorteners and more before opening.',
    },
    {
      icon: BadgeCheck,
      title: 'Verified on creation',
      description: 'Each QR code is read back right after you make it to confirm it works. Bulk CSV generation too.',
    },
  ],
};

const faqsData = {
  ja: [
    {
      q: '対応デバイスは？',
      a: 'PC・スマホのブラウザで使えます（qraft.adalabtech.com）。ホーム画面に追加するとアプリのように起動できます。',
    },
    {
      q: '無料で使えますか？',
      a: 'はい、すべての機能を無料で使えます。広告もありません。',
    },
    {
      q: 'どんな種類のQRコードに対応していますか？',
      a: 'URL、テキスト、Wi-Fi、連絡先、位置情報など、主要なQRコード形式すべてに対応しています。',
    },
  ],
  en: [
    {
      q: 'What devices are supported?',
      a: 'It runs in any modern browser on PC or phone (qraft.adalabtech.com). Add it to your home screen to launch it like an app.',
    },
    {
      q: 'Is it free to use?',
      a: 'Yes, every feature is free, with no ads.',
    },
    {
      q: 'What types of QR codes are supported?',
      a: 'All major QR code formats including URL, text, Wi-Fi, contacts, and location.',
    },
  ],
};

export default function QRaftPage() {
  const { language } = useLanguage();
  const features = featuresData[language];
  const faqs = faqsData[language];

  const content = {
    ja: {
      backToProducts: '製品一覧に戻る',
      tagline: '期限切れしない、だまされないQRコード',
      openApp: 'QRaft を開く',
      featuresTitle: '機能',
      faqTitle: 'よくある質問',
    },
    en: {
      backToProducts: 'Back to Products',
      tagline: 'QR codes that never expire, and never fool you',
      openApp: 'Open QRaft',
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
                  src="/images/products/qraft-v2.webp"
                  alt="QRaft"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <h1 className="text-[32px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">QRaft</h1>
              <p className="text-base md:text-lg leading-[1.85] text-muted-foreground mb-8">
                {content[language].tagline}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://qraft.adalabtech.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  {content[language].openApp}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <ProductShots slug="qraft" language={language} />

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
