'use client';

import { SectionHeading } from '@/components/design/SectionHeading';
import { motion } from 'framer-motion';
import { Megaphone, Wrench, AlertTriangle, Info, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { getLatestNews, type NewsType } from '@/lib/news';

const newsTypeConfig: Record<NewsType, { icon: typeof Megaphone; color: string; bgColor: string; label: Record<'ja' | 'en', string> }> = {
  announcement: {
    icon: Megaphone,
    color: 'text-muted-foreground',
    bgColor: 'bg-neon-cyan/20',
    label: { ja: 'お知らせ', en: 'Announcement' }
  },
  maintenance: {
    icon: Wrench,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/20',
    label: { ja: 'メンテナンス', en: 'Maintenance' }
  },
  important: {
    icon: AlertTriangle,
    color: 'text-red-400',
    bgColor: 'bg-red-400/20',
    label: { ja: '重要', en: 'Important' }
  },
  info: {
    icon: Info,
    color: 'text-blue-400',
    bgColor: 'bg-blue-400/20',
    label: { ja: '情報', en: 'Info' }
  },
};

const content = {
  ja: {
    title: 'News',
    subtitle: 'ADA Lab の最新情報。',
    viewAll: 'すべてのお知らせへ',
  },
  en: {
    title: 'News',
    subtitle: 'Latest Updates',
    viewAll: 'View all news',
  },
};

export function News() {
  const { language } = useLanguage();
  const news = getLatestNews(language, 3);
  const t = content[language];

  return (
    <section id="news" className="py-20 md:py-28 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <SectionHeading index="05" en="News" label={'お知らせ'} sub={t.subtitle} />

        {/* News List */}
        <ul className="border-b border-foreground/15">
          {news.map((item, index) => {
            const config = newsTypeConfig[item.type];
            return (
              <motion.li
                key={index}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.05 * index }}
                className="grid gap-2 border-t border-foreground/15 py-7 md:grid-cols-[8.5rem_8rem_1fr] md:gap-6 md:py-9"
              >
                <span className="font-mono text-sm tabular-nums text-muted-foreground">{item.date.replaceAll('-', '.')}</span>
                <span className={`font-mono text-sm ${config.color}`}>{config.label[language]}</span>
                <div className="min-w-0">
                  <h3 className="text-lg md:text-2xl font-bold leading-snug">{item.title}</h3>
                  <p className="mt-2 max-w-[44em] text-[15px] md:text-base leading-[1.9] text-foreground/75 line-clamp-3">{item.content}</p>
                </div>
              </motion.li>
            );
          })}
        </ul>

        {/* View All Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10 flex justify-end"
        >
          <Link
            href="/news"
            className="group inline-flex items-center gap-4 rounded-full border border-foreground/30 px-7 py-4 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background"
          >
            {t.viewAll}
            <ArrowUpRight size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
