'use client';

import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { scrollToSection } from '@/hooks/useKeyboardShortcuts';
import { useLanguage } from '@/contexts/LanguageContext';
import { Marquee } from '../design/Marquee';

const MARQUEE = ['Offline first', 'No ads', 'No tracking', 'Built solo', 'Free to use', 'Made in Japan'];

export function Hero() {
  const { language } = useLanguage();
  const reduce = useReducedMotion();
  const ja = language === 'ja';

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden pt-20">
      {/* 方眼（レイアウトの区切り線として見せる） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[size:calc(100%/6)_100%] md:bg-[size:calc(100%/12)_100%] bg-[linear-gradient(to_right,hsl(var(--foreground)/0.06)_1px,transparent_1px)]"
      />

      <div className="container relative z-10 mx-auto flex flex-1 flex-col px-4">
        {/* 上段のメタ情報 */}
        <motion.div
          {...rise(0.05)}
          className="flex items-start justify-between gap-6 border-b border-foreground/15 pb-4 pt-6 text-xs md:text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground"
        >
          <span>{ja ? '個人開発ラボ' : 'Independent software lab'}</span>
          <span className="hidden sm:inline">Since 2025</span>
          <span>{ja ? '学習・集中・道具' : 'Study / Focus / Tools'}</span>
        </motion.div>

        {/* 主張（H1） */}
        <div className="grid flex-1 content-center gap-10 py-12 md:grid-cols-12 md:py-16">
          <motion.h1
            {...rise(0.15)}
            className="md:col-span-8 text-[clamp(2.1rem,4.4vw,4.25rem)] font-bold leading-[1.15] tracking-[-0.02em] min-w-0 md:[word-break:keep-all]"
          >
            {ja ? (
              <>
                集中できない人のための、
                <br className="hidden sm:block" />
                集中アプリ。
              </>
            ) : (
              <>A focus app for people who can’t focus.</>
            )}
          </motion.h1>

          <motion.div {...rise(0.3)} className="md:col-span-4 md:self-end">
            <p className="text-base md:text-lg leading-relaxed text-muted-foreground">
              {ja
                ? 'adalab focus — ポモドーロ・TODO・学習記録・誘惑サイトブロックを1つに。無料で今日から使えます。'
                : 'adalab focus — Pomodoro, to-dos, a study log and a site blocker in one. Free, and usable today.'}
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <a
                href="https://study.adalabtech.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-between gap-6 whitespace-nowrap rounded-full bg-foreground px-6 py-4 font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {ja ? '今すぐ使う（無料）' : 'Use it now (free)'}
                <ArrowUpRight size={20} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="group inline-flex items-center justify-between gap-6 whitespace-nowrap rounded-full border border-foreground/30 px-6 py-4 font-semibold transition-colors hover:border-foreground"
              >
                {ja ? 'つくったもの' : 'Our work'}
                <ArrowDown size={20} className="transition-transform group-hover:translate-y-0.5" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* 画面幅いっぱいのロゴ */}
        <motion.p
          aria-hidden="true"
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0, y: '18%' },
                animate: { opacity: 1, y: 0 },
                transition: { duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] as const },
              })}
          className="select-none whitespace-nowrap text-center font-grotesk font-bold uppercase leading-[0.78] tracking-[-0.06em] text-[clamp(4.5rem,23.5vw,24rem)]"
        >
          ADA<span className="text-primary">.</span>LAB
        </motion.p>
      </div>

      <Marquee items={MARQUEE} className="relative z-10 mt-6 bg-background" />
    </section>
  );
}
