'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/design/SectionHeading';
import { BOOLSHOOT } from '@/lib/boolshoot';

interface Game {
  title: string;
  ja: string;
  thumbnail: string;
  href: string;
  external?: boolean;
  isNew?: boolean;
  online?: boolean;
}

const UTM = '?utm_source=adalabtech&utm_medium=home&utm_campaign=games_strip';

const GAMES: Game[] = [
  { title: 'この先ワナあり', ja: 'みんなで作る初見殺しゲーム', thumbnail: '/images/games/konosakiwana-thumbnail.webp', href: 'https://konosakiwana.adalab.workers.dev/?f=a1', external: true, isNew: true },
  { title: BOOLSHOOT.name.ja, ja: '弾幕を喰って撃ち返すシューティング', thumbnail: '/images/games/boolshoot-play.webp', href: `${BOOLSHOOT.url}/${UTM}`, external: true, isNew: true },
  { title: 'PuzzMe', ja: '写真がパズルに', thumbnail: '/images/games/puzzme-thumbnail.webp', href: `https://puzzme.adalabtech.com/${UTM}`, external: true, isNew: true },
  { title: '2048 Tetris', ja: '落ちてくる数字を合体、2048×テトリス', thumbnail: '/images/games/2048-tetris-thumbnail.webp', href: '/games/2048-tetris', isNew: true },
  { title: 'Typing Tetris', ja: '打ち切ると落ちる、テトリス×タイピング', thumbnail: '/images/games/typing-tetris-thumbnail.webp', href: '/games/typing-tetris', isNew: true },
  { title: 'Tetris', ja: 'オンライン対戦つきテトリス', thumbnail: '/images/games/tetris-thumbnail.webp', href: '/games/tetris', online: true },
  { title: 'Reversi', ja: 'AI と対戦・オンライン対戦', thumbnail: '/images/games/othello-thumbnail.webp', href: '/games/othello', online: true },
  { title: '2048', ja: '数字をつなげて 2048 へ', thumbnail: '/images/games/2048-thumbnail.webp', href: '/games/2048' },
  { title: 'Typing', ja: '日本語・英語・コードのタイピング', thumbnail: '/images/games/typing-thumbnail.webp', href: '/games/typing' },
  { title: 'Snake', ja: 'エサを食べて伸びる', thumbnail: '/images/games/snake-thumbnail.webp', href: '/games/snake' },
  { title: 'Minesweeper', ja: '地雷を避けて全マスを開く', thumbnail: '/images/games/minesweeper-thumbnail.webp', href: '/games/minesweeper' },
];

export function GamesHighlight() {
  const stripRef = useRef<HTMLUListElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 720), behavior: 'smooth' });
  };

  return (
    <section id="games" className="relative overflow-hidden pt-20 md:pt-24">
      <div className="container mx-auto px-4">
        <SectionHeading
          index="02"
          en="Games"
          label="ゲーム"
          sub="ブラウザで、すぐ遊べる。テトリス・2048・タイピングなど8タイトルはオンライン対戦にも対応。"
          className="!mb-4"
        />
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/games"
            className="group inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          >
            すべてのゲームへ
            <ArrowUpRight size={16} strokeWidth={1.6} />
          </Link>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="前のゲームへ"
              className="flex h-8 w-8 items-center justify-center rounded-btn border border-line-strong bg-card text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <ArrowLeft size={16} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="次のゲームへ"
              className="flex h-8 w-8 items-center justify-center rounded-btn border border-line-strong bg-card text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <ArrowRight size={16} strokeWidth={1.6} />
            </button>
          </div>
        </div>

      {/* 横に流れるフィルム状の一覧（左端は本文にそろえ、右は画面端まで流す） */}
      <ul
        ref={stripRef}
        className="mr-[calc(50%-50vw)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {GAMES.map((g) => {
          const inner = (
            <>
              <div className="relative aspect-[4/3] overflow-hidden rounded-panel border border-border bg-card">
                <Image
                  src={g.thumbnail}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 420px, 80vw"
                  className="object-cover"
                />
                <div className="absolute left-3 right-3 top-3 flex items-center justify-end">
                  <span className="flex gap-2">
                    {g.isNew && <span className="chip chip-dot chip-now bg-background/90">NEW</span>}
                    {g.online && <span className="chip bg-background/90">Online</span>}
                  </span>
                </div>
              </div>
              <h3 className="mt-3 text-base font-semibold group-hover:underline group-hover:underline-offset-4 group-hover:decoration-line-strong">
                {g.title}
              </h3>
              <p className="mt-0.5 text-[13px] text-muted-foreground">{g.ja}</p>
            </>
          );
          return (
            <li key={g.title} className="w-[72vw] shrink-0 snap-start sm:w-[280px] md:w-[300px]">
              {g.external ? (
                <a href={g.href} target="_blank" rel="noopener noreferrer" className="group block focus-visible:outline-none">
                  {inner}
                </a>
              ) : (
                <Link href={g.href} className="group block focus-visible:outline-none">
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      </div>
    </section>
  );
}
