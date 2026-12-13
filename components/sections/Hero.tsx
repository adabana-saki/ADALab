'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { scrollToSection } from '@/hooks/useKeyboardShortcuts';
import { useLanguage } from '@/contexts/LanguageContext';
import { newsData } from '@/lib/news';

/**
 * トップの見出し（02 計器）。左に主張、右に説明と2つのボタン。
 * 上の小さなピルは最新のお知らせ（lib/news.ts の先頭）。
 */
export function Hero() {
  const { language } = useLanguage();
  const ja = language === 'ja';
  const latest = newsData[language][0];

  return (
    <section id="home" className="relative pt-[60px]">
      <div className="container mx-auto px-4 pt-14 md:pt-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:items-end lg:gap-20">
          <div className="min-w-0">
            {latest ? (
              <Link
                href="/news"
                className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-line-strong py-1 pl-1.5 pr-3 text-xs text-muted-foreground transition-colors hover:border-subtle hover:text-foreground"
              >
                <span className="shrink-0 rounded-full bg-accent/15 px-[7px] font-mono text-[11px] font-medium leading-[18px] text-accent">
                  NEW
                </span>
                <span className="truncate">{latest.title}</span>
              </Link>
            ) : null}
            <h1 className="mt-6 text-[36px] font-semibold leading-[1.2] tracking-[-0.025em] sm:text-[48px] lg:text-[60px] md:[word-break:keep-all]">
              {ja ? (
                <>
                  作りたいものを、
                  <br />
                  AI と一緒に、
                  <span className="block text-muted-foreground">ちゃんと形に。</span>
                </>
              ) : (
                <>
                  Building what we want —
                  <span className="block text-muted-foreground">with AI, and with care.</span>
                </>
              )}
            </h1>
          </div>

          <div className="lg:pb-1.5">
            <p className="text-base leading-[1.85] text-muted-foreground">
              {ja
                ? 'ご依頼の開発も、自分たちのサービスも。AI 駆動開発、AI × SNS 戦略、3D モデリングまで。いろいろな分野 × AI を追いかける開発ラボです。'
                : 'ADA Lab builds services for clients and the services we want to make ourselves. We explore many fields × AI: AI-driven development, AI-run social media strategy, 3D modeling and more.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => scrollToSection('projects')} className="btn btn-primary">
                {ja ? 'つくったものを見る' : 'See our work'}
                <ArrowRight size={18} strokeWidth={1.6} />
              </button>
              <button type="button" onClick={() => scrollToSection('contact')} className="btn">
                {ja ? '開発を相談する' : 'Talk to us'}
                <span className="kbd hidden sm:inline-grid" aria-hidden="true">C</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
