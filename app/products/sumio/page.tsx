'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ProductShots } from '@/components/design/ProductShots';
import { ShieldCheck, MessageCircleQuestion, Scale, Sparkles, ArrowLeft, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const featuresData = {
  ja: [
    {
      icon: ShieldCheck,
      title: '社外秘の資料でも安心',
      description: 'Chromeに内蔵されたAIがパソコンの中だけで要約。ページの内容は外に送られないので、クラウドのAIに貼れない社内資料にも使えます。登録・料金も不要です。',
    },
    {
      icon: MessageCircleQuestion,
      title: 'ページについて質問',
      description: '「結論は？」「料金は？」など、読んでいるページの内容について質問できます。',
    },
    {
      icon: Scale,
      title: '判例・法律モード',
      description: '判例や条文を【事案】【争点】【結論・判旨】に整理。司法試験・予備試験などの勉強に。',
    },
    {
      icon: Sparkles,
      title: 'クイズとAnkiカード',
      description: '読んだ内容から4択クイズや暗記カードを自動で作成。Ankiにそのまま取り込めます。',
    },
  ],
  en: [
    {
      icon: ShieldCheck,
      title: 'Safe for confidential documents',
      description: 'The AI built into Chrome summarizes on your computer. Page content never leaves your device, so you can use it on internal documents. No account, no cost.',
    },
    {
      icon: MessageCircleQuestion,
      title: 'Ask about the page',
      description: 'Ask follow-up questions like "What is the conclusion?" about the page you are reading.',
    },
    {
      icon: Scale,
      title: 'Law mode',
      description: 'Organizes court decisions and statutes into facts, issues and holding. Built for law study.',
    },
    {
      icon: Sparkles,
      title: 'Quizzes & Anki cards',
      description: 'Turns what you read into quizzes and flashcards you can import straight into Anki.',
    },
  ],
};

const faqsData = {
  ja: [
    {
      q: 'お金やAPIキーは必要ですか？',
      a: '不要です。Chromeに内蔵されたAIを使うので無料で使えます。より高品質にしたい場合だけ、ご自身のOpenAI・Gemini・ClaudeのAPIキーを登録することもできます。',
    },
    {
      q: '内蔵AIが使えないパソコンでは？',
      a: 'ページから重要な文を抜き出す「簡易要約」に自動で切り替わります。こちらもパソコンの中だけで動きます。',
    },
    {
      q: 'データはどこに保存されますか？',
      a: '設定と履歴はブラウザの中にだけ保存されます。Sumioはサーバーを持たず、解析やトラッキングも行いません。',
    },
  ],
  en: [
    {
      q: 'Do I need to pay or bring an API key?',
      a: 'No. Sumio uses the AI built into Chrome for free. Optionally, you can add your own OpenAI, Gemini or Claude key for higher quality.',
    },
    {
      q: 'What if my computer cannot run the built-in AI?',
      a: 'Sumio switches to a basic summary that picks the most important sentences, also entirely on your device.',
    },
    {
      q: 'Where is my data stored?',
      a: 'Settings and history stay in your browser. Sumio has no servers and no analytics or tracking.',
    },
  ],
};

export default function SumioPage() {
  const { language } = useLanguage();
  const features = featuresData[language];
  const faqs = faqsData[language];

  const content = {
    ja: {
      backToProducts: '製品一覧に戻る',
      tagline: '読んでいるページを、パソコンの中のAIで要約',
      store: 'Chrome ウェブストア',
      featuresTitle: '機能',
      faqTitle: 'よくある質問',
    },
    en: {
      backToProducts: 'Back to Products',
      tagline: 'Summarize the page you are reading with on-device AI',
      store: 'Chrome Web Store',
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
                  src="/images/products/Sumio.webp"
                  alt="Sumio"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <h1 className="text-[32px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">Sumio</h1>
              <p className="text-base md:text-lg leading-[1.85] text-muted-foreground mb-8">
                {content[language].tagline}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://chromewebstore.google.com/detail/ljfbbdniaebhmhlalpjlnbkmjhpafpoc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  {content[language].store}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <ProductShots slug="sumio" language={language} />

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
