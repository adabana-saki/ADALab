import type { Metadata } from 'next';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ProductStructuredData } from '@/components/seo/ProductStructuredData';

const baseUrl = 'https://adalabtech.com';

const title = 'この先ワナあり - みんなで作る初見殺しの死にゲー';
const description =
  '「この先ワナあり」は、罠だらけの部屋から脱出する初見殺しの2Dアクションゲーム。自分で罠を仕掛けた部屋も出せます。無料・登録なしで、スマホでもPCでもブラウザで遊べます。';
const image = { url: '/images/works/wana-cloud.webp', width: 1120, height: 630, alt: '「安全確認済みの通路」で雲に落ちてこられた場面' };

export const metadata: Metadata = {
  title,
  description,
  keywords: ['この先ワナあり', '死にゲー', '初見殺し', 'ブラウザゲーム', '無料ゲーム', '罠', 'ステージ作成'],
  alternates: { canonical: `${baseUrl}/products/konosakiwana` },
  openGraph: { title: `${title} | ADA Lab`, description, url: `${baseUrl}/products/konosakiwana`, type: 'website', locale: 'ja_JP', images: [image] },
  twitter: { card: 'summary_large_image', title: `${title} | ADA Lab`, description, images: [image.url] },
};

export default function KonosakiwanaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'プロダクト', path: '/products' },
          { name: 'この先ワナあり', path: '/products/konosakiwana' },
        ]}
      />
      <ProductStructuredData slug="konosakiwana" />
      {children}
    </>
  );
}
