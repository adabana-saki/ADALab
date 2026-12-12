'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import type { BlogMeta, ScheduledPost, Category } from '@/lib/blog';
import { BlogCard } from '@/components/blog/BlogCard';
import { BlogPagination } from '@/components/blog/BlogPagination';
import { useBlogFilters } from '@/components/blog/hooks/useBlogFilters';

interface BlogListClientProps {
  posts: BlogMeta[];
  tags: { name: string; count: number }[];
  categories?: Category[];
  scheduledPosts?: ScheduledPost[];
}

/**
 * ブログ一覧。機能は「検索」と「カテゴリ」だけに絞り、記事そのものを主役にする。
 * （並び替え・タグクラウド・アーカイブ／カレンダー表示などは一覧から外した）
 */
export function BlogListClient({ posts, categories = [] }: BlogListClientProps) {
  const [engagement, setEngagement] = useState<Record<string, { views: number; likes: number }>>({});

  const {
    searchQuery,
    selectedTags,
    selectedCategory,
    currentPage,
    filteredPosts,
    totalPages,
    categoryCounts,
    hasActiveFilters,
    featuredPost,
    regularPosts,
    setSearchQuery,
    setSelectedCategory,
    handlePageChange,
    handleTagToggle,
    clearFilters,
  } = useBlogFilters({
    posts,
    postsPerPage: 12,
    engagement,
  });

  // エンゲージメントデータを取得
  useEffect(() => {
    const fetchEngagement = async () => {
      if (posts.length === 0) {
        return;
      }

      try {
        const slugs = posts.map((p) => p.slug);
        const res = await fetch('/api/blog/engagement', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slugs }),
        });

        if (res.ok) {
          const data = await res.json();
          setEngagement(data);
        }
      } catch (error) {
        console.error('Failed to fetch engagement:', error);
      }
    };

    fetchEngagement();
  }, [posts]);

  // カテゴリー一覧をフィルターバー用に整形
  const categoryOptions = useMemo(() => {
    return categories.map((cat) => ({
      name: cat.name,
      count: categoryCounts[cat.slug.toLowerCase()] || 0,
    }));
  }, [categories, categoryCounts]);



  return (
    <div>
      {/* 検索とカテゴリ（1行にまとめる） */}
      <div className="flex flex-col gap-4 border-b border-foreground/15 pb-6 md:flex-row md:items-center md:gap-8">
        <label className="relative block md:w-80 md:shrink-0">
          <span className="sr-only">記事を検索</span>
          <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="記事を検索"
            className="w-full border-b border-foreground/25 bg-transparent py-2.5 pl-7 pr-8 text-base placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="検索をクリア"
              className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </label>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[{ name: null as string | null, label: 'すべて', count: posts.length }, ...categoryOptions.map((c) => ({ name: c.name as string | null, label: c.name, count: c.count }))].map((c) => {
            const active = (selectedCategory ?? null) === c.name;
            return (
              <button
                key={c.label}
                type="button"
                onClick={() => setSelectedCategory(c.name === selectedCategory ? null : c.name)}
                aria-pressed={active}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
                  active
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-foreground/20 text-foreground/80 hover:border-foreground/60 hover:text-foreground'
                }`}
              >
                {c.label}
                <span className="ml-1.5 font-mono text-xs opacity-60">{c.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 絞り込み中の表示 */}
      <div className="flex flex-wrap items-center gap-3 py-4 font-mono text-xs text-muted-foreground">
        <span>{filteredPosts.length} posts</span>
        {selectedTags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => handleTagToggle(tag)}
            className="inline-flex items-center gap-1 rounded-full border border-foreground/25 px-3 py-1 text-foreground hover:border-foreground"
          >
            #{tag} <X className="h-3 w-3" />
          </button>
        ))}
        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="underline underline-offset-4 hover:text-foreground">
            条件をクリア
          </button>
        )}
      </div>

      {filteredPosts.length === 0 ? (
        <div className="border-y border-foreground/15 py-20 text-center">
          <p className="text-foreground/80">条件に合う記事はありませんでした。</p>
          {hasActiveFilters && (
            <button type="button" onClick={clearFilters} className="mt-3 text-sm underline underline-offset-4 hover:text-primary">
              すべての記事を表示
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {featuredPost && (
            <BlogCard post={featuredPost} engagement={engagement[featuredPost.slug]} variant="featured" />
          )}
          <div className="border-b border-foreground/15">
            {regularPosts.map((post) => (
              <BlogCard key={post.slug} post={post} engagement={engagement[post.slug]} variant="compact" />
            ))}
          </div>
          <BlogPagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} showPageJump={false} />
        </div>
      )}
    </div>
  );
}
