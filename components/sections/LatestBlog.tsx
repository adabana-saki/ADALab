'use client';

import { SectionHeading } from '@/components/design/SectionHeading';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { BlogMeta } from '@/lib/blog';

interface LatestBlogProps {
  posts: BlogMeta[];
}

export function LatestBlog({ posts }: LatestBlogProps) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <section id="blog" className="py-16 md:py-20 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <SectionHeading index="04" en="Journal" label={'ブログ'} sub={'つくる過程で考えたこと、つまずいたこと。'} />

        {/* 行で区切った記事一覧 */}
        <ul className="border-b border-border">
          {posts.slice(0, 5).map((post, index) => (
            <motion.li
              key={post.slug}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.2, delay: 0.06 * index }}
              className="border-t border-border"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="group grid grid-cols-[1fr_auto] items-start gap-x-6 gap-y-1 py-5 md:grid-cols-[7rem_1fr_6rem_auto] md:items-center"
              >
                <span className="col-span-2 font-mono text-[13px] tnum text-muted-foreground md:col-span-1">
                  {post.date.slice(0, 10).replaceAll('-', '.')}
                </span>
                <span className="min-w-0">
                  <span className="block text-base md:text-lg font-semibold leading-snug line-clamp-2 group-hover:underline group-hover:underline-offset-4 group-hover:decoration-line-strong">
                    {post.title}
                  </span>
                </span>
                <span className="hidden font-mono text-[13px] text-muted-foreground md:block">{post.readingTime}</span>
                <ArrowUpRight size={18} strokeWidth={1.6} className="mt-1 shrink-0 text-subtle transition-colors group-hover:text-foreground md:mt-0" />
              </Link>
            </motion.li>
          ))}
        </ul>

        <div className="mt-8 flex justify-end">
          <Link
            href="/blog"
            className="btn"
          >
            すべての記事へ
            <ArrowUpRight size={16} strokeWidth={1.6} />
          </Link>
        </div>
      </div>
    </section>
  );
}
