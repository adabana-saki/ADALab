'use client';

import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { Code, Mail, Calendar, User, Github } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { JsonLd } from '@/components/seo/JsonLd';
import { PERSON_ID } from '@/lib/seo';
import { Footer } from '@/components/Footer';
import { WorkFigure } from '@/components/works/WorkFigure';
import { getWork } from '@/lib/works';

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
          content: '困ったら、まず自分で作ってみる人です。\n\n勉強に集中できなかったので集中アプリ「adalab focus」を作り、それでも勉強中につい YouTube のショート動画を開いてしまうので、集中している間だけブロックする拡張機能「adalab shield」も作りました。気軽に雑談できる場所がほしくて「ナナシノコエ」を、法律の勉強で判例を読むのに時間がかかるので、判例を【事案・争点・結論】に整理するモードを Sumio に入れています。\n\n大学は台湾で、授業は英語と中国語でした。前の職場では、初めて触る十数種類の外部サービスの API を、公式ドキュメントを読み込み、わからないところは早めに先輩に聞きながら連携していました。調べたことは仕様書や Wiki に残して、次の人が同じ調査をしなくて済むようにするのが好きです。このサイトのブログも、その延長で書いています。\n\n数字や機能は盛らないようにしています。Sumio で、実際は外部に送っていたのに「ローカル処理」と書いていたと気づいたときは、表記を直すだけでなく構成ごと作り替えました。\n\n作るときの決まりは「手元で動く」「迷わせない」「使うものだけ作る」の3つです。',
        },
        {
          title: '経歴',
          content: '• 2021〜2025年 台湾の大学。情報（Python・Java・C#・AI）・EC とマーケティング・外国語の3つを軸に、英語と中国語の授業で学ぶ\n• 2024年 インターン2社：AI 活用のスタートアップで生成 AI サービスのデモ作成、ゲーム開発会社でクイズゲームの機能開発\n• 2024年12月〜2026年2月 SaaS 企業：SaaS 管理サービスで、外部 SaaS との連携、アカウントの自動作成・削除、認証、テスト、業務の自動化を担当\n• 2025年〜 ADA Lab として個人開発。6つのプロダクトを公開中\n\nくわしくは「経歴」のページに、図つきでまとめています。',
        },
        {
          title: '得意なこと',
          content: '• Cloudflare（Workers・Durable Objects・D1・Pages）でのサーバーレス構成と、無料枠に収める設計\n• WebSocket・WebRTC を使ったリアルタイム通信\n• オフラインでも動くローカルファーストな PWA と同期\n• Chrome 拡張（Manifest V3・Side Panel・Chrome 内蔵 AI）\n• Playwright での E2E テスト、GitHub Actions での CI\n• 技術記事と SEO：検索で3か月に約1.4万回表示（LazyVim・Omarchy などの記事）',
        },
        {
          title: 'AI との作り方',
          content: '実装の多くは Claude Code などの AI と一緒に書いています。そのかわり、何を作るか・何を保存しないか・どの構成にするかは自分で決め、仕様書と決定メモに理由を残します。\n\nナナシノコエでは、実装する AI とレビューする AI を別のセッションに分け、AI が自分の変更を自分で承認しない決まりにしました。テストと CI で確かめてから、本番に出すのは自分の手で行います。\n\nAI が書いたコードを自分の言葉で説明できることを大事にしていて、今もコードを読み解きながら理解を深めています。',
        },
        {
          title: 'これからやりたいこと',
          content: 'AI を組み込んだプロダクトづくりと、AI を使った開発の進め方そのものに関わる仕事に興味があります。制作事例では、代表作5つの設計と判断をくわしく書いています。',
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
          content: 'When something bothers me, my first move is to build a fix.\n\nI could not focus while studying, so I built adalab focus. I still kept opening YouTube Shorts, so I built adalab shield to block them while I focus. I wanted a place for casual chats, so I built Nanashinokoe. Reading court cases for my law studies took too long, so Sumio has a mode that sorts a case into facts, issues and holding.\n\nI went to university in Taiwan, with classes in English and Chinese. At my last job I integrated APIs from more than ten external services I had never touched, reading the official docs and asking senior colleagues early when I got stuck. I like writing down what I learn in specs and wikis so the next person does not have to repeat the research — this blog comes from the same habit.\n\nI try not to overstate numbers or features. When I noticed Sumio said “processed locally” while it actually sent text to an external API, I did not just fix the wording — I rebuilt it so the claim became true.\n\nMy three rules: it runs on your device, it never makes you guess, and I only build what I use.',
        },
        {
          title: 'Background',
          content: '• 2021–2025: university in Taiwan — information (Python, Java, C#, AI), e-commerce and marketing, and foreign languages, taught in English and Chinese\n• 2024: two internships — generative AI demos at an AI startup, a quiz feature for a game studio\n• Dec 2024 – Feb 2026: SaaS company — external SaaS integrations, automated account provisioning and deprovisioning, authentication, testing and workflow automation for a SaaS management service\n• 2025 –: building as ADA Lab, six products live\n\nThe Career page has the full timeline with diagrams.',
        },
        {
          title: 'Strengths',
          content: '• Serverless on Cloudflare (Workers, Durable Objects, D1, Pages) designed to fit the free tier\n• Real-time with WebSocket and WebRTC\n• Local-first PWAs with offline sync\n• Chrome extensions (Manifest V3, Side Panel, Chrome built-in AI)\n• E2E tests with Playwright, CI with GitHub Actions\n• Technical writing and SEO: about 14,000 search impressions in three months',
        },
        {
          title: 'How I build with AI',
          content: 'Much of the code is written with AI such as Claude Code. What to build, what not to store and which architecture to use are my decisions, recorded with reasons in specs and decision memos.\n\nFor Nanashinokoe, the implementing AI and the reviewing AI run in separate sessions, and no AI approves its own change. I ship to production by hand after tests and CI pass.\n\nI care about being able to explain AI-written code in my own words, and I keep reading the code to deepen that understanding.',
        },
        {
          title: 'What I want to do next',
          content: 'I am interested in building products with AI inside, and in how teams develop with AI. See the case studies for the design decisions behind five main products.',
        },
        {
          title: 'Contact',
          content: 'Email: info.adalabtech@gmail.com\nX: @adasaki_159tech\nGitHub: github.com/adabana-saki',
        },
      ],
    },
  };

  const t = content[language];
  // 「AI との作り方」に添える図（図の文字は日本語だけ）
  const aiFigure = language === 'ja' ? getWork('nanashinokoe')?.aiFigure : undefined;

  return (
    <>
      <BreadcrumbStructuredData items={[{ name: 'プロフィール', path: '/company' }]} />
      <JsonLd
        id="profile-structured-data"
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url: 'https://adalabtech.com/company',
          mainEntity: { '@type': 'Person', '@id': PERSON_ID, name: 'Adabana Saki', alternateName: 'ADA' },
        }}
      />
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background">
        <PageHeader eyebrow="Profile" en="About" label={t.title} sub={t.subtitle}>
          <div className="md:col-span-12 flex flex-wrap gap-3">
            <Link href="/works" className="btn btn-primary h-9 px-4 text-sm">{language === 'ja' ? '制作事例を見る' : 'See case studies'}</Link>
            <Link href="/career" className="btn h-9 px-4 text-sm border border-border">{language === 'ja' ? '経歴を見る' : 'Career'}</Link>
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
              <div className="md:col-span-8">
                <p className="max-w-[38em] whitespace-pre-line text-base md:text-[17px] leading-[1.95] text-muted-foreground">
                  {section.content}
                </p>
                {section.title === 'AI との作り方' && aiFigure ? (
                  <WorkFigure shot={aiFigure} className="mt-6 max-w-[560px]" />
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </div>
      </main>
      <Footer />
    </>
  );
}
