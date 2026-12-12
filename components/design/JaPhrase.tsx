import { Fragment } from 'react';
import { loadDefaultJapaneseParser } from 'budoux';

const parser = loadDefaultJapaneseParser();

/**
 * 日本語の見出しを「文節」単位で区切り、単語の途中で改行されないようにする。
 * サーバー側（ビルド時）で使う前提。区切り位置に <wbr> を入れ、それ以外では改行しない。
 */
export function JaPhrase({ text }: { text: string }) {
  const phrases = parser.parse(text);
  return (
    <span className="[word-break:keep-all] [overflow-wrap:anywhere]">
      {phrases.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {p}
        </Fragment>
      ))}
    </span>
  );
}
