'use client';

import { SectionHeading } from '@/components/design/SectionHeading';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { faqData, HOME_FAQ_COUNT, type FAQEntry } from '@/lib/faq';
import { FAQAnswer } from '@/components/FAQAnswer';

const uiContent = {
  ja: {
    title: 'よくある質問',
    viewAll: 'ほかの質問も見る',
    moreQuestions: 'ここにない質問は、気軽に聞いてください。',
    contactUs: '問い合わせる',
  },
  en: {
    title: 'FAQ',
    viewAll: 'See all questions',
    moreQuestions: "Don't see your question? Just ask.",
    contactUs: 'Get in touch',
  },
};

interface FAQItemProps {
  faq: FAQEntry;
  index: number;
  language: 'ja' | 'en';
}

function FAQItem({ faq, index, language }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.05 * index }}
      className="glass overflow-hidden rounded-lg"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-6 py-5 text-left transition-colors hover:bg-muted/30"
        aria-expanded={isOpen}
      >
        <span className="pr-4 font-semibold">{faq.question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="flex-shrink-0 text-primary" size={20} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5">
              <FAQAnswer answer={faq.answer} language={language} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function FAQ() {
  const { language } = useLanguage();
  const faqs = faqData[language].slice(0, HOME_FAQ_COUNT);
  const content = uiContent[language];

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-muted/20 py-20 md:py-32"
    >
      {/* Background decoration */}
      <div className="absolute bottom-0 right-0 hidden h-96 w-96 rounded-full bg-primary/5 blur-[120px] md:block" />

      <div className="container relative z-10 mx-auto px-4">
        {/* Section Header */}
        <SectionHeading index="06" en="FAQ" label={'よくある質問'} sub={content.subtitle} />
      </div>
    </section>
  );
}
