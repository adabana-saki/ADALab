import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';

const baseUrl = 'https://adalabtech.com';

export const metadata: Metadata = {
  title: 'Rem bot - Discord多機能Bot',
  description:
    'Rem botは、リマインダー、投票、ロール管理、自動応答など多彩な機能を備えたDiscord Bot。無料で導入でき、サーバー管理を効率化します。',
  keywords: [
    'Discord Bot',
    'Rem bot',
    'リマインダー',
    '投票',
    'ロール管理',
    '自動応答',
    'サーバー管理',
    '無料Bot',
  ],
  alternates: {
    canonical: `${baseUrl}/products/rem`,
  },
  openGraph: {
    title: 'Rem bot - Discord多機能Bot | ADA Lab',
    description:
      'リマインダー、投票、ロール管理、自動応答など多彩な機能を備えた無料Discord Bot。',
    url: `${baseUrl}/products/rem`,
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: '/images/og/works-rem-bot.png', width: 1200, height: 630, alt: 'Rem Bot | ADA Lab' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/og/works-rem-bot.png'],
    title: 'Rem bot - Discord多機能Bot | ADA Lab',
    description:
      'リマインダー、投票、ロール管理など多彩な機能を備えた無料Discord Bot。',
  },
};

export default function RemLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'Products', path: '/products' },
          { name: 'Rem bot', path: '/products/rem' },
        ]}
      />
      {children}
    </>
  );
}
