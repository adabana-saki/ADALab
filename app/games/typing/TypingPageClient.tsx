'use client';

import { TypingGame } from '@/components/games/TypingGame';
import { GamePageHeader } from '@/components/games/GamePageHeader';
import { ArcadeGuide } from '@/components/games/arcade/ArcadeGuide';
import { TYPING_GAME_GUIDE } from '@/lib/arcade-guides';

export function TypingPageClient() {
  return (
    <main id="main-content" className="min-h-screen">
      <div className="container mx-auto px-4 py-4">
        <GamePageHeader
          title="タイピングゲーム"
          description="タイピングスキルを磨こう！速さと正確さを競おう。"
          page="typing"
          battleHref="/games/typing/battle"
          cpu
        />

        {/* ゲーム本体 */}
        <div className="flex justify-center">
          <TypingGame />
        </div>

        {/* ゲーム情報 */}
        <div className="mx-auto mt-12 grid max-w-2xl gap-6 md:grid-cols-2">
          <div className="rounded-panel border border-border bg-card p-6">
            <h2 className="mb-3 font-semibold">遊び方</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• 表示された単語をタイプし、スペースで次へ</li>
              <li>• 日本語はローマ字で入力</li>
              <li>• WPM（1分あたりの単語数）で計測</li>
              <li>• ランキングはモード・出題の種類・難易度ごと</li>
            </ul>
          </div>
          <div className="rounded-panel border border-border bg-card p-6">
            <h2 className="mb-3 font-semibold">ヒント</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• ホームポジションを意識する</li>
              <li>• 速さより正確さを優先</li>
              <li>• 毎日練習で上達</li>
              <li>• 対戦モードで、友達や CPU と競おう</li>
            </ul>
          </div>
        </div>

        <ArcadeGuide name="タイピングゲーム" guide={TYPING_GAME_GUIDE} />
      </div>
    </main>
  );
}
