'use client';

import { SnakeGame } from '@/components/games/SnakeGame';
import { Gamepad2, ArrowLeft, Swords } from 'lucide-react';
import Link from 'next/link';
import { OnlineIndicator } from '@/components/OnlineIndicator';

export function SnakePageClient() {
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
          <OnlineIndicator page="snake" />
        </div>

        {/* ヘッダー */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 text-primary">
            <Gamepad2 size={24} />
            <span className="text-sm font-medium uppercase tracking-wider">
              ADA Lab Games
            </span>
          </div>
          <h1 className="mb-4 text-4xl font-bold">Snake</h1>
          <p className="mx-auto max-w-md text-muted-foreground">
            クラシックなスネークゲーム。エサを食べて長くなろう！
          </p>

          {/* 対戦モードへのリンク */}
          <Link
            href="/games/snake/battle"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Swords className="h-5 w-5" />
            オンライン対戦
          </Link>
        </div>

        {/* ゲーム本体 */}
        <div className="flex justify-center">
          <SnakeGame />
        </div>

        {/* ゲーム情報 */}
        <div className="mx-auto mt-12 grid max-w-2xl gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-3 font-semibold">遊び方</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• 矢印キーまたはスワイプでスネークを操作</li>
              <li>• 食べ物を食べるとスネークが長くなる</li>
              <li>• 壁や自分の体にぶつかるとゲームオーバー</li>
              <li>• できるだけ長く生き残ろう</li>
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-3 font-semibold">ヒント</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• 画面の端に追い詰められないように注意</li>
              <li>• 長くなるとスピードが上がる</li>
              <li>• 効率的な動きでハイスコアを目指そう</li>
              <li>• 対戦モードで友達と競おう</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
