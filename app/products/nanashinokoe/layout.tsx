import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ProductStructuredData } from '@/components/seo/ProductStructuredData';

const baseUrl = 'https://adalabtech.com';

const description =
  '知らない誰かと、声か文字で。数分だけ。ナナシノコエは、匿名で雑談できる18歳以上向けの音声通話・チャットサービスです。ブラウザだけで使えます。';

export const metadata: Metadata = {
  title: 'ナナシノコエ - 匿名で雑談できる音声通話・チャット',
  description,
  keywords: ['ナナシノコエ', '匿名', '音声通話', 'チャット', '雑談', '18歳以上', 'ブラウザ'],
  alternates: {
    canonical: `${baseUrl}/products/nanashinokoe`,
  },
  openGraph: {
    title: 'ナナシノコエ | ADA Lab',
    description,
    url: `${baseUrl}/products/nanashinokoe`,
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: '/images/og/works-nanashinokoe.png', width: 1200, height: 630, alt: 'ナナシノコエ | ADA Lab' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/og/works-nanashinokoe.png'],
    title: 'ナナシノコエ | ADA Lab',
    description,
  },
};

export default function NanashinokoeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'プロダクト', path: '/products' },
          { name: 'ナナシノコエ', path: '/products/nanashinokoe' },
        ]}
      />
      <ProductStructuredData slug="nanashinokoe" />
      {children}
    </>
  );
}
