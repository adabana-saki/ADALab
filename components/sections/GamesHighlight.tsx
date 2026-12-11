'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/design/SectionHeading';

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
  { title: 'BoolShoot', ja: '弾幕を吸収してスキルをクラフト', thumbnail: '/images/games/boolshoot-thumbnail.png', href: `https://boolshoot.adalabtech.com/${UTM}`, external: true, isNew: true },
  { title: 'PuzzMe', ja: '写真がパズルに', thumbnail: '/images/games/puzzme-thumbnail.png', href: `https://puzzme.adalabtech.com/${UTM}`, external: true, isNew: true },
  { title: 'Tetris', ja: 'オンライン対戦つきテトリス', thumbnail: '/images/games/tetris-thumbnail.png', href: '/games/tetris', online: true },
  { title: 'Reversi', ja: 'AI と対戦・オンライン対戦', thumbnail: '/images/games/othello-thumbnail.png', href: '/games/othello', online: true },
  { title: '2048', ja: '数字をつなげて 2048 へ', thumbnail: '/images/games/2048-thumbnail.png', href: '/games/2048' },
  { title: 'Typing', ja: '日本語・英語・コードのタイピング', thumbnail: '/images/games/typing-thumbnail.png', href: '/games/typing' },
  { title: 'Snake', ja: 'エサを食べて伸びる', thumbnail: '/images/games/snake-thumbnail.png', href: '/games/snake' },
  { title: 'Minesweeper', ja: '地雷を避けて全マスを開く', thumbnail: '/images/games/minesweeper-thumbnail.png', href: '/games/minesweeper' },
];

export function GamesHighlight() {
  const stripRef = useRef<HTMLUListElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 720), behavior: 'smooth' });
  };

  return (
    <section id="games" className="relative overflow-hidden py-24 md:py-36">
      <div className="container mx-auto px-4">
        <SectionHeading
          index="02"
          en="Games"
          label="ゲーム"
          sub="ブラウザですぐ遊べるミニゲーム。テトリスとリバーシはオンライン対戦も。"
        />
        <div className="-mt-4 mb-8 flex items-center justify-between gap-4">
          <Link
            href="/games"
            className="group inline-flex items-center gap-3 font-grotesk text-sm font-medium uppercase tracking-[0.18em] hover:text-primary"
          >
            全 {GAMES.length} 本を見る
            <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="前のゲームへ"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-foreground/30 transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              <ArrowLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="次のゲームへ"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-foreground/30 transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              <ArrowRight size={20} />
            </button>
          </div>
        </div>

      {/* 横に流れるフィルム状の一覧（左端は本文にそろえ、右は画面端まで流す） */}
      <ul
        ref={stripRef}
        className="mr-[calc(50%-50vw)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-6 pr-4 md:gap-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {GAMES.map((g, i) => {
          const inner = (
            <>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                <Image
                  src={g.thumbnail}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 420px, 80vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
                <div className="absolute left-4 right-4 top-4 flex items-center justify-between font-grotesk text-xs font-medium uppercase tracking-[0.18em] text-white/90">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <span className="flex gap-2">
                    {g.isNew && <span className="rounded-full bg-primary px-2.5 py-1 text-primary-foreground">New</span>}
                    {g.online && <span className="rounded-full border border-white/50 px-2.5 py-1">Online</span>}
                  </span>
                </div>
                <span className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-black opacity-0 transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <ArrowUpRight size={22} />
                </span>
              </div>
              <h3 className="mt-4 font-grotesk text-3xl md:text-4xl font-bold tracking-[-0.03em] transition-colors group-hover:text-primary">
                {g.title}
              </h3>
              <p className="mt-1 text-sm md:text-base text-muted-foreground">{g.ja}</p>
            </>
          );
          return (
            <li key={g.title} className="w-[80vw] shrink-0 snap-start sm:w-[360px] md:w-[420px]">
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
