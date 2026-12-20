import type { Metadata } from 'next';

const baseUrl = 'https://adalabtech.com';

export const metadata: Metadata = {
  title: 'アダラボ（ADA Lab）のアプリ一覧｜adalab focus・ナナシノコエほか',
  description: 'ADA Lab（アダラボ）が個人開発して公開しているアプリ一覧。集中アプリ「adalab focus」、匿名通話「ナナシノコエ」、AI要約拡張「Sumio」、QRコードツール「QRaft」など。',
  keywords: ['adalab focus', 'adalab shield', '集中アプリ', 'ポモドーロ', 'サイトブロック', 'ADA Lab', 'プロダクト'],
  alternates: {
    canonical: `${baseUrl}/products`,
  },
  openGraph: {
    title: 'Products | ADA Lab',
    description: 'ADA Labが開発するプロダクト一覧。集中管理PWA「adalab focus」と連携拡張「adalab shield」を中心に、開発ラボのアプリを公開。',
    url: `${baseUrl}/products`,
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Products | ADA Lab',
    description: 'ADA Labが開発するプロダクト一覧。adalab focus・adalab shield など開発ラボのアプリ。',
  },
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
