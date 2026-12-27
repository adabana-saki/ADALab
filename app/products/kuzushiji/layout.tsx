import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ProductStructuredData } from '@/components/seo/ProductStructuredData';

const baseUrl = 'https://adalabtech.com';
const title = 'くずし字ドリル - 変体仮名・古文書の字の練習アプリ';
const description =
  'そば屋ののれんから江戸時代の本まで。変体仮名286字と漢字150字を、もとの漢字がくずれる様子から覚えるAndroidアプリ。本物の写真で読んで、指で書いて練習できます。';

export const metadata: Metadata = {
  title,
  description,
  keywords: ['くずし字', '変体仮名', '古文書', 'くずし字 アプリ', '変体仮名 一覧', '古文書 読み方', 'くずし字 練習', 'Android アプリ'],
  alternates: {
    canonical: `${baseUrl}/products/kuzushiji`,
  },
  openGraph: {
    title: `${title} | ADA Lab`,
    description,
    url: `${baseUrl}/products/kuzushiji`,
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: `${baseUrl}/images/works/cover-kuzushiji.webp`, width: 1280, height: 800 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} | ADA Lab`,
    description,
    images: [`${baseUrl}/images/works/cover-kuzushiji.webp`],
  },
};

export default function KuzushijiLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'プロダクト', path: '/products' },
          { name: 'くずし字ドリル', path: '/products/kuzushiji' },
        ]}
      />
      <ProductStructuredData slug="kuzushiji" />
      {children}
    </>
  );
}
