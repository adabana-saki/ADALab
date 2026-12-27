import { Metadata } from 'next';
import { GameStructuredData } from '@/components/games/GameStructuredData';
import { SITE_CONFIG } from '@/lib/constants';
import { TypingPageClient } from './TypingPageClient';

export const metadata: Metadata = {
  title: 'タイピングゲーム オンライン対戦｜日本語・英語・コード',
  description:
    'ブラウザで遊べるタイピングゲーム。日本語・英語・プログラミング用語モードで速さと正確さを測定。オンライン対戦機能付き。',
  keywords: [
    'タイピング',
    'タイピングゲーム',
    'Typing',
    'ブラウザゲーム',
    '無料',
    'ADA Lab',
  ],
  alternates: {
    canonical: `${SITE_CONFIG.url}/games/typing`,
  },
  openGraph: {
    title: 'タイピング オンライン対戦 | ADA Lab Games',
    description: '日本語・英語・プログラミング用語で遊べるタイピングゲーム。',
    url: `${SITE_CONFIG.url}/games/typing`,
    images: ['/images/games/typing-thumbnail.png'],
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'タイピング オンライン対戦 | ADA Lab Games',
    description: '日本語・英語・プログラミング用語で遊べるタイピングゲーム。',
    images: ['/images/games/typing-thumbnail.png'],
  },
};

export default function Page() {
  return (
    <>
      <GameStructuredData
        name="タイピングゲーム"
        description="ブラウザで遊べるタイピングゲーム。日本語・英語・プログラミング用語モードで速さと正確さを測定。オンライン対戦機能付き。"
        url={`${SITE_CONFIG.url}/games/typing`}
        image={`${SITE_CONFIG.url}/images/games/typing-thumbnail.webp`}
        genre={['Educational', 'Casual']}
        playMode="SinglePlayer"
        applicationCategory="Game"
      />
      <TypingPageClient />
    </>
  );
}
