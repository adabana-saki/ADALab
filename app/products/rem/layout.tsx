import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ProductStructuredData } from '@/components/seo/ProductStructuredData';

const baseUrl = 'https://adalabtech.com';

export const metadata: Metadata = {
  title: 'Rem Bot（レムボット）- 荒らし対策・チケット・予定をまとめるDiscord Bot',
  description:
    'Rem Bot（RemBOT）は、荒らし対策、チケット、チャンネル権限の見直し、リマインダー、投票、読み上げをひとつにまとめたDiscord Bot。基本の機能は無料、管理者権限は不要、7言語対応。いまは公開の準備中です。',
  keywords: [
    'Discord Bot',
    'Rem Bot',
    'RemBOT',
    'レムボット',
    '荒らし対策',
    'チケット',
    'リマインダー',
    '投票',
    '読み上げ',
    'サーバー管理',
  ],
  alternates: {
    canonical: `${baseUrl}/products/rem`,
  },
  openGraph: {
    title: 'Rem Bot - 荒らし対策もチケットも予定も、ひとつのDiscord Bot',
    description:
      '荒らし対策、チケット、チャンネル権限の見直し、リマインダー、投票、読み上げをひとつに。基本の機能は無料、管理者権限は不要。',
    url: `${baseUrl}/products/rem`,
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: '/images/og/works-rem-bot.png', width: 1200, height: 630, alt: 'Rem Bot | ADA Lab' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/og/works-rem-bot.png'],
    title: 'Rem Bot - 荒らし対策もチケットも予定も、ひとつのDiscord Bot',
    description:
      '荒らし対策、チケット、チャンネル権限の見直し、リマインダー、投票、読み上げをひとつに。基本の機能は無料、管理者権限は不要。',
  },
};

export default function RemLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'プロダクト', path: '/products' },
          { name: 'Rem Bot', path: '/products/rem' },
        ]}
      />
      <ProductStructuredData slug="rem" />
      {children}
    </>
  );
}
