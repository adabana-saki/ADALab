'use client';

import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { FAQStructuredData } from '@/components/FAQStructuredData';

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQPage() {
  const { language } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const content = {
    ja: {
      title: 'よくある質問',
      subtitle: 'ADA Lab の活動や、adalab focus についてよくいただく質問をまとめました。',
      faqs: [
        {
          question: 'ADA Lab はどんなことをしていますか？',
          answer: 'ADA Lab は、お客様のご依頼に沿ったサービス開発と、自分たちが作りたいサービスづくりを自由に行っている開発ラボ（組織）です。\n\nあわせて、AI 駆動開発・AI が自律的に運用する SNS 戦略の研究・3D モデリングなど、幅広い分野 × AI を追求しています。',
        },
        {
          question: 'adalab focus は無料で使えますか？',
          answer: 'はい、無料で使えます。ブラウザからそのまま使えるアプリ（PWA）で、study.adalabtech.com から始められます。',
        },
        {
          question: 'PC とスマホでデータは同期できますか？',
          answer: 'はい。Google ログインをすると、TODO・ポモドーロ・学習記録などが PC とスマホで自動同期します。',
        },
        {
          question: 'アカウントやデータを削除したいときは？',
          answer: 'アプリ内の設定から削除できます。うまくいかないときは info.adalabtech@gmail.com までご連絡ください。',
        },
        {
          question: '開発の依頼はできますか？',
          answer: '可能です。遠慮なくご相談ください。トップページのお問い合わせフォーム、メール（info.adalabtech@gmail.com）、X（@adasaki_159tech）から受け付けています。',
        },
      ] as FAQItem[],
    },
    en: {
      title: 'Frequently Asked Questions',
      subtitle: 'Common questions about ADA Lab and adalab focus.',
      faqs: [
        {
          question: 'What does ADA Lab do?',
          answer: 'ADA Lab is a development lab that builds services to match our clients\' requests, and freely builds the services we want to make ourselves.\n\nWe also explore many fields × AI: AI-driven development, research into AI-run social media strategy, 3D modeling and more.',
        },
        {
          question: 'Is adalab focus free to use?',
          answer: 'Yes, it\'s free. It\'s a web app (PWA) that runs right in your browser. Get started at study.adalabtech.com.',
        },
        {
          question: 'Can I sync data between my PC and phone?',
          answer: 'Yes. Sign in with Google and your to-dos, Pomodoro sessions and study logs sync automatically between PC and phone.',
        },
        {
          question: 'How do I delete my account or data?',
          answer: 'You can delete it from the in-app settings. If anything goes wrong, email info.adalabtech@gmail.com.',
        },
        {
          question: 'Can I commission development work?',
          answer: 'Yes. Feel free to get in touch through the contact form on the home page, by email (info.adalabtech@gmail.com) or on X (@adasaki_159tech).',
        },
      ] as FAQItem[],
    },
  };

  const t = content[language];

  return (
    <>
      <FAQStructuredData faqs={t.faqs} />
      <Navigation />
      <div className="min-h-screen bg-background">
        <PageHeader eyebrow="Help" en="FAQ" label={t.title} sub={t.subtitle} />

        <div className="container mx-auto px-4 pt-12 pb-24">


        {/* FAQ Accordion */}
        <div>
          {t.faqs.map((faq, index) => (
            <div
              key={index}
              className="border-t border-foreground/15 last:border-b"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                aria-expanded={openIndex === index}
                className="group w-full py-6 md:py-7 flex items-center gap-5 text-left"
              >
                <span className="font-mono text-sm text-primary w-8 shrink-0">Q{index + 1}</span>
                <span className="flex-1 text-lg md:text-xl font-bold leading-snug [word-break:auto-phrase] transition-colors group-hover:text-primary">{faq.question}</span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-5 h-5 text-primary flex-shrink-0" />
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
                    <div className="pb-7 pl-[3.25rem] pr-8">
                      <div className="max-w-3xl whitespace-pre-line text-base md:text-[17px] text-foreground/80 leading-[1.9]">{faq.answer}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 flex flex-col gap-6 border-t border-foreground/15 pt-8 md:flex-row md:items-end md:justify-between">
          <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            {language === 'ja' ? 'その他のご質問はこちら' : 'Have More Questions?'}
          </h2>
          <p className="text-foreground/80">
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
      </div>
      <Footer />
    </>
  );
}
