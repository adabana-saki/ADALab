'use client';

import { SectionHeading } from '@/components/design/SectionHeading';
import { motion } from 'framer-motion';
import { Megaphone, Wrench, AlertTriangle, Info, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { getLatestNews, type NewsType } from '@/lib/news';

const newsTypeConfig: Record<NewsType, { icon: typeof Megaphone; color: string; bgColor: string; dot: string; label: Record<'ja' | 'en', string> }> = {
  announcement: {
    icon: Megaphone,
    color: 'text-muted-foreground',
    bgColor: 'bg-surface-2',
    dot: 'bg-subtle',
    label: { ja: 'お知らせ', en: 'Announcement' }
  },
  maintenance: {
    icon: Wrench,
    color: 'text-accent',
    bgColor: 'bg-accent/10',
    dot: 'bg-accent',
    label: { ja: 'メンテナンス', en: 'Maintenance' }
  },
  important: {
    icon: AlertTriangle,
    color: 'text-danger',
    bgColor: 'bg-danger/10',
    dot: 'bg-danger',
    label: { ja: '重要', en: 'Important' }
  },
  info: {
    icon: Info,
    color: 'text-muted-foreground',
    bgColor: 'bg-surface-2',
    dot: 'bg-subtle',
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
    <section id="news" className="py-16 md:py-20 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <SectionHeading index="05" en="News" label={'お知らせ'} sub={t.subtitle} />

        {/* News List */}
        <ul className="border-b border-border">
          {news.map((item, index) => {
            const config = newsTypeConfig[item.type];
            return (
              <motion.li
                key={index}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.2, delay: 0.05 * index }}
                className="grid gap-2 border-t border-border py-5 md:grid-cols-[7rem_7rem_1fr] md:gap-6"
              >
                <span className="font-mono text-[13px] tnum text-muted-foreground">{item.date.slice(0, 10).replaceAll('-', '.')}</span>
                <span className="flex items-center gap-2 font-mono text-[13px] text-muted-foreground"><span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />{config.label[language]}</span>
                <div className="min-w-0">
                  <h3 className="text-base md:text-lg font-semibold leading-snug">{item.title}</h3>
                  <p className="mt-2 max-w-[44em] text-sm leading-[1.8] text-muted-foreground line-clamp-3">{item.content}</p>
                </div>
              </motion.li>
            );
          })}
        </ul>

        {/* View All Link */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.2, delay: 0.2 }}
          className="mt-8 flex justify-end"
        >
          <Link
            href="/news"
            className="btn"
          >
            {t.viewAll}
            <ArrowUpRight size={16} strokeWidth={1.6} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
