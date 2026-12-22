'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { scrollToSection } from '@/hooks/useKeyboardShortcuts';
import { useLanguage } from '@/contexts/LanguageContext';
import { PokeButton } from '@/components/lab/PokeButton';
import { newsData } from '@/lib/news';

/**
 * トップの見出し。左に主張と2つのボタン、右に回路で描いたロゴの A（スマホは A が上）。
 * 上の小さなピルは最新のお知らせ（lib/news.ts の先頭）。
 */
export function Hero() {
  const { language } = useLanguage();
  const ja = language === 'ja';
  const latest = newsData[language][0];

  return (
    <section id="home" className="relative pt-[60px]">
      <div className="container mx-auto px-4 pt-4 md:pt-10 lg:pt-14">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:items-center lg:gap-14">
          {/* ロゴの A。動く回路（HomeContent の LabCanvas）がここに A を描く。画像は、動くまでと動かない端末用 */}
          <div data-lab-logo className="relative mx-auto h-[210px] w-[230px] sm:h-[280px] sm:w-[300px] lg:order-last lg:h-[440px] lg:w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-lab src="/images/lab/circuit-a.svg" alt="" width={900} height={880} className="lab-fallback absolute inset-0 m-auto h-full w-auto" />
          </div>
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
                  Building what I want —
                  <span className="block text-muted-foreground">with AI, and with care.</span>
                </>
              )}
            </h1>
            <div className="mt-7 max-w-[36em]">
              <p className="text-base leading-[1.85] text-muted-foreground">
                {ja
                  ? 'Adabana Saki の個人開発ラボです。自分の困りごとから、集中アプリ・匿名通話・AI 要約拡張・オンライン対戦ゲームを作って公開しています。AI で速く作り、設計の判断と検証は自分で。'
                  : 'The personal development lab of Adabana Saki. From my own problems I build and ship a focus app, anonymous voice chat, an AI summary extension and online multiplayer games — fast with AI, with the design decisions and verification done by me.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => scrollToSection('projects')} className="btn btn-primary">
                  {ja ? 'つくったものを見る' : 'See my work'}
                  <ArrowRight size={18} strokeWidth={1.6} />
                </button>
                <Link href="/works" className="btn">
                  {ja ? '制作事例を読む' : 'Read case studies'}
                </Link>
              </div>
              <div className="lab-when-ready mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] leading-[1.7] text-muted-foreground">
                <span>{ja ? '背景の配線は、文字とカードをよける道順を、いまこのページで計算しています。' : 'The wiring behind this page is computed live, routing around the text and cards.'}</span>
                <PokeButton>{ja ? '引き直す' : 'Reroute'}</PokeButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
