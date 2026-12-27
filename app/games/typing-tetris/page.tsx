import type { Metadata } from 'next';
import { PageHeader } from '@/components/design/PageHeader';
import { GameStructuredData } from '@/components/games/GameStructuredData';
import { TypingTetrisGame } from '@/components/games/TypingTetrisGame';
import { ArcadeGuide } from '@/components/games/arcade/ArcadeGuide';
import { TYPING_GUIDE } from '@/lib/arcade-guides';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'タイピングテトリス｜打つと落ちる、テトリス×タイピングの無料ブラウザゲーム',
  description:
    'テトリスとタイピングを合わせたブラウザゲーム。単語を打ち切るとピースが落ち、3語続けると下の段が吹き飛びます。オンライン対戦と CPU 対戦も。日本語（ローマ字）と英語に対応、登録なし・無料。',
  keywords: ['タイピングテトリス', 'テトリス タイピング', 'タイピングゲーム', 'テトリス', 'ブラウザゲーム', '無料', 'ADA Lab'],
  alternates: { canonical: `${SITE_CONFIG.url}/games/typing-tetris` },
  openGraph: {
    title: 'タイピングテトリス | ADA Lab Games',
    description: '単語を打ち切るとピースが落ちる。テトリス×タイピングのブラウザゲーム。',
    url: `${SITE_CONFIG.url}/games/typing-tetris`,
    images: ['/images/games/typing-tetris-thumbnail.png'],
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'タイピングテトリス | ADA Lab Games',
    description: '単語を打ち切るとピースが落ちる。テトリス×タイピング。',
    images: ['/images/games/typing-tetris-thumbnail.png'],
  },
};

export default function TypingTetrisPage() {
  return (
    <>
      <GameStructuredData
        name="タイピングテトリス"
        description="テトリスとタイピングを合わせたブラウザゲーム。単語を打ち切ると、落ちてくるピースが一気に落ちて確定する。"
        url={`${SITE_CONFIG.url}/games/typing-tetris`}
        image={`${SITE_CONFIG.url}/images/games/typing-tetris-thumbnail.webp`}
        genre={['Puzzle', 'Educational']}
        applicationCategory="Game"
      />
      <main className="min-h-screen">
        <PageHeader
          eyebrow="Play"
          en="Typing Tetris"
          label="タイピングテトリス"
          sub="単語を打つとピースが落ちる。続けて打つほど下の段が吹き飛んで、点数が伸びる2分間の勝負です。"
          topClassName="pt-8 md:pt-12"
        />
        <div className="container mx-auto px-4 pt-10 pb-20">
          <TypingTetrisGame />
          <ArcadeGuide name="タイピングテトリス" guide={TYPING_GUIDE} />
        </div>
      </main>
    </>
  );
}
