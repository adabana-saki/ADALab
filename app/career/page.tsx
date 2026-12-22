import type { Metadata } from 'next';
import Link from 'next/link';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { PageHeader } from '@/components/design/PageHeader';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { CareerLog } from '@/components/career/CareerLog';
import { skillMatrix, skillContexts, type Use } from '@/lib/career';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: '経歴｜Adabana Saki — SaaS 連携・認証・AI 活用',
  description:
    'Adabana Saki（ADA Lab）の経歴。台湾の大学（情報・EC とマーケティング・外国語）、AI スタートアップとゲーム開発のインターン、SaaS 管理サービスでの外部 SaaS 連携・アカウントの自動作成と削除・認証・テスト・業務の自動化、そして個人開発まで。',
  alternates: { canonical: `${SITE_CONFIG.url}/career` },
  openGraph: {
    title: '経歴 | Adabana Saki（ADA Lab）',
    description: '大学・インターン・SaaS 連携の仕事・個人開発の経歴を git log の形でまとめました。',
    url: `${SITE_CONFIG.url}/career`,
    type: 'profile',
    locale: 'ja_JP',
    images: [{ url: '/images/og/career.png', width: 1200, height: 630, alt: '経歴 | Adabana Saki' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/og/career.png'] },
};

function Mark({ use }: { use: Use }) {
  if (use === true) return <span aria-label="しっかり使った" className="inline-block h-3 w-3 rounded-full bg-accent" />;
  if (use === 'light') return <span aria-label="軽く使った" className="inline-block h-3 w-3 rounded-full border-2 border-accent" />;
  return <span aria-label="使っていない" className="inline-block h-px w-3 bg-border" />;
}

export default function CareerPage() {
  return (
    <>
      <BreadcrumbStructuredData items={[{ name: '経歴', path: '/career' }]} />
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background">
        <PageHeader
          eyebrow="Profile"
          en="Career"
          label="経歴"
          sub="大学、インターン、SaaS 連携の仕事、個人開発を、git log の形で並べました。枝は「仕事・インターン」「個人開発」「大学」の3本です。行を押すと、やったことと身についたスキルが開きます。"
          meta={[
            { value: '2', label: 'Interns' },
            { value: '1y2m', label: 'SaaS dev' },
            { value: '6', label: 'Live apps' },
          ]}
        />

        <div className="container mx-auto px-4 pt-10 pb-24">
          {/* README：いまの状態を一目で */}
          <section aria-labelledby="readme" className="grid gap-6 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-4">
              <p className="font-mono text-sm text-accent">README.md</p>
              <h2 id="readme" className="mt-2 text-2xl font-semibold">いまの状態</h2>
            </div>
            <dl className="md:col-span-8 grid gap-x-8 gap-y-4 border-t border-border pt-5 sm:grid-cols-2">
              {[
                ['得意', '外部 API 連携、認証（OAuth・AWS IAM）、テスト、Cloudflare での個人開発'],
                ['興味', 'AI を組み込んだプロダクトと、AI を使った開発の進め方'],
                ['言語', '日本語（母語）・中国語（日常会話）・英語（技術文書の読み書き）'],
                ['探しているもの', '研修や OJT のある環境で、基礎から学びながら AI 活用のプロダクトに関われる仕事'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-mono text-[12px] text-muted-foreground">{k}</dt>
                  <dd className="mt-1 text-[15px] leading-relaxed">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* git log */}
          <section aria-labelledby="log" className="mt-16 md:mt-20">
            <p className="font-mono text-sm text-accent">git log --graph</p>
            <h2 id="log" className="mt-2 mb-6 text-2xl font-semibold">これまで</h2>
            <CareerLog />
          </section>

          {/* スキル × 場面 */}
          <section aria-labelledby="matrix" className="mt-16 md:mt-20">
            <p className="font-mono text-sm text-accent">skills.csv</p>
            <h2 id="matrix" className="mt-2 text-2xl font-semibold">どこで使ったか</h2>
            <p className="mt-2 max-w-[40em] text-[15px] leading-relaxed text-muted-foreground">
              点数や％でなく、そのスキルを「どの場面で使ったか」で示しています。
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border font-mono text-[12px] text-muted-foreground">
                    <th scope="col" className="py-2 pr-4 font-normal">skill</th>
                    {skillContexts.map((c) => (
                      <th key={c} scope="col" className="w-[16%] py-2 text-center font-normal">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {skillMatrix.map((row) => (
                    <tr key={row.skill} className="border-b border-border hover:bg-surface-2/40">
                      <th scope="row" className="py-3 pr-4 text-[15px] font-medium">{row.skill}</th>
                      {row.use.map((u, i) => (
                        <td key={skillContexts[i]} className="py-3 text-center"><Mark use={u} /></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-2"><Mark use={true} /> しっかり使った</span>
              <span className="inline-flex items-center gap-2"><Mark use="light" /> 軽く使った</span>
            </p>
          </section>

          <nav aria-label="関連ページ" className="mt-16 grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
            {[
              { href: '/works', k: 'cd ../works', v: '代表作5つの設計と判断' },
              { href: '/company', k: 'cat profile.md', v: '自己紹介と AI との作り方' },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="group bg-background p-5 hover:bg-surface-2/50">
                <span className="font-mono text-[13px] text-accent">$ {l.k}</span>
                <span className="mt-1 block text-[15px] group-hover:underline group-hover:underline-offset-4">{l.v} →</span>
              </Link>
            ))}
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}
