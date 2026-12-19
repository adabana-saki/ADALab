import { Metadata } from 'next';
import { TetrisGame } from '@/components/games/TetrisGame';
import { GameStructuredData } from '@/components/games/GameStructuredData';
import { SITE_CONFIG } from '@/lib/constants';
import { Gamepad2, ArrowLeft, Swords } from 'lucide-react';
import Link from 'next/link';
import { OnlineIndicator } from '@/components/OnlineIndicator';

export const metadata: Metadata = {
  title: 'テトリス オンライン対戦｜無料・登録なしでブラウザで遊べる',
  description:
    'ブラウザで遊べるクラシックテトリス。キーボードまたはタッチ操作で楽しめます。T-Spin、Back-to-Backボーナス、ランキング機能搭載。',
  keywords: ['テトリス', 'Tetris', 'ブラウザゲーム', '無料', 'パズルゲーム', 'ADA Lab'],
  alternates: {
    canonical: `${SITE_CONFIG.url}/games/tetris`,
  },
  openGraph: {
    title: 'テトリス オンライン対戦 | ADA Lab Games',
    description: 'ブラウザで遊べるクラシックテトリス。T-Spin、Back-to-Backボーナス搭載。',
    url: `${SITE_CONFIG.url}/games/tetris`,
    images: ['/images/games/tetris-thumbnail.png'],
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'テトリス オンライン対戦 | ADA Lab Games',
    description: 'ブラウザで遊べるクラシックテトリス',
    images: ['/images/games/tetris-thumbnail.png'],
  },
};

export default function TetrisPage() {
  return (
    <>
      <GameStructuredData
        name="Tetris"
        description="ブラウザで遊べるクラシックテトリス。キーボードまたはタッチ操作で楽しめます。T-Spin、Back-to-Backボーナス、ランキング機能搭載。"
        url={`${SITE_CONFIG.url}/games/tetris`}
        image={`${SITE_CONFIG.url}/images/games/tetris-thumbnail.png`}
        genre={['Puzzle', 'Arcade']}
        playMode="SinglePlayer"
        applicationCategory="Game"
      />
      <main className="min-h-screen  ">
      <div className="container mx-auto px-4 py-4">
        {/* ナビゲーション */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-3">
          <Link
            href="/games"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} />
            ゲーム一覧に戻る
          </Link>
          <OnlineIndicator page="tetris" />
        </div>

        {/* ヘッダー */}
        {/* 盤面が 1 画面に収まるよう見出しはコンパクトに */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mb-4 text-center">
          <span className="inline-flex items-center gap-1.5 text-primary text-xs font-medium uppercase tracking-wider">
            <Gamepad2 size={16} />
            ADA Lab Games
          </span>
          <h1 className="text-3xl font-semibold">Tetris</h1>
          <p className="text-sm text-muted-foreground">
            クラシックなテトリスをブラウザで。ブロックを回転させてラインを消そう！
          </p>

          {/* 対戦モードへのリンク */}
          <Link
            href="/games/tetris/battle"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Swords className="w-4 h-4" />
            オンライン対戦
          </Link>
        </div>

        {/* ゲーム本体 */}
        <div className="flex justify-center">
          <TetrisGame />
        </div>

        {/* ゲーム情報 */}
        <div className="max-w-2xl mx-auto mt-12 grid gap-6 md:grid-cols-2">
          <div className="bg-card border border-border rounded-panel p-6">
            <h2 className="font-semibold mb-3">遊び方</h2>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• ブロックを左右に動かして配置</li>
              <li>• 横一列を揃えるとラインが消える</li>
              <li>• 一度に多くのラインを消すと高得点</li>
              <li>• ブロックが画面上部に達するとゲームオーバー</li>
            </ul>
          </div>
          <div className="bg-card border border-border rounded-panel p-6">
            <h2 className="font-semibold mb-3">スコアリング</h2>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• 1ライン: 100点</li>
              <li>• 2ライン: 300点</li>
              <li>• 3ライン: 500点</li>
              <li>• 4ライン (テトリス): 800点</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
    </>
  );
}
