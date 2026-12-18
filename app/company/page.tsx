'use client';

import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { ArrowLeft, Code, Mail, Calendar } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';

export default function CompanyInfoPage() {
  const { language } = useLanguage();

  const content = {
    ja: {
      title: 'About ADA Lab',
      subtitle: 'ご依頼の開発も、作りたいサービスも。幅広い分野 × AI を追いかける開発ラボです。',
      info: [
        { icon: Code, label: '活動', value: '受託開発・自社サービス・AI 研究' },
        { icon: Calendar, label: '活動開始', value: '2025年' },
        { icon: Mail, label: 'メール', value: 'info.adalabtech@gmail.com' },
      ],
      sections: [
        {
          title: 'ADA Labとは',
          content: 'ADA Lab は、お客様のご依頼に沿ったサービス開発と、自分たちが作りたいサービスづくりを自由に行っている開発ラボ（組織）です。\n\nAI 駆動開発・AI が自律的に運用する SNS 戦略の研究・3D モデリングなど、幅広い分野 × AI を追求しています。',
        },
        {
          title: '開発スタイル',
          content: '速さは AI で、仕上げは手で。\n\n極端に短い納期の案件はお受けできないことがありますが、企画から一緒に考えて、じっくり形にしたい方に向いています。',
        },
        {
          title: '受託開発について',
          content: 'ご依頼をお受けする場合もあります。\n\n• 納期に余裕がある案件\n• 企画からコーディングまで一貫して任せていただける案件\n\nデザインのみ、コーディングのみといった部分的なご依頼は基本的にお受けしていません。',
        },
        {
          title: '現在のプロダクト',
          content: '• adalab focus — 集中管理アプリ / PWA（公開中）\n• adalab shield — 集中ガード拡張機能（GitHubで公開中・ストア未公開）\n• QRaft — 期限切れしないQRコード（公開中）\n• PuzzMe — 写真をパズルに（公開中）\n• BoolShoot — 弾幕を吸収して撃ち返すアクションゲーム（公開中）\n• ナナシノコエ — 18歳以上向けの匿名の音声通話・チャット（' + (process.env.NEXT_PUBLIC_NANASHINOKOE_LIVE === '1' ? '公開中' : '開発中') + '）\n• Sumio — ページ要約の拡張機能（Chrome ウェブストアで公開中）\n• Rem bot・Navi（開発中）\n\n自分が使いたいものを、自分のペースで作っています。',
        },
        {
          title: 'お問い合わせ',
          content: 'プロダクトへのご質問、ご依頼のご相談など、お気軽にどうぞ。\n\nメール: info.adalabtech@gmail.com\nX: @adasaki_159tech',
        },
      ],
    },
    en: {
      title: 'About ADA Lab',
      subtitle: 'Client work and our own services — a lab exploring many fields × AI.',
      info: [
        { icon: Code, label: 'Work', value: 'Client work, own services, AI research' },
        { icon: Calendar, label: 'Started', value: '2025' },
        { icon: Mail, label: 'Email', value: 'info.adalabtech@gmail.com' },
      ],
      sections: [
        {
          title: 'What is ADA Lab',
          content: 'ADA Lab is a development lab that builds services to match client requests, and freely builds the services we want to make ourselves.\n\nWe explore many fields × AI: AI-driven development, research into AI-run social media strategy, 3D modeling and more.',
        },
        {
          title: 'Development Style',
          content: 'Speed from AI, finish by hand.\n\nWe may not take projects with extremely tight deadlines, but we are a good fit if you want to plan together and build carefully.',
        },
        {
          title: 'About Commissions',
          content: 'I occasionally accept project requests.\n\n• Projects with flexible timelines\n• Projects where I handle everything from planning to coding\n\nI generally don\'t accept partial work like design-only or coding-only requests.',
        },
        {
          title: 'Current Products',
          content: '• adalab focus — study-focus app / PWA (Live)\n• adalab shield — focus-guard extension (Open source on GitHub, not yet in stores)\n• QRaft — QR codes that never expire (Live)\n• PuzzMe — photos into puzzles (Live)\n• BoolShoot — bullet-hell action game where you absorb and fire back (Live)\n• Nanashinokoe — anonymous voice call and chat for adults 18+ (' + (process.env.NEXT_PUBLIC_NANASHINOKOE_LIVE === '1' ? 'Live' : 'In Development') + ')\n• Sumio — page summary extension (Live on the Chrome Web Store)\n• Rem bot, Navi (In Development)\n\nI build what I want to use, at my own pace.',
        },
        {
          title: 'Contact',
          content: 'Feel free to reach out for product questions or project inquiries.\n\nEmail: info.adalabtech@gmail.com\nX: @adasaki_159tech',
        },
      ],
    },
  };

  const t = content[language];

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-background">
        <PageHeader eyebrow="Profile" en="About" label={t.title} sub={t.subtitle} />

      <div className="container mx-auto px-4 pt-12 pb-24">


        {/* 基本情報（キー / 値の行） */}
        <dl className="mb-16 border-b border-border">
          {t.info.map((item) => (
            <div key={item.label} className="grid gap-1 border-t border-border py-5 md:grid-cols-12 md:gap-8">
              <dt className="font-mono text-sm text-muted-foreground md:col-span-4">{item.label}</dt>
              <dd className="text-lg font-semibold break-all md:col-span-8">{item.value}</dd>
            </div>
          ))}
        </dl>

        {/* 本文（左に見出し、右に本文） */}
        <div className="border-b border-border">
          {t.sections.map((section, index) => (
            <section key={index} className="grid gap-4 border-t border-border py-10 md:grid-cols-12 md:gap-8 md:py-14">
              <div className="md:col-span-4">
                <span className="font-mono text-sm text-primary">{String(index + 1).padStart(2, '0')}</span>
                <h2 className="mt-2 text-2xl font-semibold leading-snug">{section.title}</h2>
              </div>
              <p className="md:col-span-8 max-w-[38em] whitespace-pre-line text-base md:text-[17px] leading-[1.95] text-muted-foreground">
                {section.content}
              </p>
            </section>
          ))}
        </div>
      </div>
      </div>
      <Footer />
    </>
  );
}
