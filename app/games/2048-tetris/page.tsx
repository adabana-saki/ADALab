import type { Metadata } from 'next';
import { PageHeader } from '@/components/design/PageHeader';
import { GameStructuredData } from '@/components/games/GameStructuredData';
import { MergeDropGame } from '@/components/games/MergeDropGame';
import { ArcadeGuide } from '@/components/games/arcade/ArcadeGuide';
import { MERGE_GUIDE } from '@/lib/arcade-guides';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: '2048テトリス｜数字ブロックを落として合体させる無料パズル',
  description:
    '2048とテトリスを合わせたブラウザゲーム。上から落ちてくる数字ブロックを左右に動かし、同じ数字の隣に落として合体させます。2分間の点数でランクが決まり、オンライン対戦と CPU 対戦も。登録なし・無料、スマホでもすぐ遊べます。',
  keywords: ['2048テトリス', 'テトリス2048', '2048 テトリス', '数字 落ちもの パズル', 'ブラウザゲーム', '無料', 'ADA Lab'],
  alternates: { canonical: `${SITE_CONFIG.url}/games/2048-tetris` },
  openGraph: {
    title: '2048テトリス | ADA Lab Games',
    description: '落ちてくる数字を同じ数字に重ねて合体。2048×テトリスのブラウザパズル。',
    url: `${SITE_CONFIG.url}/games/2048-tetris`,
    images: ['/images/games/2048-tetris-thumbnail.png'],
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: '2048テトリス | ADA Lab Games',
    description: '落ちてくる数字を同じ数字に重ねて合体。2048×テトリス。',
    images: ['/images/games/2048-tetris-thumbnail.png'],
  },
};

export default function Tetris2048Page() {
  return (
    <>
      <GameStructuredData
        name="2048テトリス"
        description="2048とテトリスを合わせたブラウザゲーム。落ちてくる数字ブロックを左右に動かし、同じ数字の隣に落として合体させる。"
        url={`${SITE_CONFIG.url}/games/2048-tetris`}
        image={`${SITE_CONFIG.url}/images/games/2048-tetris-thumbnail.png`}
        genre={['Puzzle']}
        applicationCategory="Game"
      />
      <main className="min-h-screen">
        <PageHeader
          eyebrow="Play"
          en="2048 Tetris"
          label="2048テトリス"
          sub="落ちてくる数字を、同じ数字の隣に落として合体。続けて合体させるほど点が倍になる、2分間の勝負です。"
          topClassName="pt-8 md:pt-12"
        />
        <div className="container mx-auto px-4 pt-10 pb-20">
          <MergeDropGame />
          <ArcadeGuide name="2048テトリス" guide={MERGE_GUIDE} />
        </div>
      </main>
    </>
  );
}
