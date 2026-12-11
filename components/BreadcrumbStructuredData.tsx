import { SITE_CONFIG } from '@/lib/constants';

export interface BreadcrumbItem {
  name: string;
  /** サイト内パス（例: '/products'）。ホームは '/' */
  path: string;
}

/**
 * BreadcrumbList の JSON-LD。
 * next/script ではなく素の <script> にして、静的 HTML に含める（クローラーが JS 実行なしで読める）。
 */
export function BreadcrumbStructuredData({
  items,
}: {
  items: BreadcrumbItem[];
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item:
        item.path === '/' ? SITE_CONFIG.url : `${SITE_CONFIG.url}${item.path}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
      }}
    />
  );
}
