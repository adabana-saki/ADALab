/**
 * 構造化データ（JSON-LD）の出力。
 * next/script の afterInteractive は JS を実行しないと出てこないので使わない。
 * AI 検索のクローラーの多くは JS を実行しないため、必ず静的 HTML に含める。
 */
export function JsonLd({ data, id }: { data: object; id?: string }) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
