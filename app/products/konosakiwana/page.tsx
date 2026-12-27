'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ProductShots } from '@/components/design/ProductShots';
import { TriangleAlert, Hammer, Footprints, MonitorSmartphone, ArrowLeft, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const PLAY = 'https://konosakiwana.adalab.workers.dev/?f=a1';

const featuresData = {
  ja: [
    { icon: TriangleAlert, title: '看板は、だいたい嘘', description: '「安全確認済みの通路」では床が抜け、「落石の心配はありません」では岩が追いかけてきます。死ぬと、いま踏んだ罠の標識が立ちます。' },
    { icon: Hammer, title: '罠を仕掛けて出せる', description: '床、とげ、ばね、雲、岩などを置いて、自分の部屋を作れます。出せるのは、自分でクリアできた部屋だけです。' },
    { icon: Footprints, title: 'さっきの自分が罠になる', description: '同じ通路を7回通る遊び方。前の回の自分の動きが、次の回の罠になります。' },
    { icon: MonitorSmartphone, title: 'すぐ始まる', description: '登録もインストールもいりません。スマホでもパソコンでも、ブラウザで開けば始まります。' },
  ],
  en: [
    { icon: TriangleAlert, title: 'The signs mostly lie', description: 'The "safety-checked corridor" has a floor that disappears. When you die, a warning sign for that very trap goes up.' },
    { icon: Hammer, title: 'Set your own traps', description: 'Place floors, spikes, springs, clouds and rocks to build a room. You can only publish a room you have cleared yourself.' },
    { icon: Footprints, title: 'Your past self is the trap', description: 'Walk the same corridor seven times. What you did last time becomes the trap this time.' },
    { icon: MonitorSmartphone, title: 'Starts right away', description: 'No account and no install. It runs in the browser on phones and computers.' },
  ],
};

const faqsData = {
  ja: [
    { q: '無料で遊べますか？', a: 'はい。無料で、登録もいりません。リンクを開くと、そのまま遊べます。' },
    { q: 'スマホでも遊べますか？', a: 'はい。スマホでもパソコンでも、ブラウザだけで遊べます。' },
    { q: '自分の部屋はだれでも出せますか？', a: 'はい。ただし、自分でクリアできた部屋だけです。出られない部屋が並ばないようにするためです。' },
    { q: '「この先ワナあり」とは、どんなゲームですか？', a: '罠だらけの部屋から脱出する、初見殺しの2Dアクションゲームです。知らない人が作った部屋に挑んだり、自分の部屋に挑んでもらったりできます。' },
  ],
  en: [
    { q: 'Is it free?', a: 'Yes. It is free and needs no account. Open the link and play.' },
    { q: 'Does it work on phones?', a: 'Yes. It runs in the browser on phones and computers.' },
    { q: 'Can anyone publish a room?', a: 'Yes, as long as you have cleared the room yourself.' },
    { q: 'What kind of game is it?', a: 'A 2D action game about escaping rooms full of traps you cannot see coming. Rooms are made by other players, and you can make your own.' },
  ],
};

export default function KonosakiwanaPage() {
  const { language } = useLanguage();
  const features = featuresData[language];
  const faqs = faqsData[language];

  const content = {
    ja: {
      backToProducts: '製品一覧に戻る',
      tagline: '罠だらけの部屋を作り合い、脱出し合うブラウザゲーム',
      store: '遊んでみる（無料）',
      featuresTitle: 'どんなゲームか',
      faqTitle: 'よくある質問',
    },
    en: {
      backToProducts: 'Back to Products',
      tagline: 'Build rooms full of traps, and escape the ones others built',
      store: 'Play for free',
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
                  src="/images/products/konosakiwana.webp"
                  alt="この先ワナあり"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <h1 className="text-[32px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">この先ワナあり</h1>
              <p className="text-base md:text-lg leading-[1.85] text-muted-foreground mb-8">
                {content[language].tagline}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={PLAY}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  {content[language].store}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <ProductShots slug="konosakiwana" language={language} />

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

            {language === 'ja' && (
              <section className="mb-16">
                <h2 className="text-xl font-semibold mb-6">作っているときの話</h2>
                <p className="text-sm leading-[1.9] text-muted-foreground">
                  部屋の名前や、謝りに出てくる作者のことは、<Link href="/blog" className="text-primary underline underline-offset-2">ブログの「制作日記」</Link>に書いています。
                </p>
              </section>
            )}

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
