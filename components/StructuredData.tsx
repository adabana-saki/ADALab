
export function StructuredData() {
  const combinedSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://adalabtech.com/#org',
        name: 'ADA Lab',
        alternateName: ['アダラボ', 'ADA Lab（アダラボ）', 'adalab', 'あだらぼ'],
        description:
          'ADA Lab（アダラボ）は Adabana Saki の個人開発ラボです。学習集中アプリ adalab focus、匿名通話ナナシノコエ、AI 要約拡張 Sumio、オンライン対戦できるブラウザゲームなどを公開しています。',
        url: 'https://adalabtech.com',
        logo: 'https://adalabtech.com/images/adalab-icon.png',
        foundingDate: '2025',
        founder: { '@id': 'https://adalabtech.com/#person' },
        sameAs: [
          'https://github.com/adabana-saki',
          'https://x.com/ADA_Lab_tech',
          'https://qiita.com/adabana-saki',
          'https://discord.gg/7Egm8uJPDs',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'Customer Service',
          email: 'info.adalabtech@gmail.com',
          availableLanguage: ['Japanese', 'English', 'Chinese'],
        },
      },
      {
        '@type': 'Person',
        '@id': 'https://adalabtech.com/#person',
        name: 'Adabana Saki',
        alternateName: 'ADA',
        url: 'https://adalabtech.com/company',
        jobTitle: 'ソフトウェア開発者',
        worksFor: { '@id': 'https://adalabtech.com/#org' },
        knowsLanguage: ['ja', 'en', 'zh'],
        knowsAbout: ['TypeScript', 'Python', 'Cloudflare Workers', 'Durable Objects', 'OAuth 2.0', 'SaaS 連携', '生成 AI'],
        sameAs: ['https://github.com/adabana-saki', 'https://x.com/adasaki_159tech', 'https://qiita.com/adabana-saki'],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://adalabtech.com/#website',
        name: 'ADA Lab',
        alternateName: ['アダラボ', 'ADA Lab（アダラボ）'],
        url: 'https://adalabtech.com',
        description: 'ADA Lab（アダラボ）— Adabana Saki が AI と一緒に作る個人開発ラボ。',
        inLanguage: 'ja-JP',
        publisher: { '@id': 'https://adalabtech.com/#org' },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'adalab focus',
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'Web',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'JPY',
          availability: 'https://schema.org/InStock',
        },
        description:
          'TODO・ポモドーロ・学習記録・統計・試験カウントダウンを1つにまとめた集中管理 PWA。PCとスマホで自動同期、オフライン対応。無料で使えます。',
        featureList: [
          'TODO 管理',
          'ポモドーロ',
          '学習統計',
          '試験カウントダウン',
          'オフライン PWA',
          'Google ログイン',
        ],
        url: 'https://study.adalabtech.com',
        author: { '@id': 'https://adalabtech.com/#person' },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'adalab shield',
        applicationCategory: 'UtilitiesApplication',
        applicationSubCategory: 'Browser Extension',
        operatingSystem: 'Chrome, Firefox, Edge',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'JPY',
          availability: 'https://schema.org/InStock',
        },
        description:
          'adalab focus と連携し、フォーカス中は誘惑サイトを自動ブロック・休憩中は解除する集中ガード拡張機能。9言語対応。',
        featureList: [
          'adalab focus 連携',
          '読み込み前ブロック',
          'ポップアップからタイマー操作',
          'ショート動画ブロック',
          'ブロック統計',
        ],
        url: 'https://adalabtech.com/products/adalab-shield',
        author: { '@id': 'https://adalabtech.com/#person' },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Sumio',
        applicationCategory: 'UtilitiesApplication',
        applicationSubCategory: 'Browser Extension',
        operatingSystem: 'Chrome',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'JPY',
          availability: 'https://schema.org/InStock',
        },
        description:
          '閲覧中のWebページをChrome内蔵AIで要約するChrome拡張機能。ページの内容は外に送られず無料。判例・法律モードとAnkiカード書き出しに対応。',
        featureList: ['端末内AIで要約', 'ページへの質問', '判例・法律モード', 'クイズ・Ankiカード'],
        url: 'https://adalabtech.com/products/sumio',
        sameAs: 'https://chromewebstore.google.com/detail/ljfbbdniaebhmhlalpjlnbkmjhpafpoc',
        author: { '@id': 'https://adalabtech.com/#person' },
      },
      {
        // 公式サイト（www.rem-bot.com）と同じ @id にして、同じ製品だと伝える
        '@type': 'SoftwareApplication',
        '@id': 'https://www.rem-bot.com/#app',
        name: 'Rem Bot',
        alternateName: ['RemBOT', 'レムボット'],
        applicationCategory: 'CommunicationApplication',
        operatingSystem: 'Discord',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
        description:
          '荒らし対策、チケット、チャンネル権限の見直し、リマインダー、投票、読み上げをひとつにまとめたDiscord Bot。基本の機能は無料、管理者権限は不要。7言語対応。',
        url: 'https://www.rem-bot.com/',
        sameAs: 'https://adalabtech.com/products/rem',
        author: { '@id': 'https://adalabtech.com/#person' },
        publisher: { '@id': 'https://adalabtech.com/#org' },
      },
    ],
  };

  // next/script ではなく素の <script> にして、静的 HTML に含める（クローラーが JS 実行なしで読める）
  return (
    <script
      id="structured-data"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(combinedSchema) }}
    />
  );
}
