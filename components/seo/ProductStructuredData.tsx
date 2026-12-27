import { JsonLd } from '@/components/seo/JsonLd';
import { ORG_ID, PERSON_ID } from '@/lib/seo';
import { SITE_CONFIG } from '@/lib/constants';
import { productsData, productStatus } from '@/lib/products';

interface AppMeta {
  type: 'WebApplication' | 'MobileApplication' | 'SoftwareApplication';
  category: string;
  os: string;
  sameAs?: string;
}

// ここに書くのは、各製品ページに書いてある事実だけにする（本文と食い違わせない）
const appMeta: Record<string, AppMeta> = {
  'adalab-shield': { type: 'SoftwareApplication', category: 'BrowserApplication', os: 'Chrome, Firefox, Edge' },
  nanashinokoe: { type: 'WebApplication', category: 'CommunicationApplication', os: 'Web' },
  sumio: {
    type: 'SoftwareApplication',
    category: 'BrowserApplication',
    os: 'Chrome',
    sameAs: 'https://chromewebstore.google.com/detail/ljfbbdniaebhmhlalpjlnbkmjhpafpoc',
  },
  rem: { type: 'WebApplication', category: 'CommunicationApplication', os: 'Discord' },
  navi: { type: 'MobileApplication', category: 'UtilitiesApplication', os: 'Android 8.0+' },
  potsu: { type: 'MobileApplication', category: 'EducationalApplication', os: 'Android 8.0+' },
  kuzushiji: { type: 'MobileApplication', category: 'EducationalApplication', os: 'Android 8.0+' },
  konosakiwana: { type: 'WebApplication', category: 'GameApplication', os: 'Web' },
  qraft: { type: 'WebApplication', category: 'UtilitiesApplication', os: 'Web' },
};

/** 無料で公開中と製品ページに書いてあるものだけ、価格 0 円を出す */
const FREE_AND_LIVE = ['sumio', 'qraft', 'konosakiwana'];

export function ProductStructuredData({ slug }: { slug: string }) {
  const product = productsData.ja.find((p) => p.slug === slug);
  const meta = appMeta[slug];
  if (!product || !meta) return null;

  const url = `${SITE_CONFIG.url}/products/${slug}`;
  const isLive = productStatus[slug] === 'live';
  // 公開前のアプリの URL は、公開後のビルドまで出さない
  const sameAs = [
    meta.sameAs,
    isLive ? product.externalUrl : undefined,
    slug === 'nanashinokoe' && isLive ? 'https://nanashinokoe.jp' : undefined,
  ].filter((v): v is string => Boolean(v));

  return (
    <JsonLd
      id="product-structured-data"
      data={{
        '@context': 'https://schema.org',
        '@type': meta.type,
        '@id': `${url}#app`,
        name: product.name,
        description: product.description,
        url,
        image: `${SITE_CONFIG.url}${product.image}`,
        applicationCategory: meta.category,
        operatingSystem: meta.os,
        featureList: product.features,
        inLanguage: 'ja-JP',
        author: { '@id': PERSON_ID },
        publisher: { '@id': ORG_ID },
        ...(sameAs.length > 0 ? { sameAs } : {}),
        ...(isLive && FREE_AND_LIVE.includes(slug)
          ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' } }
          : {}),
      }}
    />
  );
}
