import { getWorkImages, type Work } from '@/lib/works';
import { SITE_CONFIG } from '@/lib/constants';

/** 制作事例の JSON-LD。ページ内の画像も載せて、画像検索と結びつける */
export function WorkStructuredData({ work }: { work: Work }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: `${work.name} の制作事例`,
    description: work.description,
    url: `${SITE_CONFIG.url}/works/${work.slug}`,
    inLanguage: 'ja-JP',
    image: getWorkImages(work).map((src) => `${SITE_CONFIG.url}${src}`),
    creator: { '@id': `${SITE_CONFIG.url}/#person` },
    keywords: work.stack.join(', '),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}
