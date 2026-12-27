import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_CONFIG } from '@/lib/constants';

/** 一覧ページの構造化データ。href はサイト内のパスか、外部の URL */
export function ItemListStructuredData({ name, items }: { name: string; items: { name: string; href: string }[] }) {
  return (
    <JsonLd
      id="item-list-structured-data"
      data={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name,
        numberOfItems: items.length,
        itemListElement: items.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: item.name,
          url: item.href.startsWith('http') ? item.href : `${SITE_CONFIG.url}${item.href}`,
        })),
      }}
    />
  );
}
