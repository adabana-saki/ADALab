import { Suspense } from 'react';
import { getAllPosts, getAllTags, getAllCategories, getScheduledPosts } from '@/lib/blog';
import type { Metadata } from 'next';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { BlogListClient } from './BlogListClient';
import { PageHeader } from '@/components/design/PageHeader';

export const metadata: Metadata = {
  title: 'Blog | ADA Lab',
  description: 'ADA Labのブログ - 技術記事やプロジェクトの進捗を発信しています',
  keywords: ['ブログ', '技術記事', 'Next.js', 'React', 'TypeScript', 'Discord Bot', '個人開発'],
  alternates: {
    canonical: 'https://adalabtech.com/blog',
    types: {
      'application/rss+xml': '/feed.xml',
      'application/atom+xml': '/atom.xml',
    },
  },
  openGraph: {
    title: 'Blog | ADA Lab',
    description: 'ADA Labのブログ - 技術記事やプロジェクトの進捗を発信しています',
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
    title: 'Blog | ADA Lab',
    description: 'ADA Labのブログ - 技術記事やプロジェクトの進捗を発信しています',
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
      <Navigation />
      <main className="min-h-screen bg-background pb-16">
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
          <Suspense fallback={<div className="text-center py-10">Loading...</div>}>
            <BlogListClient
              posts={posts}
              tags={tags}
              categories={categories}
              scheduledPosts={scheduledPosts}
            />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
