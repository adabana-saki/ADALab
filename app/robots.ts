import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

// 検索も AI も、すべてのクローラーに公開する（Googlebot、Bingbot、OAI-SearchBot、GPTBot、
// Claude-SearchBot、ClaudeBot、PerplexityBot など）。「*」で許可しているので、名前を並べる必要はない。
// 特定の AI だけ断りたくなったら、rules にその userAgent と disallow を足す。
export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://adalabtech.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    sitemap: [`${baseUrl}/sitemap.xml`],
  };
}
