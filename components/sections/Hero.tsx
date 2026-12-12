'use client';

import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { scrollToSection } from '@/hooks/useKeyboardShortcuts';
import { useLanguage } from '@/contexts/LanguageContext';
import { Marquee } from '../design/Marquee';

const MARQUEE = ['AI-driven development', 'Web apps', 'Browser extensions', 'AI × Social media', '3D modeling', 'Made in Japan'];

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
          className="flex items-start justify-between gap-6 border-b border-foreground/15 pb-4 pt-6 text-xs md:text-sm font-mono uppercase tracking-[0.06em] text-muted-foreground"
        >
          <span>Software &amp; AI Lab</span>
          <span className="hidden sm:inline">Since 2025</span>
          <span>Web / AI / 3D</span>
        </motion.div>

        {/* 主張（H1） */}
        <div className="grid flex-1 content-center gap-10 py-12 md:grid-cols-12 md:py-16">
          <motion.h1
            {...rise(0.15)}
            className="md:col-span-8 text-[clamp(2.1rem,4.4vw,4.25rem)] font-bold leading-[1.15] tracking-[-0.02em] min-w-0 md:[word-break:keep-all]"
          >
            {ja ? (
              <>
                作りたいものを、
                <br className="hidden sm:block" />
                AI と一緒に、ちゃんと形に。
              </>
            ) : (
              <>Building what we want — with AI, and with care.</>
            )}
          </motion.h1>

          <motion.div {...rise(0.3)} className="md:col-span-4 md:self-end">
            <p className="text-base md:text-[17px] leading-[1.9] text-foreground/85">
              {ja
                ? 'ADA Lab は、ご依頼に合わせたサービス開発と、自分たちが作りたいサービスづくりを自由に行っている開発ラボです。AI 駆動開発・AI × SNS 戦略・3D モデリングなど、いろいろな分野 × AI を追いかけています。'
                : 'ADA Lab builds services for clients and the services we want to make ourselves. We explore many fields × AI: AI-driven development, AI-run social media strategy, 3D modeling and more.'}
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="group inline-flex items-center justify-between gap-6 whitespace-nowrap rounded-full bg-foreground px-6 py-4 font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {ja ? 'つくったものを見る' : 'See our work'}
                <ArrowDown size={20} className="transition-transform group-hover:translate-y-0.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="group inline-flex items-center justify-between gap-6 whitespace-nowrap rounded-full border border-foreground/30 px-6 py-4 font-semibold transition-colors hover:border-foreground"
              >
                {ja ? '開発を相談する' : 'Talk to us'}
                <ArrowUpRight size={20} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
          className="select-none whitespace-nowrap text-center font-grotesk font-semibold uppercase leading-[0.8] tracking-[-0.055em] text-[clamp(4.5rem,23.5vw,24rem)]"
        >
          ADA<span className="caret-blink text-primary">.</span>LAB
        </motion.p>
      </div>

      <Marquee items={MARQUEE} className="relative z-10 mt-6 bg-background" />
    </section>
  );
}
