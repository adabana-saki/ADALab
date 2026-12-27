import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ProductStructuredData } from '@/components/seo/ProductStructuredData';

const baseUrl = 'https://adalabtech.com';

export const metadata: Metadata = {
  title: 'Sumio - 端末内AIで要約するChrome拡張機能',
  description:
    'Sumioは、閲覧中のWebページをChrome内蔵AIで要約するChrome拡張機能。データは外に出ず無料。ページへの質問や理解度クイズにも対応。',
  keywords: [
    'AI要約',
    '要約',
    'Chrome拡張機能',
    'Gemini Nano',
    '端末内AI',
    'プライバシー',
    '情報収集',
  ],
  alternates: {
    canonical: `${baseUrl}/products/sumio`,
  },
  openGraph: {
    title: 'Sumio - AI要約アシスタント | ADA Lab',
    description:
      '閲覧中のWebページをChrome内蔵AIで要約。データは外に出ず無料のChrome拡張機能。',
    url: `${baseUrl}/products/sumio`,
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: '/images/og/works-sumio.png', width: 1200, height: 630, alt: 'Sumio | ADA Lab' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/og/works-sumio.png'],
    title: 'Sumio - AI要約アシスタント | ADA Lab',
    description:
      '閲覧中のWebページをChrome内蔵AIで要約。データは外に出ず無料のChrome拡張機能。',
  },
};

export default function SumioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'プロダクト', path: '/products' },
          { name: 'Sumio', path: '/products/sumio' },
        ]}
      />
      <ProductStructuredData slug="sumio" />
      {children}
    </>
  );
}
