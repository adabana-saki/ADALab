import { getPostBySlug, getAllSlugs, getAllPosts, getAllCategories, getSeriesForPost } from '@/lib/blog';
import { MDXContent } from '@/components/blog/MDXContent';
import { JaPhrase } from '@/components/design/JaPhrase';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { ShareButtons } from '@/components/blog/ShareButtons';
import { RelatedPosts } from '@/components/blog/RelatedPosts';
import { SeriesNavigation } from '@/components/blog/SeriesNavigation';
import { ArticleEngagement, ArticleLikeSection } from '@/components/blog/ArticleEngagement';
import { ArticleWithEngagement } from './ArticleWithEngagement';
import { ArticleStructuredData } from '@/components/ArticleStructuredData';
import { GiscusComments } from '@/components/blog/GiscusComments';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Clock, Tag, ArrowLeft, User, BookOpen } from 'lucide-react';
import type { Metadata } from 'next';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { formatDotDate, toIsoJst } from '@/lib/seo';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: 'Not Found' };

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://adalabtech.com';
  const ogImageUrl = `${baseUrl}/og/${slug}/og-image.png`;

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: {
      canonical: `${baseUrl}/blog/${slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      url: `${baseUrl}/blog/${slug}`,
      siteName: 'ADA Lab',
      locale: 'ja_JP',
      publishedTime: toIsoJst(post.date),
      modifiedTime: toIsoJst(post.updated || post.date),
      authors: [`${baseUrl}/company`],
      tags: post.tags,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [ogImageUrl],
    },
  };
}

export function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  const allPosts = getAllPosts();

  if (!post) {
    notFound();
  }

  // シリーズ情報を取得
  const seriesInfo = getSeriesForPost(slug);

  return (
    <>
      <ArticleStructuredData
        title={post.title}
        description={post.description}
        slug={post.slug}
        date={post.date}
        updated={post.updated}
        category={getAllCategories().find((c) => c.slug === post.category)?.name}
        tags={post.tags}
      />
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background pb-16">
        {/* 記事ヘッダー（全幅） */}
        <header className="relative overflow-hidden pt-28 md:pt-36">
          <div className="container relative mx-auto px-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-4 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
              <Link href="/blog" className="inline-flex items-center gap-2 hover:text-primary transition-colors">
                <ArrowLeft size={14} />
                Journal
              </Link>
              <span className="flex flex-wrap items-center gap-x-5 gap-y-1">
                {post.category && <span className="chip">{post.category}</span>}
                {seriesInfo && (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen size={13} />
                    {seriesInfo.series.title} {seriesInfo.currentIndex + 1}/{seriesInfo.series.posts.length}
                  </span>
                )}
              </span>
            </div>

            <h1 className="mt-8 md:mt-10 max-w-4xl text-[28px] md:text-[40px] font-semibold leading-[1.25] tracking-[-0.02em]">
              <JaPhrase text={post.title} />
            </h1>

            <div className="mt-10 grid gap-8 border-b border-border pb-8 md:grid-cols-12 md:pb-10">
              <p className="md:col-span-7 text-base leading-[1.85] text-muted-foreground">
                {post.description}
              </p>
              <dl className="md:col-span-5 grid grid-cols-2 sm:grid-cols-[auto_auto_1fr] gap-x-6 gap-y-4 self-end">
                <div className="border-l border-border pl-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">Date</dt>
                  <dd className="mt-1 whitespace-nowrap text-sm font-medium tnum"><Calendar size={13} className="mr-1 inline -mt-0.5 opacity-60" /><time dateTime={toIsoJst(post.date)}>{formatDotDate(post.date)}</time>
                    {post.updated && (
                      <span className="mt-1 block text-xs font-normal text-muted-foreground">
                        更新 <time dateTime={toIsoJst(post.updated)}>{formatDotDate(post.updated)}</time>
                      </span>
                    )}
                  </dd>
                </div>
                <div className="border-l border-border pl-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">Read</dt>
                  <dd className="mt-1 whitespace-nowrap text-sm font-medium tnum"><Clock size={13} className="mr-1 inline -mt-0.5 opacity-60" />{post.readingTime}</dd>
                </div>
                <div className="col-span-2 sm:col-span-1 border-l border-border pl-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">Author</dt>
                  <dd className="mt-1 whitespace-nowrap text-sm font-medium tnum"><User size={13} className="mr-1 inline -mt-0.5 opacity-60" /><Link href="/company" rel="author" className="transition-colors hover:text-primary">{post.author || 'Adabana Saki'}</Link></dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              {post.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="chip">
                      <Tag size={11} className="opacity-60" />
                      {tag}
                    </span>
                  ))}
                </div>
              ) : <span />}
              <ArticleWithEngagement slug={post.slug} position="header">
                <ArticleEngagement />
              </ArticleWithEngagement>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 pt-8 md:pt-12">
          {/* 3カラムレイアウト */}
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_minmax(0,720px)_1fr] gap-8 max-w-7xl mx-auto">
            {/* 左サイドバー（著者情報・シェア） */}
            <aside className="hidden xl:block">
              <div className="sticky top-24 space-y-6">
                {/* 著者カード */}
                <div className="bg-card border border-border rounded-panel p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Image
                      src="/images/adabanasaki.png"
                      alt="Adabana Saki"
                      width={40}
                      height={40}
                      className="rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium text-sm">{post.author || 'Adabana Saki'}</p>
                      <p className="text-xs text-muted-foreground">Author</p>
                    </div>
                  </div>
                </div>

                {/* シェアボタン */}
                <div className="bg-card border border-border rounded-panel p-5">
                  <p className="text-xs text-muted-foreground mb-3">この記事をシェア</p>
                  <ShareButtons title={post.title} slug={post.slug} variant="vertical" />
                </div>

                {/* 戻るリンク */}
                <Link
                  href="/blog"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <ArrowLeft size={16} />
                  記事一覧
                </Link>
              </div>
            </aside>

            {/* メインコンテンツ */}
            <article className="min-w-0">

              {/* シリーズナビゲーション */}
              {seriesInfo && (
                <SeriesNavigation
                  series={seriesInfo.series}
                  currentIndex={seriesInfo.currentIndex}
                  prev={seriesInfo.prev}
                  next={seriesInfo.next}
                />
              )}

              {/* この記事の要点。答えを先に読めるようにする */}
              {post.summary && post.summary.length > 0 && (
                <section aria-labelledby="summary" className="mb-8 rounded-panel border border-border bg-card p-5 md:p-6">
                  <h2 id="summary" className="text-base font-semibold">この記事の要点</h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-[1.85] text-muted-foreground marker:text-primary">
                    {post.summary.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              {/* モバイル用目次 */}
              <TableOfContents content={post.content} variant="inline" />

              {/* 記事本文 */}
              <div className="blog-content prose prose-invert max-w-none">
                <MDXContent content={post.content} />
              </div>

              {/* 記事フッター */}
              <footer className="mt-12 pt-8 border-t border-border">
                {/* いいねセクション */}
                <ArticleWithEngagement slug={post.slug} position="footer">
                  <ArticleLikeSection />
                </ArticleWithEngagement>

                {/* モバイル用シェア */}
                <div className="xl:hidden mb-8">
                  <p className="text-sm text-muted-foreground mb-3">この記事をシェア</p>
                  <ShareButtons title={post.title} slug={post.slug} />
                </div>

                {/* シリーズナビゲーション（記事下部） */}
                {seriesInfo && (
                  <div className="mb-8">
                    <SeriesNavigation
                      series={seriesInfo.series}
                      currentIndex={seriesInfo.currentIndex}
                      prev={seriesInfo.prev}
                      next={seriesInfo.next}
                    />
                  </div>
                )}

                {/* 関連記事 */}
                <RelatedPosts
                  currentSlug={post.slug}
                  currentTags={post.tags}
                  allPosts={allPosts}
                />

                {/* コメント */}
                <GiscusComments />

                {/* 戻るリンク */}
                <div className="mt-8 text-center">
                  <Link
                    href="/blog"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-card border border-border rounded-panel text-sm hover:border-primary/50 transition-colors"
                  >
                    <ArrowLeft size={16} />
                    記事一覧に戻る
                  </Link>
                </div>
              </footer>
            </article>

            {/* 右サイドバー（目次） */}
            <aside className="hidden xl:block">
              <TableOfContents content={post.content} variant="sidebar" />
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
