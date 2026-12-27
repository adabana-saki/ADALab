import { JsonLd } from '@/components/seo/JsonLd';
import { ORG_ID, PERSON_ID, WEBSITE_ID, toIsoJst } from '@/lib/seo';

interface ArticleStructuredDataProps {
  title: string;
  description: string;
  slug: string;
  date: string;
  updated?: string;
  category?: string;
  tags?: string[];
}

export function ArticleStructuredData({
  title,
  description,
  slug,
  date,
  updated,
  category,
  tags = [],
}: ArticleStructuredDataProps) {
  const baseUrl = 'https://adalabtech.com';
  const url = `${baseUrl}/blog/${slug}`;

  return (
    <JsonLd
      id="article-structured-data"
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BlogPosting',
            '@id': `${url}#article`,
            headline: title,
            description,
            url,
            image: `${baseUrl}/og/${slug}/og-image.png`,
            datePublished: toIsoJst(date),
            dateModified: toIsoJst(updated || date),
            // 共通の構造化データ（StructuredData）の人物・組織と同じ ID で結びつける
            author: { '@type': 'Person', '@id': PERSON_ID, name: 'Adabana Saki', url: `${baseUrl}/company` },
            publisher: { '@type': 'Organization', '@id': ORG_ID, name: 'ADA Lab', url: baseUrl },
            mainEntityOfPage: url,
            isPartOf: { '@id': WEBSITE_ID },
            keywords: tags,
            ...(category ? { articleSection: category } : {}),
            inLanguage: 'ja-JP',
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
              { '@type': 'ListItem', position: 2, name: 'ブログ', item: `${baseUrl}/blog` },
              { '@type': 'ListItem', position: 3, name: title, item: url },
            ],
          },
        ],
      }}
    />
  );
}
