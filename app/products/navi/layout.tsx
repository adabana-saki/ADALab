import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ProductStructuredData } from '@/components/seo/ProductStructuredData';

const baseUrl = 'https://adalabtech.com';

export const metadata: Metadata = {
  title: 'Navi - 片手操作アプリ',
  description:
    'Naviは、画面下部をトラックパッドにして、片手でカーソル操作・タップ・スクロールができるAndroidアプリ。アプリ別プロファイルやラジアルメニューのアクションで操作効率を向上。',
  keywords: [
    '片手操作',
    'Android アプリ',
    'Navi',
    'ジェスチャー',
    'ユーティリティ',
    'スマートフォン',
    '操作効率化',
  ],
  alternates: {
    canonical: `${baseUrl}/products/navi`,
  },
  openGraph: {
    title: 'Navi - 片手操作アプリ | ADA Lab',
    description:
      '画面下部のトラックパッドで、スマートフォンを片手で快適に操作できるAndroidアプリ。',
    url: `${baseUrl}/products/navi`,
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Navi - 片手操作アプリ | ADA Lab',
    description:
      '画面下部のトラックパッドで、スマートフォンを片手で快適に操作できるAndroidアプリ。',
  },
};

export default function NaviLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'プロダクト', path: '/products' },
          { name: 'Navi', path: '/products/navi' },
        ]}
      />
      <ProductStructuredData slug="navi" />
      {children}
    </>
  );
}
