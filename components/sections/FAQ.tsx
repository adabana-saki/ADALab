'use client';

import { SectionHeading } from '@/components/design/SectionHeading';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';

// シンプルなマークダウンをHTMLに変換（静的コンテンツ専用）
function parseMarkdown(text: string): string {
  // HTMLエンティティをエスケープ
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped
    // 太字 **text**
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // リスト項目 - text
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    // 番号リスト 1. text
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
}

const faqsData = {
  ja: [
    {
      id: '1',
      question: 'ADA Lab はどんなことをしていますか？',
      answer:
        'ADA Lab は、お客様のご依頼に沿ったサービス開発と、自分たちが作りたいサービスづくりを自由に行っている開発ラボ（組織）です。\n\nあわせて、AI 駆動開発・AI が自律的に運用する SNS 戦略の研究・3D モデリングなど、幅広い分野 × AI を追求しています。',
    },
    {
      id: '2',
      question: 'adalab focus は無料で使えますか？',
      answer:
        'はい、無料で使えます。ブラウザからそのまま使えるアプリ（PWA）で、study.adalabtech.com から始められます。',
    },
    {
      id: '3',
      question: 'PC とスマホでデータは同期できますか？',
      answer:
        'はい。Google ログインをすると、TODO・ポモドーロ・学習記録などが PC とスマホで自動同期します。',
    },
    {
      id: '4',
      question: 'アカウントやデータを削除したいときは？',
      answer:
        'アプリ内の設定から削除できます。うまくいかないときは info.adalabtech@gmail.com までご連絡ください。',
    },
    {
      id: '5',
      question: '開発の依頼はできますか？',
      answer:
        '可能です。遠慮なくご相談ください。このページ下のお問い合わせフォーム、メール（info.adalabtech@gmail.com）、X（@ADA_Lab_tech）から受け付けています。',
    },
  ],
  en: [
    {
      id: '1',
      question: 'What does ADA Lab do?',
      answer:
        'ADA Lab is a development lab that builds services to match our clients\' requests, and freely builds the services we want to make ourselves.\n\nWe also explore many fields × AI: AI-driven development, research into AI-run social media strategy, 3D modeling and more.',
    },
    {
      id: '2',
      question: 'Is adalab focus free to use?',
      answer:
        'Yes, it\'s free. It\'s a web app (PWA) that runs right in your browser. Get started at study.adalabtech.com.',
    },
    {
      id: '3',
      question: 'Can I sync data between my PC and phone?',
      answer:
        'Yes. Sign in with Google and your to-dos, Pomodoro sessions and study logs sync automatically between PC and phone.',
    },
    {
      id: '4',
      question: 'How do I delete my account or data?',
      answer:
        'You can delete it from the in-app settings. If anything goes wrong, email info.adalabtech@gmail.com.',
    },
    {
      id: '5',
      question: 'Can I commission development work?',
      answer:
        'Yes. Feel free to get in touch through the contact form below, by email (info.adalabtech@gmail.com) or on X (@ADA_Lab_tech).',
    },
  ],
};

const uiContent = {
  ja: {
    subtitle: 'よくあるご質問にお答えします',
    moreQuestions: 'その他のご質問がございましたら、お気軽にお問い合わせください',
    contactUs: 'お問い合わせ →',
    viewAll: 'すべてのFAQを見る',
  },
  en: {
    subtitle: 'Answers to commonly asked questions',
    moreQuestions: 'If you have any other questions, please feel free to contact us',
    contactUs: 'Contact Us →',
    viewAll: 'View All FAQs',
  },
};

interface FAQItemProps {
  faq: typeof faqsData.ja[0];
  index: number;
}

function FAQItem({ faq, index }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.05 * index }}
      className="border-t border-foreground/15 last:border-b"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group w-full py-6 md:py-7 flex items-center gap-5 text-left"
        aria-expanded={isOpen}
      >
        <span className="font-mono text-sm text-primary w-8 shrink-0">Q{index + 1}</span>
        <span className="flex-1 text-lg md:text-xl font-bold leading-snug [word-break:auto-phrase] transition-colors group-hover:text-primary">{faq.question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="text-primary flex-shrink-0" size={20} />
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
            <div className="pb-7 pl-[3.25rem] pr-8">
              <div
                className="max-w-3xl text-base md:text-[17px] text-foreground/80 leading-[1.9] whitespace-pre-line [&_strong]:text-foreground [&_strong]:font-semibold [&_li]:ml-4 [&_li]:list-disc"
                dangerouslySetInnerHTML={{ __html: parseMarkdown(faq.answer) }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function FAQ() {
  const { language } = useLanguage();
  const faqs = faqsData[language];
  const content = uiContent[language];

  return (
    <section id="faq" className="py-20 md:py-28 relative overflow-hidden">
      {/* Background decoration */}

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <SectionHeading index="06" en="FAQ" label={'よくある質問'} sub={content.subtitle} />

        {/* FAQ List */}
        <div>
          {faqs.map((faq, index) => (
            <FAQItem key={faq.id} faq={faq} index={index} />
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="text-base text-foreground/80">{content.moreQuestions}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/faq"
              className="inline-flex items-center gap-3 rounded-full border border-foreground/30 px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background"
            >
              {content.viewAll}
              <ArrowRight size={16} />
            </Link>
            <a
              href="#contact"
              className="inline-flex items-center gap-3 rounded-full bg-foreground px-6 py-3.5 text-sm font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {content.contactUs.replace(' →', '')}
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
