import { Metadata } from 'next';
import { OthelloGame } from '@/components/games/OthelloGame';
import { GameStructuredData } from '@/components/games/GameStructuredData';
import { SITE_CONFIG } from '@/lib/constants';
import { GamePageHeader } from '@/components/games/GamePageHeader';
import { ArcadeGuide } from '@/components/games/arcade/ArcadeGuide';
import { OTHELLO_GUIDE } from '@/lib/arcade-guides';

export const metadata: Metadata = {
  title: 'リバーシ（オセロ）AI対戦・オンライン対戦｜無料ブラウザゲーム',
  description:
    '無料・登録なしでブラウザから遊べるリバーシ（オセロ）。かんたん・ふつう・むずかしいの3段階の AI と対戦でき、部屋を作れば友達とのオンライン対戦もできます。パソコンでもスマホでも。',
  keywords: ['リバーシ', 'オセロ', 'Reversi', 'Othello', 'ブラウザゲーム', '無料', 'AI対戦', 'ADA Lab'],
  alternates: {
    canonical: `${SITE_CONFIG.url}/games/othello`,
  },
  openGraph: {
    title: 'リバーシ（オセロ）オンライン対戦 | ADA Lab Games',
    description: 'AIと対戦できるリバーシゲーム。3つの難易度で遊べます！',
    url: `${SITE_CONFIG.url}/games/othello`,
    images: ['/images/games/othello-thumbnail.png'],
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'リバーシ（オセロ）オンライン対戦 | ADA Lab Games',
    description: 'AIと対戦できるリバーシゲーム',
    images: ['/images/games/othello-thumbnail.png'],
  },
};

export default function OthelloPage() {
  return (
    <>
      <GameStructuredData
        name="リバーシ"
        description="AIと対戦できるリバーシ（オセロ）ゲーム。かんたん・ふつう・むずかしいの3つの難易度でプレイ可能。"
        url={`${SITE_CONFIG.url}/games/othello`}
        image={`${SITE_CONFIG.url}/images/games/othello-thumbnail.webp`}
        genre={['Board', 'Strategy']}
        applicationCategory="Game"
      />
      <main id="main-content" className="min-h-screen">
        <div className="container mx-auto px-3 sm:px-4 py-4">
          <GamePageHeader
            title="リバーシ"
            description="AIと対戦！相手より多くの駒を自分の色にしよう！"
            page="othello"
            battleHref="/games/othello/battle"
            cpu
          />

          {/* ゲーム本体 */}
          <div className="flex justify-center">
            <OthelloGame />
          </div>

          {/* ゲーム情報 */}
          <div className="max-w-2xl mx-auto mt-12 grid gap-6 md:grid-cols-2">
            <div className="bg-card border border-border rounded-panel p-6">
              <h2 className="font-semibold mb-3">遊び方</h2>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• あなたは黒（●）、AIは白（○）です</li>
                <li>• 有効な場所をクリック/タップして駒を置く</li>
                <li>• 相手の駒を挟むと自分の色に裏返せる</li>
                <li>• 最終的に駒が多い方が勝ち</li>
              </ul>
            </div>
            <div className="bg-card border border-border rounded-panel p-6">
              <h2 className="font-semibold mb-3">ヒント</h2>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• 角を取ると圧倒的に有利</li>
                <li>• 角の隣は相手に角を与えやすいので注意</li>
                <li>• 序盤は少なく取り、終盤で逆転を狙おう</li>
                <li>• 難易度「むずかしい」はAIが先読みします</li>
              </ul>
            </div>
          </div>

          <ArcadeGuide name="リバーシ" guide={OTHELLO_GUIDE} />
        </div>
      </main>
    </>
  );
}
