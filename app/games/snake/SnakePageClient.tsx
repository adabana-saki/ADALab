'use client';

import { SnakeGame } from '@/components/games/SnakeGame';
import { GamePageHeader } from '@/components/games/GamePageHeader';
import { ArcadeGuide } from '@/components/games/arcade/ArcadeGuide';
import { SNAKE_GUIDE } from '@/lib/arcade-guides';

export function SnakePageClient() {
  return (
    <main id="main-content" className="min-h-screen">
      <div className="container mx-auto px-4 py-4">
        <GamePageHeader
          title="スネークゲーム"
          description="クラシックなスネークゲーム。エサを食べて長くなろう！"
          page="snake"
          battleHref="/games/snake/battle"
          cpu
        />

        {/* ゲーム本体 */}
        <div className="flex justify-center">
          <SnakeGame />
        </div>

        {/* ゲーム情報 */}
        <div className="mx-auto mt-12 grid max-w-2xl gap-6 md:grid-cols-2">
          <div className="rounded-panel border border-border bg-card p-6">
            <h2 className="mb-3 font-semibold">遊び方</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• 矢印キーまたはスワイプでスネークを操作</li>
              <li>• 食べ物を食べるとスネークが長くなる</li>
              <li>• 壁や自分の体にぶつかるとゲームオーバー</li>
              <li>• できるだけ長く生き残ろう</li>
            </ul>
          </div>
          <div className="rounded-panel border border-border bg-card p-6">
            <h2 className="mb-3 font-semibold">ヒント</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• 画面の端に追い詰められないように注意</li>
              <li>• 長くなるとスピードが上がる</li>
              <li>• 効率的な動きでハイスコアを目指そう</li>
              <li>• 対戦モードで、友達や CPU と競おう</li>
            </ul>
          </div>
        </div>

        <ArcadeGuide name="スネークゲーム" guide={SNAKE_GUIDE} />
      </div>
    </main>
  );
}
