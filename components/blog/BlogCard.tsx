'use client';

import Link from 'next/link';
import { Calendar, Clock, Eye, Heart, ArrowRight, ArrowUpRight, Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import type { BlogMeta } from '@/lib/blog';
import { SpotlightCard } from '@/components/effects/SpotlightCard';

interface BlogCardProps {
  post: BlogMeta;
  engagement?: { views: number; likes: number };
  variant?: 'default' | 'featured' | 'compact';
}

// カテゴリーごとの色定義
const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  tech: { bg: 'bg-surface-2', text: 'text-muted-foreground', border: 'border-border' },
  development: { bg: 'bg-ok/10', text: 'text-ok', border: 'border-ok/40' },
  design: { bg: 'bg-surface-2', text: 'text-muted-foreground', border: 'border-border' },
  business: { bg: 'bg-accent/10', text: 'text-accent', border: 'border-accent/40' },
  ai: { bg: 'bg-surface-2', text: 'text-muted-foreground', border: 'border-border' },
  tutorial: { bg: 'bg-surface-2', text: 'text-muted-foreground', border: 'border-border' },
  news: { bg: 'bg-danger/10', text: 'text-danger', border: 'border-danger/40' },
  default: { bg: 'bg-surface-2', text: 'text-muted-foreground', border: 'border-border' },
};

// 日付フォーマット
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// 2026.12.11 形式
function formatDotDate(dateString: string): string {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

// 相対日付
function getRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return '今日';
  if (diffDays === 1) return '昨日';
  if (diffDays < 7) return `${diffDays}日前`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}週間前`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}ヶ月前`;
  return `${Math.floor(diffDays / 365)}年前`;
}

// 新着バッジ判定（7日以内）
function isNew(dateString: string): boolean {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 7;
}

// リーディングタイムから分数を抽出
function parseReadingMinutes(readingTime?: string): number {
  if (!readingTime) return 0;
  const match = readingTime.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

// リーディングタイムに応じたバーの色
function getReadingTimeBarColor(minutes: number): string {
  if (minutes <= 5) return 'bg-ok';
  if (minutes <= 10) return 'bg-accent';
  return 'bg-surface-2';
}

export function BlogCard({
  post,
  engagement,
  variant = 'default',
}: BlogCardProps) {
  const categoryColor = categoryColors[post.category?.toLowerCase() || 'default'] || categoryColors.default;
  const isNewPost = isNew(post.date);

  // フィーチャード（最新記事）: カードではなく大きな文字で見せる
  if (variant === 'featured') {
    return (
      <Link href={`/blog/${post.slug}`} className="group block">
        <motion.article
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.2 }}
          className="relative border-y border-border py-10 md:py-14"
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono uppercase tracking-[0.06em] text-muted-foreground">
            <span className="text-primary">{isNewPost ? 'New — Latest' : 'Latest'}</span>
            <span>{formatDotDate(post.date)}</span>
            {post.category && <span>{post.category}</span>}
            {post.readingTime && <span>{post.readingTime}</span>}
            {post.series && <span>Series — {post.series}</span>}
          </div>
          <div className="mt-6 grid gap-8 md:grid-cols-12 md:items-end">
            <h2 className="md:col-span-9 text-2xl md:text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] transition-colors group-hover:text-primary">
              {post.title}
            </h2>
            <span className="hidden md:flex md:col-span-3 justify-end">
              <span className="flex h-20 w-20 items-center justify-center rounded-full border border-line-strong transition-all duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="h-8 w-8 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </span>
          </div>
          <p className="mt-6 max-w-3xl text-base md:text-lg leading-relaxed text-muted-foreground line-clamp-3">
            {post.description}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {post.tags.slice(0, 5).map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
            {engagement && (
              <span className="ml-auto flex items-center gap-4">
                <span className="flex items-center gap-1"><Eye className="w-4 h-4" />{engagement.views.toLocaleString()}</span>
                <span className="flex items-center gap-1"><Heart className="w-4 h-4" />{engagement.likes.toLocaleString()}</span>
              </span>
            )}
          </div>
        </motion.article>
      </Link>
    );
  }

  // コンパクト（一覧）: 罫線で区切った行。日付・カテゴリ・タイトル
  if (variant === 'compact') {
    return (
      <Link href={`/blog/${post.slug}`} className="group block border-t border-border focus-visible:outline-none focus-visible:bg-foreground/5">
        <article className="grid grid-cols-[1fr_auto] items-start gap-x-6 gap-y-2 py-6 md:grid-cols-[8.5rem_9rem_1fr_auto] md:py-7">
          <span className="col-span-2 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground md:col-span-1 md:pt-1.5 md:text-sm">
            {formatDotDate(post.date)}
            {isNewPost && <span className="text-primary md:hidden">New</span>}
          </span>
          <span className="hidden md:block pt-1.5 font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
            {post.category || '—'}
            {isNewPost && <span className="mt-1 block text-primary">New</span>}
          </span>
          <span className="min-w-0">
            <h3 className="text-lg md:text-2xl font-semibold leading-snug tracking-[-0.01em] transition-[color,transform] duration-200 group-hover:text-primary md:group-hover:translate-x-2">
              {post.title}
            </h3>
            <p className="mt-2 text-sm md:text-base text-muted-foreground line-clamp-2">{post.description}</p>
          </span>
          <ArrowUpRight className="mt-1 h-6 w-6 shrink-0 text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
        </article>
      </Link>
    );
  }

  // デフォルト（カード）バリアント
  const readingMinutes = parseReadingMinutes(post.readingTime);
  const barColor = getReadingTimeBarColor(readingMinutes);
  const barWidth = readingMinutes > 0 ? Math.min((readingMinutes / 15) * 100, 100) : 0;

  return (
    <Link href={`/blog/${post.slug}`} className="group block h-full">
      <motion.article
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.2 }}
        className="relative h-full overflow-hidden rounded-card border border-border bg-card transition-all duration-200 hover:border-primary/30 dark:hover:shadow-primary/5 flex flex-col"
      >
        {/* コンテンツ */}
        <div className="flex-1 p-5 flex flex-col">
          {/* バッジ */}
          <div className="flex items-center gap-2 mb-2">
            {isNewPost && (
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-primary text-primary-foreground ">
                NEW
              </span>
            )}
            {post.category && (
              <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${categoryColor.bg} ${categoryColor.text} border ${categoryColor.border}`}>
                {post.category}
              </span>
            )}
          </div>

          {/* シリーズ */}
          {post.series && (
            <div className="mb-2">
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md bg-secondary/50 text-secondary-foreground">
                📚 {post.series}
              </span>
            </div>
          )}

          {/* タイトル */}
          <h3 className="text-lg font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {post.title}
          </h3>

          {/* 説明 */}
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-grow">
            {post.description}
          </p>

          {/* タグ */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 text-xs rounded-md bg-muted text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
              {post.tags.length > 3 && (
                <span className="text-xs text-muted-foreground">
                  +{post.tags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* フッター */}
          <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {getRelativeDate(post.date)}
              </span>
              {post.readingTime && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readingTime}
                </span>
              )}
            </div>
            {engagement && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {engagement.views.toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" />
                  {engagement.likes}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* リーディングタイム視覚バー */}
        {barWidth > 0 && (
          <div className="h-1 w-full bg-muted/30">
            <div
              className={`h-full ${barColor} opacity-60`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
        )}
      </motion.article>
    </Link>
  );
}
