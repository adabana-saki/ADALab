import Link from 'next/link';
import { getAllPosts, getAllTags, getAllCategories, getScheduledPosts } from '@/lib/blog';
import type { Metadata } from 'next';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { BlogListClient } from './BlogListClient';
import { PageHeader } from '@/components/design/PageHeader';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ItemListStructuredData } from '@/components/seo/ItemListStructuredData';
import { formatDotDate } from '@/lib/seo';

const description =
  'アプリやゲームを個人で作りながら書いている技術ブログ。Cloudflare（D1・Durable Objects）、Next.js、Chrome 拡張、ゲームの作り方、Omarchy・LazyVim・Lazygit などの開発環境を、実際につまずいた点と一緒に解説します。';

export const metadata: Metadata = {
  title: 'ブログ｜個人開発・Cloudflare・Linux・開発ツールの技術記事',
  description,
  keywords: ['ブログ', '技術記事', 'Next.js', 'React', 'TypeScript', 'Discord Bot', '開発ラボ'],
  alternates: {
    canonical: 'https://adalabtech.com/blog',
    types: {
      'application/rss+xml': '/feed.xml',
      'application/atom+xml': '/atom.xml',
    },
  },
  openGraph: {
    title: 'ブログ | ADA Lab',
    description,
    url: 'https://adalabtech.com/blog',
    type: 'website',
    locale: 'ja_JP',
    images: [
      {
        url: 'https://adalabtech.com/opengraph-image.png',
        width: 1200,
        height: 630,
        alt: 'ADA Lab Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ブログ | ADA Lab',
    description,
    images: ['https://adalabtech.com/twitter-image.png'],
  },
};

export default function BlogPage() {
  const posts = getAllPosts();
  const tags = getAllTags();
  const categories = getAllCategories();
  const scheduledPosts = getScheduledPosts();

  return (
    <>
      <BreadcrumbStructuredData items={[{ name: 'ブログ', path: '/blog' }]} />
      <ItemListStructuredData name="ADA Lab ブログの記事一覧" items={posts.map((p) => ({ name: p.title, href: `/blog/${p.slug}` }))} />
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background pb-16">
        <PageHeader
          eyebrow="Journal"
          en="Journal"
          label="ブログ"
          sub="作りながら考えたこと、つまずいたこと、技術の話。開発ツール・Linux・Web の記事を書いています。"
          meta={[
            { value: posts.length, label: 'Articles' },
            { value: categories.length, label: 'Categories' },
            { value: tags.length, label: 'Tags' },
          ]}
        />
        <div className="container mx-auto px-4 pt-10 md:pt-14">
          <BlogListClient posts={posts} tags={tags} categories={categories} scheduledPosts={scheduledPosts} />

          {/* 全記事へのリンク。上の一覧は12件ずつなので、ここで全部の記事にたどり着けるようにする */}
          <section aria-labelledby="all-posts" className="mt-20 border-t border-border pt-10">
            <h2 id="all-posts" className="text-2xl font-semibold">カテゴリ別の全記事</h2>
            <div className="mt-8 grid gap-x-12 gap-y-12 md:grid-cols-2">
              {categories.map((category) => {
                const inCategory = posts.filter((post) => post.category === category.slug);
                if (inCategory.length === 0) return null;
                return (
                  <div key={category.slug}>
                    <h3 className="text-lg font-semibold">{category.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
                    <ul className="mt-4 border-b border-border">
                      {inCategory.map((post) => (
                        <li key={post.slug} className="border-t border-border">
                          <Link href={`/blog/${post.slug}`} prefetch={false} className="flex gap-4 py-3 text-sm leading-relaxed transition-colors hover:text-primary">
                            <time dateTime={post.date.slice(0, 10)} className="shrink-0 pt-px font-mono text-xs leading-relaxed text-muted-foreground">
                              {formatDotDate(post.date)}
                            </time>
                            <span>{post.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
