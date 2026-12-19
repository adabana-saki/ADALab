import type { Metadata } from 'next';

const baseUrl = 'https://adalabtech.com';

export const metadata: Metadata = {
  title: 'プロフィール｜Adabana Saki',
  description: 'ADA Lab を運営する Adabana Saki のプロフィール。経歴、得意な技術（Cloudflare・リアルタイム通信・PWA・Chrome 拡張）、AI と一緒に作るときに自分で決めていることをまとめています。',
  keywords: ['Adabana Saki', 'ADA Lab', 'アダラボ', '個人開発', 'ポートフォリオ', 'Cloudflare', 'AI駆動開発'],
  alternates: {
    canonical: `${baseUrl}/company`,
  },
  openGraph: {
    title: 'プロフィール | Adabana Saki（ADA Lab）',
    description: 'ADA Lab を運営する Adabana Saki のプロフィールと経歴。',
    url: `${baseUrl}/company`,
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'プロフィール | Adabana Saki（ADA Lab）',
    description: 'ADA Lab を運営する Adabana Saki のプロフィールと経歴。',
  },
};

export default function CompanyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
