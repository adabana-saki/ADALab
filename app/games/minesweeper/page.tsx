import { Metadata } from 'next';
import { MinesweeperGame } from '@/components/games/MinesweeperGame';
import { GameStructuredData } from '@/components/games/GameStructuredData';
import { SITE_CONFIG } from '@/lib/constants';
import { GamePageHeader } from '@/components/games/GamePageHeader';
import { ArcadeGuide } from '@/components/games/arcade/ArcadeGuide';
import { MINESWEEPER_GUIDE } from '@/lib/arcade-guides';

export const metadata: Metadata = {
  title: 'マインスイーパー｜ブラウザで無料・登録なし【CPU・オンライン対戦】',
  description:
    'クラシックなマインスイーパーゲーム。地雷を避けてすべてのセルを開けよう！初級・中級・上級の3つの難易度でプレイ可能。',
  keywords: ['マインスイーパー', 'Minesweeper', 'ブラウザゲーム', '無料', 'パズル', 'ADA Lab'],
  alternates: {
    canonical: `${SITE_CONFIG.url}/games/minesweeper`,
  },
  openGraph: {
    title: 'マインスイーパー オンライン対戦 | ADA Lab Games',
    description: 'クラシックなマインスイーパーゲーム。地雷を避けてすべてのセルを開けよう！',
    url: `${SITE_CONFIG.url}/games/minesweeper`,
    images: ['/images/games/minesweeper-thumbnail.png'],
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'マインスイーパー オンライン対戦 | ADA Lab Games',
    description: 'クラシックなマインスイーパーゲーム',
    images: ['/images/games/minesweeper-thumbnail.png'],
  },
};

export default function MinesweeperPage() {
  return (
    <>
      <GameStructuredData
        name="マインスイーパー"
        description="クラシックなマインスイーパーゲーム。地雷を避けてすべてのセルを開けよう！初級・中級・上級の3つの難易度でプレイ可能。オンライン対戦モードも搭載。"
        url={`${SITE_CONFIG.url}/games/minesweeper`}
        image={`${SITE_CONFIG.url}/images/games/minesweeper-thumbnail.webp`}
        genre={['Puzzle']}
        applicationCategory="Game"
      />
      <main id="main-content" className="min-h-screen">
        <div className="container mx-auto px-3 sm:px-4 py-4">
          <GamePageHeader
            title="マインスイーパー"
            description="地雷を避けてすべてのセルを開けよう！"
            page="minesweeper"
            battleHref="/games/minesweeper/battle"
            cpu
          />

          {/* ゲーム本体 */}
          <div className="flex justify-center">
            <MinesweeperGame />
          </div>

          {/* ゲーム情報 */}
          <div className="max-w-2xl mx-auto mt-12 grid gap-6 md:grid-cols-2">
            <div className="bg-card border border-border rounded-panel p-6">
              <h2 className="font-semibold mb-3">遊び方</h2>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• 左クリックでセルを開く</li>
                <li>• 右クリックで旗を立てる（地雷マーク）</li>
                <li>• 数字は周囲の地雷の数を示す</li>
                <li>• すべての安全なセルを開けば勝利</li>
              </ul>
            </div>
            <div className="bg-card border border-border rounded-panel p-6">
              <h2 className="font-semibold mb-3">ヒント</h2>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• 論理だけで解ける盤面を生成（上級はまれに例外あり）</li>
                <li>• 数字と旗を照らし合わせて推理</li>
                <li>• 難易度を上げると地雷が増える</li>
                <li>• 対戦モードで、友達や CPU と競おう</li>
              </ul>
            </div>
          </div>

          <ArcadeGuide name="マインスイーパー" guide={MINESWEEPER_GUIDE} />
        </div>
      </main>
    </>
  );
}
