import { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/blog';
import { works, getWorkImages } from '@/lib/works';
import { productShots } from '@/lib/product-shots';

export const dynamic = 'force-static';

// 静的ページの定義（ビルド時に一度だけ評価）
const BASE_URL = 'https://adalabtech.com';

const STATIC_PAGES = [
  { path: '', changeFrequency: 'weekly' as const, priority: 1.0 },
  { path: '/blog', changeFrequency: 'daily' as const, priority: 0.9 },
  { path: '/products', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/products/adalab-shield', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/products/nanashinokoe', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/products/sumio', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/products/qraft', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/products/rem', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/products/navi', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/products/potsu', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/products/kuzushiji', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/games', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/games/tetris', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/games/2048', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/games/snake', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/games/2048-tetris', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/games/typing-tetris', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/games/typing', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/games/minesweeper', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/games/othello', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/career', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/works', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/works/nanashinokoe', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/works/adalab-focus', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/works/sumio', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/works/rem-bot', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/works/qraft', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/company', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/tech-stack', changeFrequency: 'monthly' as const, priority: 0.6 },
  { path: '/news', changeFrequency: 'weekly' as const, priority: 0.7 },
  { path: '/faq', changeFrequency: 'monthly' as const, priority: 0.6 },
  { path: '/security', changeFrequency: 'monthly' as const, priority: 0.5 },
  { path: '/privacy', changeFrequency: 'yearly' as const, priority: 0.4 },
  { path: '/terms', changeFrequency: 'yearly' as const, priority: 0.4 },
  { path: '/tokushoho', changeFrequency: 'yearly' as const, priority: 0.3 },
] as const;

// 画像検索向けに、ページごとの主な画像も載せる
const PAGE_IMAGES: Record<string, string[]> = {
  '/works': works.map((w) => w.cover.src),
  ...Object.fromEntries(works.map((w) => [`/works/${w.slug}`, getWorkImages(w)])),
  '/products': Object.values(productShots).map((p) => p.cover.src),
  ...Object.fromEntries(
    Object.entries(productShots)
      .filter(([, p]) => p.shots.length > 0)
      .map(([slug, p]) => [`/products/${slug}`, p.shots.map((s) => s.src)]),
  ),
};

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date();

  // 静的ページを生成
  const staticPages: MetadataRoute.Sitemap = STATIC_PAGES.map((page) => ({
    url: `${BASE_URL}${page.path}`,
    lastModified: currentDate,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
    ...(PAGE_IMAGES[page.path] ? { images: PAGE_IMAGES[page.path].map((src) => `${BASE_URL}${src}`) } : {}),
  }));

  // ブログ記事を取得（getAllPostsは既にメモリ効率的な実装）
  // 大量記事対策: 必要最小限のフィールドのみ使用
  let blogPages: MetadataRoute.Sitemap = [];

  try {
    const posts = getAllPosts();

    // 記事数が多い場合のパフォーマンス警告
    if (posts.length > 1000) {
      console.warn(`Sitemap: Large number of posts (${posts.length}), consider pagination`);
    }

    blogPages = posts.map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    }));
  } catch (error) {
    // ブログ記事の取得に失敗しても静的ページは返す
    console.error('Sitemap: Failed to fetch blog posts', error);
  }

  return [...staticPages, ...blogPages];
}
