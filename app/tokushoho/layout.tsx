import type { Metadata } from 'next';

const baseUrl = 'https://adalabtech.com';

export const metadata: Metadata = {
  title: '特定商取引法に基づく表記',
  description: 'ADA Labが提供する有料アプリ・アプリ内課金についての特定商取引法に基づく表記です。',
  alternates: {
    canonical: `${baseUrl}/tokushoho`,
  },
  openGraph: {
    title: '特定商取引法に基づく表記 | ADA Lab',
    description: 'ADA Labの特定商取引法に基づく表記。',
    url: `${baseUrl}/tokushoho`,
    type: 'website',
    locale: 'ja_JP',
  },
};

export default function TokushohoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
