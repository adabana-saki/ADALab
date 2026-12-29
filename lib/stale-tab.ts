// 開いたままのタブで、サイトの入れかえのあとに起きる読み込みエラーを見分ける。
//
// サイトを入れかえると、共有のファイル（チャンク）は番号が同じまま中身だけ変わる。古いタブは前の版を
// 読み込みずみなので新しい版を読み直さず、リンク先を先読みしたときに「部品が見つからない」という
// TypeError を webpack の中で出す。画面は止まらず、リンクを押せば Next.js がビルド ID の違いに気づいて
// ページを読み直すので、直す所がない。Sentry に送らないのはこの場合だけにする。
// タブが古いと確かめられないときは、本当の不具合かもしれないので、これまでどおり送る。

type Frame = { filename?: string };
type ErrorEventLike = {
  exception?: { values?: { type?: string; value?: string; stacktrace?: { frames?: Frame[] } }[] };
};

// Safari / Chrome / Firefox の順。変数名は圧縮のたびに変わる
const MISSING_MODULE = [
  /undefined is not an object \(evaluating '[\w$]+\[[\w$]+\]\.call'\)/,
  /Cannot read properties of undefined \(reading 'call'\)/,
  /^[\w$]+\[[\w$]+\] is undefined$/,
];

export function isMissingModuleError(event: ErrorEventLike): boolean {
  const error = event.exception?.values?.at(-1);
  if (error?.type !== 'TypeError' || !MISSING_MODULE.some((re) => re.test(error.value ?? ''))) return false;
  // 一番内側が webpack 本体のときだけ。ゲームなどのコードで起きた同じ文のエラーは対象にしない
  const top = error.stacktrace?.frames?.at(-1)?.filename ?? '';
  return /\/_next\/static\/chunks\/webpack-[\w-]+\.js/.test(top);
}

// ページに埋め込まれたデータ（"b" がビルド ID）。HTML の中では引用符が \" になっている
export function readBuildId(text: string): string | null {
  return /0:\{\\?"P\\?":null,\\?"b\\?":\\?"([\w-]+)/.exec(text)?.[1] ?? null;
}

export async function isStaleTab(
  pageText: string,
  fetchText: () => Promise<string>
): Promise<boolean> {
  const mine = readBuildId(pageText);
  if (!mine) return false;
  try {
    const live = readBuildId(await fetchText());
    return live !== null && live !== mine;
  } catch {
    return false;
  }
}

/** Sentry の beforeSend。古いタブの読み込みエラーなら null（送らない） */
export async function dropStaleTabError<T extends ErrorEventLike>(event: T): Promise<T | null> {
  if (!isMissingModuleError(event)) return event;
  const pageText = Array.from(document.scripts, (s) => (s.src ? '' : (s.textContent ?? ''))).join('\n');
  const stale = await isStaleTab(pageText, async () => {
    const res = await fetch('/index.txt', { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    return res.ok ? res.text() : '';
  });
  return stale ? null : event;
}
