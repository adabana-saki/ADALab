import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ProductStructuredData } from '@/components/seo/ProductStructuredData';

const baseUrl = 'https://adalabtech.com';

export const metadata: Metadata = {
  title: 'QRaft - QRコードユーティリティ',
  description:
    'QRaftは、QRコードの読み取り・生成・保存を素早く行えるオールインワンアプリ。Wi-FiのQRコード化や履歴管理も可能です。',
  keywords: [
    'QRコード',
    'QRコードリーダー',
    'QRコード生成',
    'Wi-Fi QR',
    'バーコード',
    'スキャナー',
    'PWA',
    '広告なし',
  ],
  alternates: {
    canonical: `${baseUrl}/products/qraft`,
  },
  openGraph: {
    title: 'QRaft - QRコードユーティリティ | ADA Lab',
    description:
      'QRコードの読み取り・生成・保存を素早く行えるオールインワンアプリ。',
    url: `${baseUrl}/products/qraft`,
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: '/images/og/works-qraft.png', width: 1200, height: 630, alt: 'QRaft | ADA Lab' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/og/works-qraft.png'],
    title: 'QRaft - QRコードユーティリティ | ADA Lab',
    description:
      'QRコードの読み取り・生成・保存を素早く行えるオールインワンアプリ。',
  },
};

export default function QRaftLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'プロダクト', path: '/products' },
          { name: 'QRaft', path: '/products/qraft' },
        ]}
      />
      <ProductStructuredData slug="qraft" />
      {children}
    </>
  );
}
