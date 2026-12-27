'use client';

import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { FAQStructuredData } from '@/components/FAQStructuredData';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { faqData } from '@/lib/faq';

export default function FAQPage() {
  const { language } = useLanguage();

  const content = {
    ja: {
      title: 'よくある質問',
      subtitle: 'ADA Lab の活動、アプリ、ゲームについてよくいただく質問をまとめました。',
      faqs: faqData.ja,
    },
    en: {
      title: 'Frequently Asked Questions',
      subtitle: 'Common questions about ADA Lab, its apps and games.',
      faqs: faqData.en,
    },
  };

  const t = content[language];

  return (
    <>
      <FAQStructuredData faqs={t.faqs} />
      <BreadcrumbStructuredData items={[{ name: t.title, path: '/faq' }]} />
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background">
        <PageHeader eyebrow="Help" en="FAQ" label={t.title} sub={t.subtitle} />

        <div className="container mx-auto px-4 pt-12 pb-24">


        {/* 答えは閉じていても HTML に入れておく（ページ内検索や、JS を動かさないクローラーでも読めるように） */}
        <div>
          {t.faqs.map((faq, index) => (
            <details key={faq.question} open={index === 0} className="group border-t border-border last:border-b">
              <summary className="flex w-full cursor-pointer list-none items-center gap-5 py-6 text-left md:py-7 [&::-webkit-details-marker]:hidden">
                <span className="w-8 shrink-0 font-mono text-sm text-primary">Q{index + 1}</span>
                <h2 className="flex-1 text-lg font-semibold leading-snug transition-colors [word-break:auto-phrase] group-hover:text-primary md:text-xl">{faq.question}</h2>
                <ChevronDown className="h-5 w-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="pb-7 pl-[3.25rem] pr-8">
                <div className="max-w-3xl whitespace-pre-line text-base leading-[1.9] text-muted-foreground md:text-[17px]">{faq.answer}</div>
              </div>
            </details>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 flex flex-col gap-6 border-t border-border pt-8 md:flex-row md:items-end md:justify-between">
          <div>
          <h2 className="text-2xl font-semibold mb-3">
            {language === 'ja' ? 'その他のご質問はこちら' : 'Have More Questions?'}
          </h2>
          <p className="text-muted-foreground">
            {language === 'ja'
              ? 'お気軽にお問い合わせください。返信までに数日いただくことがあります。'
              : 'Feel free to reach out. Replies may take a few days.'}
          </p>
          </div>
          <Link
            href="/#contact"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-foreground px-7 py-3.5 font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {language === 'ja' ? 'お問い合わせ' : 'Contact Us'}
          </Link>
        </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
