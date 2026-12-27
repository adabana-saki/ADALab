import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ProductStructuredData } from '@/components/seo/ProductStructuredData';

const baseUrl = 'https://adalabtech.com';
const title = 'おぼえるモールス信号 ポツ - モールス信号の学習アプリ';
const description =
  '夜の木に一文字ずつ光を灯して、モールス信号をおぼえるAndroidアプリ。海の底のロボット「ポツ」と信号で話しながら、カナとA–Zを見て、打って、聞き分けられるようになります。';

export const metadata: Metadata = {
  title,
  description,
  keywords: ['モールス信号', 'モールス 練習', 'モールス信号 アプリ', '和文モールス', '電信', 'アマチュア無線', 'Android アプリ', 'ポツ'],
  alternates: {
    canonical: `${baseUrl}/products/potsu`,
  },
  openGraph: {
    title: `${title} | ADA Lab`,
    description,
    url: `${baseUrl}/products/potsu`,
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: `${baseUrl}/images/works/cover-potsu.webp`, width: 1280, height: 800 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} | ADA Lab`,
    description,
    images: [`${baseUrl}/images/works/cover-potsu.webp`],
  },
};

export default function PotsuLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'プロダクト', path: '/products' },
          { name: 'おぼえるモールス信号 ポツ', path: '/products/potsu' },
        ]}
      />
      <ProductStructuredData slug="potsu" />
      {children}
    </>
  );
}
