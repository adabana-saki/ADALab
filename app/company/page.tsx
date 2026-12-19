'use client';

import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { Code, Mail, Calendar, User, Github } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';

export default function CompanyInfoPage() {
  const { language } = useLanguage();

  const content = {
    ja: {
      title: 'プロフィール',
      subtitle: 'ADA Lab は Adabana Saki（ADA）の個人開発ラボです。自分の困りごとから作り、AI で速く作って、設計の判断と検証は自分でやります。',
      info: [
        { icon: User, label: '名前', value: 'Adabana Saki（ADA）' },
        { icon: Code, label: 'やっていること', value: '個人開発（Web・ブラウザ拡張・リアルタイム通信）と技術ブログ' },
        { icon: Calendar, label: '活動開始', value: '2025年' },
        { icon: Github, label: 'GitHub', value: 'github.com/adabana-saki' },
        { icon: Mail, label: 'メール', value: 'info.adalabtech@gmail.com' },
      ],
      sections: [
        {
          title: '自己紹介',
          content: '困ったら、まず自分で作ってみる人です。\n\n勉強に集中できなかったので集中アプリ「adalab focus」を作り、気軽に雑談できる場所がほしくて「ナナシノコエ」を作りました。法律の勉強で判例を読むのに時間がかかるので、要約拡張の Sumio には判例を【事案・争点・結論】に整理するモードを入れています。\n\n大学は台湾で、授業は英語と中国語でした。言葉も環境も違う中で、わからないことは調べて、聞いて、試してみる癖がつきました。新しい Linux 環境やエディタが出るとつい入れて触ってしまい、そのまま記事にしています。\n\n数字や機能は盛らないようにしています。Sumio で、実際は外部に送っていたのに「ローカル処理」と書いていたと気づいたときは、表記を直すだけでなく構成ごと作り替えました。ナナシノコエも、法律の線引きを調べてから公開しています。\n\n作るときの決まりは「手元で動く」「迷わせない」「使うものだけ作る」の3つです。',
        },
        {
          title: '経歴',
          content: '• 台湾の大学で情報を専攻（2025年卒業）。英語と中国語で学ぶ\n• 2024年 インターン2社：AI 活用サービスのデモ作成（Python / TypeScript）、ゲームの新しいクイズ機能の開発とバグ修正（C#）\n• 2024年12月〜2026年2月 SaaS 企業：SaaS 管理サービスの API 連携、アカウントの自動作成・削除の仕組みづくり、技術文書の作成\n• 2025年〜 ADA Lab として個人開発を続け、6つのプロダクトを公開中',
        },
        {
          title: '得意なこと',
          content: '• Cloudflare（Workers・Durable Objects・D1・Pages）でのサーバーレス構成と、無料枠に収める設計\n• WebSocket・WebRTC を使ったリアルタイム通信\n• オフラインでも動くローカルファーストな PWA と同期\n• Chrome 拡張（Manifest V3・Side Panel・Chrome 内蔵 AI）\n• Playwright での E2E テスト、GitHub Actions での CI\n• 技術記事と SEO：検索で3か月に約1.4万回表示（LazyVim・Omarchy などの記事）',
        },
        {
          title: 'AI との作り方',
          content: '実装の多くは Claude Code などの AI と一緒に書いています。そのかわり、何を作るか・何を保存しないか・どの構成にするかは自分で決め、仕様書と決定メモに理由を残します。\n\nナナシノコエでは、実装する AI とレビューする AI を別のセッションに分け、AI が自分の変更を自分で承認しない決まりにしました。テストと CI で確かめてから、本番に出すのは自分の手で行います。',
        },
        {
          title: 'これからやりたいこと',
          content: 'AI を組み込んだプロダクトづくりと、AI を使った開発の進め方そのものに関わる仕事に興味があります。制作事例では、代表作3つの設計と判断をくわしく書いています。',
        },
        {
          title: '連絡先',
          content: 'メール: info.adalabtech@gmail.com\nX: @adasaki_159tech\nGitHub: github.com/adabana-saki',
        },
      ],
    },
    en: {
      title: 'Profile',
      subtitle: 'ADA Lab is the personal development lab of Adabana Saki (ADA). I build from my own problems, move fast with AI, and make the design decisions and verification myself.',
      info: [
        { icon: User, label: 'Name', value: 'Adabana Saki (ADA)' },
        { icon: Code, label: 'Focus', value: 'Personal products (web, browser extensions, real-time) and a tech blog' },
        { icon: Calendar, label: 'Since', value: '2025' },
        { icon: Github, label: 'GitHub', value: 'github.com/adabana-saki' },
        { icon: Mail, label: 'Email', value: 'info.adalabtech@gmail.com' },
      ],
      sections: [
        {
          title: 'About me',
          content: 'When something bothers me, my first move is to build a fix.\n\nI could not focus while studying, so I built adalab focus. I wanted a place for casual chats, so I built Nanashinokoe. Reading court cases for my law studies took too long, so Sumio has a mode that sorts a case into facts, issues and holding.\n\nI went to university in Taiwan, with classes in English and Chinese. Living with a different language and culture taught me to look things up, ask, and try. When a new Linux setup or editor comes out, I install it, play with it, and write about it.\n\nI try not to overstate numbers or features. When I noticed Sumio said “processed locally” while it actually sent text to an external API, I did not just fix the wording — I rebuilt it so the claim became true. For Nanashinokoe, I researched the legal lines before launch.\n\nMy three rules: it runs on your device, it never makes you guess, and I only build what I use.',
        },
        {
          title: 'Background',
          content: '• Information studies at a university in Taiwan (graduated 2025), taught in English and Chinese\n• 2024: two internships — AI service demos (Python / TypeScript), a new quiz feature and bug fixes for a game (C#)\n• Dec 2024 – Feb 2026: SaaS company — API integrations for a SaaS management service, automated account provisioning and deprovisioning, technical documentation\n• 2025 –: building as ADA Lab, six products live',
        },
        {
          title: 'Strengths',
          content: '• Serverless on Cloudflare (Workers, Durable Objects, D1, Pages) designed to fit the free tier\n• Real-time with WebSocket and WebRTC\n• Local-first PWAs with offline sync\n• Chrome extensions (Manifest V3, Side Panel, Chrome built-in AI)\n• E2E tests with Playwright, CI with GitHub Actions\n• Technical writing and SEO: about 14,000 search impressions in three months',
        },
        {
          title: 'How I build with AI',
          content: 'Much of the code is written with AI such as Claude Code. What to build, what not to store and which architecture to use are my decisions, recorded with reasons in specs and decision memos.\n\nFor Nanashinokoe, the implementing AI and the reviewing AI run in separate sessions, and no AI approves its own change. I ship to production by hand after tests and CI pass.',
        },
        {
          title: 'What I want to do next',
          content: 'I am interested in building products with AI inside, and in how teams develop with AI. See the case studies for the design decisions behind three main products.',
        },
        {
          title: 'Contact',
          content: 'Email: info.adalabtech@gmail.com\nX: @adasaki_159tech\nGitHub: github.com/adabana-saki',
        },
      ],
    },
  };

  const t = content[language];

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-background">
        <PageHeader eyebrow="Profile" en="About" label={t.title} sub={t.subtitle}>
          <div className="md:col-span-12 flex flex-wrap gap-3">
            <Link href="/works" className="btn btn-primary h-9 px-4 text-sm">{language === 'ja' ? '制作事例を見る' : 'See case studies'}</Link>
            <Link href="/products" className="btn h-9 px-4 text-sm border border-border">{language === 'ja' ? '製品一覧' : 'All products'}</Link>
          </div>
        </PageHeader>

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
