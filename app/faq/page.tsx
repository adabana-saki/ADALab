'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { FAQStructuredData } from '@/components/FAQStructuredData';
import { FAQAnswer } from '@/components/FAQAnswer';
import { faqData, faqAnswerToText } from '@/lib/faq';

const content = {
  ja: {
    title: 'よくある質問',
    subtitle:
      'ADA Lab のアプリやゲームについて、よく聞かれることをまとめました。',
  },
  en: {
    title: 'FAQ',
    subtitle: 'Common questions about the ADA Lab apps and games.',
  },
};

export default function FAQPage() {
  const { language } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const faqs = faqData[language];
  const t = content[language];

  return (
    <>
      <FAQStructuredData
        faqs={faqs.map((f) => ({
          question: f.question,
          answer: faqAnswerToText(f.answer),
        }))}
      />
      <Navigation />
      <div className="min-h-screen bg-background pt-16">
        {/* Background effects */}
        <div className="fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/5 via-transparent to-neon-purple/5" />
          <div className="scanlines opacity-10" />
        </div>

        <div className="container mx-auto max-w-4xl px-4 py-16">
          {/* Back button */}
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-neon-cyan transition-colors hover:text-neon-purple"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>{language === 'ja' ? 'ホームに戻る' : 'Back to Home'}</span>
          </Link>

          {/* Title */}
          <h1 className="holographic-text mb-4 text-4xl font-bold md:text-5xl">
            {t.title}
          </h1>
          <p className="mb-12 text-muted-foreground">{t.subtitle}</p>

          {/* FAQ Accordion */}
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={faq.id}
                className="glass overflow-hidden rounded-xl border border-border"
              >
                <button
                  onClick={() =>
                    setOpenIndex(openIndex === index ? null : index)
                  }
                  aria-expanded={openIndex === index}
                  className="flex w-full items-center justify-between gap-4 p-6 text-left transition-colors hover:bg-white/5"
                >
                  <span className="text-lg font-semibold">{faq.question}</span>
                  <motion.div
                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="h-5 w-5 flex-shrink-0 text-neon-cyan" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border/50 px-6 pb-6 pt-4">
                        <FAQAnswer answer={faq.answer} language={language} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="glass mt-16 rounded-xl border border-border p-8 text-center">
            <h2 className="holographic-text mb-4 text-2xl font-bold">
              {language === 'ja'
                ? 'ここにない質問は'
                : 'Still have a question?'}
            </h2>
            <p className="mb-6 text-muted-foreground">
              {language === 'ja'
                ? '気軽に聞いてください。一人で対応しているので、返信まで数日かかることがあります。'
                : 'Feel free to reach out. As a solo developer, replies may take a few days.'}
            </p>
            <Link
              href="/#contact"
              className="inline-block rounded-lg bg-gradient-to-r from-neon-cyan to-neon-purple px-8 py-3 font-semibold transition-transform hover:scale-105"
            >
              {language === 'ja' ? '問い合わせる' : 'Get in touch'}
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
