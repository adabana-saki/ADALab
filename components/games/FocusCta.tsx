'use client';

import { Timer, ArrowUpRight } from 'lucide-react';
import { trackKeyEvent } from '@/components/analytics/GoogleAnalytics';

const FOCUS_URL = 'https://study.adalabtech.com/?utm_source=adalabtech&utm_medium=games&utm_campaign=focus_cta';

/**
 * ゲーム下部に出す adalab focus への導線。
 * 「息抜き」で来た人に、休憩と集中の切り替えツールを紹介する。
 */
export function FocusCta() {
  return (
    <aside className="container mx-auto px-4 py-10">
      <div className="max-w-3xl mx-auto rounded-xl border border-border bg-card p-6 md:flex md:items-center md:gap-6">
        <div className="flex-shrink-0 mb-4 md:mb-0 inline-flex h-12 w-12 items-center justify-center rounded-full border border-foreground/20 text-foreground">
          <Timer size={24} aria-hidden />
        </div>
        <div className="flex-1">
          <p className="font-semibold mb-1">息抜きのあとは、集中に戻ろう</p>
          <p className="text-sm text-muted-foreground">
            自分の勉強用に作ったポモドーロ・TODO・学習記録アプリ「adalab
            focus」。無料・登録すぐ・PCとスマホで同期。
          </p>
        </div>
        <a
          href={FOCUS_URL}
          target="_blank"
          rel="noopener"
          onClick={() => trackKeyEvent('product_cta_click', { product: 'focus', placement: 'games' })}
          className="mt-4 md:mt-0 inline-flex shrink-0 items-center gap-1 rounded-full border border-foreground/30 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background"
        >
          focus を使ってみる
          <ArrowUpRight size={16} aria-hidden />
        </a>
      </div>
    </aside>
  );
}
