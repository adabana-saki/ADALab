'use client';

import { TypingGame } from '@/components/games/TypingGame';
import { Gamepad2, ArrowLeft, Swords } from 'lucide-react';
import Link from 'next/link';
import { OnlineIndicator } from '@/components/OnlineIndicator';

export function TypingPageClient() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-4">
        {/* ナビゲーション */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/games"
            className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} />
            ゲーム一覧に戻る
          </Link>
          <OnlineIndicator page="typing" />
        </div>

        {/* ヘッダー */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 text-primary">
            <Gamepad2 size={24} />
            <span className="text-sm font-medium uppercase tracking-wider">
              ADA Lab Games
            </span>
          </div>
          <h1 className="mb-4 text-4xl font-bold">Typing</h1>
          <p className="mx-auto max-w-md text-muted-foreground">
            タイピングスキルを磨こう！速さと正確さを競おう。
          </p>

          {/* 対戦モードへのリンク */}
          <Link
            href="/games/typing/battle"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Swords className="h-5 w-5" />
            オンライン対戦
          </Link>
        </div>

        {/* ゲーム本体 */}
        <div className="flex justify-center">
          <TypingGame />
        </div>

        {/* ゲーム情報 */}
        <div className="mx-auto mt-12 grid max-w-2xl gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-3 font-semibold">遊び方</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• 表示された単語をタイプし、スペースで次へ</li>
              <li>• 日本語はローマ字で入力</li>
              <li>• WPM（1分あたりの単語数）で計測</li>
              <li>• ランキングはモード・出題の種類・難易度ごと</li>
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-3 font-semibold">ヒント</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• ホームポジションを意識する</li>
              <li>• 速さより正確さを優先</li>
              <li>• 毎日練習で上達</li>
              <li>• 対戦モードで友達と競おう</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
