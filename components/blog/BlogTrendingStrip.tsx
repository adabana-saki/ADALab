'use client';

import Link from 'next/link';
import { TrendingUp, Eye } from 'lucide-react';
import type { BlogMeta } from '@/lib/blog';

// カテゴリーごとの色定義
const categoryColors: Record<string, string> = {
  tech: 'bg-surface-2 text-muted-foreground',
  development: 'bg-ok/10 text-ok',
  design: 'bg-surface-2 text-muted-foreground',
  business: 'bg-accent/10 text-accent',
  ai: 'bg-surface-2 text-muted-foreground',
  tutorial: 'bg-surface-2 text-muted-foreground',
  news: 'bg-danger/10 text-danger',
  default: 'bg-surface-2 text-muted-foreground',
};

interface BlogTrendingStripProps {
  posts: BlogMeta[];
  engagement: Record<string, { views: number; likes: number }>;
}

export function BlogTrendingStrip({ posts, engagement }: BlogTrendingStripProps) {
  if (posts.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="w-5 h-5 text-primary" />
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          トレンド
        </h2>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
        {posts.map((post, index) => {
          const catColor = categoryColors[post.category?.toLowerCase() || 'default'] || categoryColors.default;
          const views = engagement[post.slug]?.views || 0;
          return (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="flex-shrink-0 snap-start group flex items-center gap-3 px-4 py-3 rounded-panel border border-border bg-card hover:border-primary/30 transition-all duration-200 min-w-[280px] max-w-[340px]"
            >
              <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">
                  {post.title}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  {post.category && (
                    <span className={`px-2 py-0.5 text-xs rounded-full ${catColor}`}>
                      {post.category}
                    </span>
                  )}
                  {views > 0 && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Eye className="w-3 h-3" />
                      {views.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
