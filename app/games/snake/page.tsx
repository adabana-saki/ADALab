import { Metadata } from 'next';
import { GameStructuredData } from '@/components/games/GameStructuredData';
import { SITE_CONFIG } from '@/lib/constants';
import { SnakePageClient } from './SnakePageClient';

export const metadata: Metadata = {
  title: 'スネークゲーム オンライン対戦｜無料・登録なしでブラウザで遊べる',
  description:
    'ブラウザで遊べるクラシックなスネークゲーム。エサを食べて長くなろう。キーボード・スワイプ操作対応、オンライン対戦機能付き。',
  keywords: [
    'スネークゲーム',
    'Snake',
    'ブラウザゲーム',
    '無料',
    'アクションゲーム',
    'ADA Lab',
  ],
  alternates: {
    canonical: `${SITE_CONFIG.url}/games/snake`,
  },
  openGraph: {
    title: 'スネークゲーム オンライン対戦 | ADA Lab Games',
    description:
      'ブラウザで遊べるクラシックなスネークゲーム。オンライン対戦にも対応。',
    url: `${SITE_CONFIG.url}/games/snake`,
    images: ['/images/games/snake-thumbnail.png'],
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'スネークゲーム オンライン対戦 | ADA Lab Games',
    description:
      'ブラウザで遊べるクラシックなスネークゲーム。オンライン対戦にも対応。',
    images: ['/images/games/snake-thumbnail.png'],
  },
};

export default function Page() {
  return (
    <>
      <GameStructuredData
        name="スネークゲーム"
        description="ブラウザで遊べるクラシックなスネークゲーム。エサを食べて長くなろう。キーボード・スワイプ操作対応、オンライン対戦機能付き。"
        url={`${SITE_CONFIG.url}/games/snake`}
        image={`${SITE_CONFIG.url}/images/games/snake-thumbnail.webp`}
        genre={['Arcade', 'Action']}
        playMode="SinglePlayer"
        applicationCategory="Game"
      />
      <SnakePageClient />
    </>
  );
}
