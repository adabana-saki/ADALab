'use client';

import { PageHeader } from '@/components/design/PageHeader';
import { Navigation } from '@/components/Navigation';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { Footer } from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { getAllNews, type NewsType } from '@/lib/news';

const typeText: Record<NewsType, string> = {
  announcement: 'text-muted-foreground',
  maintenance: 'text-accent',
  important: 'text-danger',
  info: 'text-muted-foreground',
};

const typeLabels: Record<'ja' | 'en', Record<NewsType, string>> = {
  ja: {
    announcement: 'お知らせ',
    maintenance: 'メンテナンス',
    important: '重要',
    info: '情報',
  },
  en: {
    announcement: 'Announcement',
    maintenance: 'Maintenance',
    important: 'Important',
    info: 'Info',
  },
};

export default function NewsPage() {
  const { language } = useLanguage();
  const news = getAllNews(language);

  const content = {
    ja: {
      title: 'News',
      subtitle: 'サービスに関するお知らせ',
    },
    en: {
      title: 'News',
      subtitle: 'Service announcements',
    },
  };

  return (
    <>
      <BreadcrumbStructuredData items={[{ name: 'お知らせ', path: '/news' }]} />
      <Navigation />
      <main id="main-content" className="min-h-screen pb-16">
        <PageHeader eyebrow="Updates" en="News" label={content[language].title} sub={content[language].subtitle} />
        <div className="container mx-auto px-4 pt-12">
          <div className="border-b border-border">
            {news.map((item, index) => {
              const label = typeLabels[language][item.type];
              return (
                <motion.article
                  key={index}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(index, 6) * 0.06 }}
                  className="grid gap-2 border-t border-border py-8 md:grid-cols-[8.5rem_8rem_1fr] md:gap-6 md:py-10"
                >
                  <span className="font-mono text-[13px] tnum text-muted-foreground">{item.date.slice(0, 10).replaceAll('-', '.')}</span>
                  <span className={`font-mono text-sm ${typeText[item.type]}`}>{label}</span>
                  <div className="min-w-0">
                    <h2 className="text-xl md:text-2xl font-semibold leading-snug">{item.title}</h2>
                    <p className="mt-3 max-w-[42em] text-base leading-[1.9] text-muted-foreground">{item.content}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
