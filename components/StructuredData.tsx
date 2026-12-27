import { JsonLd } from '@/components/seo/JsonLd';
import { ORG_ID, PERSON_ID, WEBSITE_ID } from '@/lib/seo';

/**
 * 全ページ共通の構造化データ。「誰のサイトか」だけを書く。
 * アプリごとの情報は、そのアプリのページで出す（ProductStructuredData）。
 * ページに書いていないアプリの情報まで全ページに載せると、本文と構造化データが食い違うため。
 */
export function StructuredData() {
  return (
    <JsonLd
      id="structured-data"
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': ORG_ID,
            name: 'ADA Lab',
            alternateName: ['アダラボ', 'ADA Lab（アダラボ）', 'adalab', 'あだらぼ'],
            description:
              'ADA Lab（アダラボ）は Adabana Saki の個人開発ラボです。学習集中アプリ adalab focus、匿名通話ナナシノコエ、AI 要約拡張 Sumio、オンライン対戦できるブラウザゲームなどを公開しています。',
            url: 'https://adalabtech.com',
            logo: {
              '@type': 'ImageObject',
              url: 'https://adalabtech.com/images/adalab-icon.png',
            },
            foundingDate: '2025',
            founder: { '@id': PERSON_ID },
            sameAs: [
              'https://github.com/adabana-saki',
              'https://x.com/ADA_Lab_tech',
              'https://qiita.com/adabana-saki',
              'https://discord.gg/7Egm8uJPDs',
            ],
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'customer support',
              email: 'info.adalabtech@gmail.com',
              availableLanguage: ['Japanese', 'English', 'Chinese'],
            },
          },
          {
            '@type': 'Person',
            '@id': PERSON_ID,
            name: 'Adabana Saki',
            alternateName: 'ADA',
            url: 'https://adalabtech.com/company',
            image: 'https://adalabtech.com/images/adabanasaki.png',
            jobTitle: 'ソフトウェア開発者',
            worksFor: { '@id': ORG_ID },
            knowsLanguage: ['ja', 'en', 'zh'],
            knowsAbout: ['TypeScript', 'Python', 'Cloudflare Workers', 'Durable Objects', 'OAuth 2.0', 'SaaS 連携', '生成 AI'],
            sameAs: ['https://github.com/adabana-saki', 'https://x.com/adasaki_159tech', 'https://qiita.com/adabana-saki'],
          },
          {
            '@type': 'WebSite',
            '@id': WEBSITE_ID,
            name: 'ADA Lab',
            alternateName: ['アダラボ', 'ADA Lab（アダラボ）', 'adalabtech.com'],
            url: 'https://adalabtech.com',
            description: 'ADA Lab（アダラボ）— Adabana Saki が AI と一緒に作る個人開発ラボ。',
            inLanguage: 'ja-JP',
            publisher: { '@id': ORG_ID },
          },
        ],
      }}
    />
  );
}
