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
    <section id="blog" className="py-20 md:py-32 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <SectionHeading index="04" en="Journal" label={'ブログ'} sub={'作りながら考えたことや、技術の話。'} />

        {/* 行で区切った記事一覧 */}
        <ul className="border-b border-foreground/15">
          {posts.slice(0, 5).map((post, index) => (
            <motion.li
              key={post.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.06 * index }}
              className="border-t border-foreground/15"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="group grid grid-cols-[1fr_auto] items-start gap-x-6 gap-y-2 py-7 md:grid-cols-[8.5rem_1fr_7rem_auto] md:items-center md:py-9"
              >
                <span className="col-span-2 font-grotesk text-sm tabular-nums text-muted-foreground md:col-span-1">
                  {post.date.replaceAll('-', '.')}
                </span>
                <span className="min-w-0">
                  <span className="block text-xl md:text-3xl font-bold leading-snug tracking-[-0.01em] transition-[color,transform] duration-300 group-hover:text-primary md:group-hover:translate-x-2 line-clamp-2">
                    {post.title}
                  </span>
                </span>
                <span className="hidden font-grotesk text-sm text-muted-foreground md:block">{post.readingTime}</span>
                <ArrowUpRight
                  size={24}
                  className="mt-1 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary md:mt-0"
                />
              </Link>
            </motion.li>
          ))}
        </ul>

        <div className="mt-10 flex justify-end">
          <Link
            href="/blog"
            className="group inline-flex items-center gap-4 rounded-full border border-foreground/30 px-7 py-4 font-grotesk text-sm font-medium uppercase tracking-[0.18em] transition-colors hover:bg-foreground hover:text-background"
          >
            すべての記事を見る
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
