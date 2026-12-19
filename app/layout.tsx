import type { Metadata, Viewport } from 'next';
// フォントはビルド時に Google から取得すると不安定なため、npm パッケージで同梱する。
// どちらも unicode-range で分割済み・font-display: swap なので、使う文字の分だけ読み込まれる。
import '@fontsource/ibm-plex-sans-jp/400.css';
import '@fontsource/ibm-plex-sans-jp/500.css';
import '@fontsource/ibm-plex-sans-jp/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './globals.css';
import { StructuredData } from '@/components/StructuredData';
import { WebVitals } from '@/components/WebVitals';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import { SentryProvider, SentryErrorBoundary } from '@/components/analytics/SentryProvider';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { KeyboardShortcutsProvider } from '@/components/KeyboardShortcutsProvider';

// 和文・欧文: IBM Plex Sans JP / 数字・ラベル・キー: IBM Plex Mono（globals.css の --font-sans / --font-mono）

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0D0E10',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://adalabtech.com'),
  title: {
    default: 'ADA Lab（アダラボ）| AIと一緒に作る個人開発ラボ',
    template: '%s | ADA Lab',
  },
  description:
    'ADA Lab（アダラボ）は Adabana Saki の個人開発ラボ。学習集中アプリ adalab focus、匿名通話ナナシノコエ、AI要約拡張 Sumio、オンライン対戦できるブラウザゲームなどを AI と一緒に作って公開しています。',
  keywords: [
    'adalab focus',
    '集中アプリ',
    'ポモドーロ',
    '学習記録',
    '勉強タイマー',
    'サイトブロック',
    'PWA',
    '開発ラボ',
    'Next.js',
    'React',
    'TypeScript',
    'ADA Lab',
    'アダラボ',
  ],
  authors: [{ name: 'Adabana Saki' }],
  creator: 'ADA Lab',
  publisher: 'ADA Lab',
  category: 'technology',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: 'ADA Lab（アダラボ）| AIと一緒に作る個人開発ラボ',
    description:
      'Adabana Saki の個人開発ラボ。adalab focus・ナナシノコエ・Sumio・オンライン対戦ゲームなどを AI と一緒に作って公開しています。',
    url: 'https://adalabtech.com',
    siteName: 'ADA Lab',
    type: 'website',
    locale: 'ja_JP',
    alternateLocale: ['en_US'],
    images: [
      {
        url: 'https://adalabtech.com/opengraph-image.png',
        width: 1200,
        height: 630,
        alt: 'ADA Lab（アダラボ）- AIと一緒に作る個人開発ラボ',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@adasaki_159tech',
    creator: '@adasaki_159tech',
    title: 'ADA Lab（アダラボ）| AIと一緒に作る個人開発ラボ',
    description:
      'Adabana Saki の個人開発ラボ。adalab focus・ナナシノコエ・Sumio・オンライン対戦ゲームなどを AI と一緒に作って公開しています。',
    images: {
      url: 'https://adalabtech.com/twitter-image.png',
      alt: 'ADA Lab（アダラボ）- AIと一緒に作る個人開発ラボ',
    },
  },
  alternates: {
    canonical: 'https://adalabtech.com',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: {
      'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || '',
      'yandex-verification': process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || '',
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className="dark scroll-smooth">
      <body className="font-sans antialiased">
        <StructuredData />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md"
        >
          メインコンテンツへスキップ
        </a>
        <GoogleAnalytics />
        <SentryProvider>
          <SentryErrorBoundary>
            <ThemeProvider>
              <AuthProvider>
                <LanguageProvider>
                  <KeyboardShortcutsProvider>
                    <WebVitals />
                    {children}
                  </KeyboardShortcutsProvider>
                </LanguageProvider>
              </AuthProvider>
            </ThemeProvider>
          </SentryErrorBoundary>
        </SentryProvider>
      </body>
    </html>
  );
}
