'use client';

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { trackCustomEvent } from '@/components/analytics/GoogleAnalytics';
import { nextGames, type GameId } from '@/lib/next-games';

/** 結果画面に出す、ほかのゲームへの案内 */
export function NextGames({ from, className = '' }: { from: GameId; className?: string }) {
  return (
    <nav aria-label="次に遊ぶゲーム" className={`w-full text-left ${className}`}>
      <p className="mb-2 text-[13px] text-muted-foreground">次はこれで遊ぶ</p>
      <ul className="grid grid-cols-2 gap-2">
        {nextGames(from).map((g) => {
          const outside = g.href.startsWith('http');
          const props = {
            onClick: () => trackCustomEvent('next_game_click', { game: from, next: g.id }),
            className:
              'flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card text-foreground transition-colors hover:border-accent',
          };
          const body = (
            <>
              <span className="relative block aspect-[16/7] w-full [@media(max-height:480px)]:hidden">
                <Image src={`/images/games/${g.id}-thumbnail.webp`} alt="" fill sizes="220px" className="object-cover" />
              </span>
              <span className="block p-2">
                <span className="flex items-center gap-1 text-[13px] font-semibold leading-snug">
                  {g.title}
                  {outside && <ArrowUpRight className="h-3 w-3 shrink-0" aria-label="別サイトで開きます" />}
                </span>
                <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">{g.hook}</span>
              </span>
            </>
          );
          return (
            <li key={g.id}>
              {outside ? (
                <a href={g.href} target="_blank" rel="noopener" {...props}>
                  {body}
                </a>
              ) : (
                <Link href={g.href} {...props}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
