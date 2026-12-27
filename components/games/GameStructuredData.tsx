import { JsonLd } from '@/components/seo/JsonLd';
import { ORG_ID } from '@/lib/seo';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';

interface GameStructuredDataProps {
  name: string;
  description: string;
  url: string;
  image: string;
  genre?: string[];
  playMode?: 'SinglePlayer' | 'MultiPlayer';
  applicationCategory?: string;
}

export function GameStructuredData({
  name,
  description,
  url,
  image,
  genre = ['Puzzle'],
  playMode = 'SinglePlayer',
  applicationCategory = 'Game',
}: GameStructuredDataProps) {
  const gameSchema = {
    '@context': 'https://schema.org',
    // Google は VideoGame だけだとアプリとして扱わないので、2つの型を並べる
    '@type': ['VideoGame', 'WebApplication'],
    name,
    description,
    url,
    image,
    genre,
    playMode: `https://schema.org/${playMode}`,
    applicationCategory,
    gamePlatform: ['Web Browser'],
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'JPY',
      availability: 'https://schema.org/InStock',
    },
    inLanguage: 'ja-JP',
    author: { '@type': 'Organization', '@id': ORG_ID, name: 'ADA Lab', url: 'https://adalabtech.com' },
    publisher: { '@id': ORG_ID },
  };

  const path = new URL(url).pathname;

  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: 'ゲーム', path: '/games' },
          { name, path },
        ]}
      />
      <JsonLd id="game-structured-data" data={gameSchema} />
    </>
  );
}
