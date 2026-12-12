---
title: "Next.jsのHydrationエラー（React #418）の原因と直し方"
date: "2027-01-01"
publishDate: "2027-01-01"
description: "Next.js の Hydration エラー（#418）の原因と直し方。Math.random と localStorage で起こした実例から、useEffect と useSyncExternalStore での直し方を解説します。"
tags: ["Next.js", "React", "TypeScript", "トラブルシューティング", "フロントエンド", "SSR"]
author: "Adabana Saki"
category: "Web開発"
---

# Next.jsのHydrationエラー（React #418）の原因と直し方

本番のコンソールに、こんなエラーが出ていました。

```text
Uncaught Error: Minified React error #418; visit https://react.dev/errors/418 ...
```

開発環境で同じページを開くと、もう少し親切なメッセージが出ます。

```text
Hydration failed because the server rendered HTML didn't match the client.
As a result this tree will be regenerated on the client.
```

これが **Hydration エラー**です。ADA Lab の [2048](/games/2048) と[スネーク](/games/snake)で、私は実際にこのエラーを出していました。原因は `Math.random()` と `localStorage` を **state の初期値**に使っていたことです。

この記事では、Hydration エラーが起きる仕組みと、よくある原因ごとの直し方を解説します。Next.js 15（App Router）と React 19 で確認しています。

## Hydration とは何か

Next.js は、ページの HTML を**サーバー側（またはビルド時）で先に作って**ブラウザに送ります。ブラウザは HTML をすぐ表示し、そのあと React が動き出して、HTML にイベントハンドラなどを結び付けます。この「結び付け」が Hydration です。

このとき React は、**ブラウザで最初に描画した結果が、サーバーの HTML と同じ**であることを前提にしています。違っていると「どっちが正しいの？」となり、エラーを出してクライアント側で作り直します。

作り直されるので画面は最終的に正しく表示されることが多く、**見た目では気づきにくい**のが厄介なところです。ただ、作り直しのぶん表示が遅くなり、一瞬画面がちらつくこともあります。放置してよいエラーではありません。

## 私が起こした例：2048の初期盤面

2048 は、最初に 2 枚のタイルがランダムな位置に置かれた状態から始まります。以前のコードはこうでした。

```tsx
'use client';

function use2048Game() {
  const [state, setState] = useState(() => {
    const grid = addRandomTile(addRandomTile(createEmptyGrid())); // Math.random を使う
    const best = typeof window !== 'undefined'
      ? Number(localStorage.getItem('2048-best') ?? 0)
      : 0;
    return { grid, score: 0, bestScore: best };
  });
  // ...
}
```

`'use client'` を付けていても、**クライアントコンポーネントは最初の HTML を作るためにサーバー側でも実行されます**。ここに 2 つの問題があります。

1. `Math.random()`：サーバーとブラウザで別の乱数が出る → タイルの位置が違う
2. `typeof window !== 'undefined'`：サーバーでは 0、ブラウザでは保存したベストスコア → 数字が違う

どちらも「サーバーとブラウザで最初の描画結果が変わる」パターンです。React の開発版のエラーメッセージにも、原因の例として `typeof window !== 'undefined'` での分岐や `Date.now()`・`Math.random()` がはっきり挙げられています。

## 直し方1：ブラウザでしか決まらない値はマウント後に入れる

いちばん素直な直し方は、**初回の描画はサーバーと同じ「空の状態」にして、ブラウザに来てから（マウント後に）値を入れる**ことです。

```tsx
function use2048Game() {
  // 初回はサーバーと同じ、決まった値にする
  const [state, setState] = useState({ grid: createEmptyGrid(), score: 0, bestScore: 0 });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // ここはブラウザでしか実行されない
    const grid = addRandomTile(addRandomTile(createEmptyGrid()));
    let best = 0;
    try {
      best = Number(localStorage.getItem('2048-best') ?? 0);
    } catch {
      // プライベートモードなどで localStorage が使えない場合
    }
    setState((prev) => ({ ...prev, grid, bestScore: best }));
    setIsReady(true);
  }, []);
  // ...
}
```

`useEffect` は**サーバーでは実行されず**、Hydration が終わったあとにブラウザで実行されます。最初の描画は必ずサーバーと一致し、そのあと普通の state 更新として盤面が入ります。

一瞬だけ空の盤面が表示されますが、ゲームではほとんど気になりません。気になる場合は、`isReady` が `false` の間はスケルトン（読み込み中の表示）を出します。

`localStorage` を `try/catch` で囲んでいるのは、Safari のプライベートモードや、ストレージを無効にしたブラウザで例外が出ることがあるためです。

## 落とし穴：保存処理が先に動いて記録を消す

この修正で、私はもう 1 つバグを出しかけました。ベストスコアを保存する `useEffect` が、**読み込みより先に 0 を保存してしまう**問題です。

```tsx
// ❌ 初回の描画直後に bestScore=0 を保存してしまう
useEffect(() => {
  localStorage.setItem('2048-best', String(state.bestScore));
}, [state.bestScore]);
```

初回の描画では `bestScore` は 0 です。この effect は初回にも実行されるので、**保存してあった記録を 0 で上書き**します。effect は書いた順に同じタイミングで実行されるので、保存の effect が読み込みより上に書かれていると、読み込む前に 0 で上書きされて記録が消えます。

`isReady` で読み込みが終わるまで保存しないようにします。

```tsx
useEffect(() => {
  if (!isReady) return; // 読み込み前は保存しない
  try {
    localStorage.setItem('2048-best', String(state.bestScore));
  } catch {
    // ignore
  }
}, [state.bestScore, isReady]);
```

「読み込み」と「保存」を両方 effect で書くときは、この順番の問題をいつも疑ってください。

## 直し方2：useSyncExternalStore を使う

`localStorage` の値を表示するだけなら、React 18 から使える `useSyncExternalStore` がきれいです。**サーバーでの値（`getServerSnapshot`）を別に渡せる**ので、Hydration の不一致が起きません。

```tsx
import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange); // 他のタブでの変更
  return () => window.removeEventListener('storage', onChange);
}

function useBestScore() {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem('2048-best') ?? '0', // ブラウザでの値
    () => '0'                                       // サーバーでの値
  );
}
```

React は Hydration のときにまず `getServerSnapshot` の値で描画し、そのあとブラウザでの値に更新してくれます。`storage` イベントを購読しておけば、**別のタブでベストスコアが更新されたとき**にも追従します。

注意点として、ブラウザでの値を返す関数は、値が変わっていなければ**同じ値を返す**必要があります。文字列や数値なら問題ありませんが、毎回 `JSON.parse` した新しいオブジェクトを返すと、無限に再描画されます。オブジェクトを扱うときは、元の文字列が変わったときだけパースし直すようにキャッシュしてください。

## そのほかのよくある原因

ゲーム以外でもよく見る原因と、直し方をまとめます。

| 原因 | 例 | 直し方 |
|------|-----|-------|
| 現在時刻 | 「3 分前に投稿」 | マウント後に計算する。または日時を表示する要素に `suppressHydrationWarning` |
| ロケールの違い | `toLocaleString()` | タイムゾーンとロケールを明示する（`'ja-JP'`, `timeZone: 'Asia/Tokyo'`） |
| HTML の入れ子の誤り | `<p>` の中に `<div>` | 正しい入れ子に直す。開発版のエラーに場所が出る |
| ブラウザ拡張 | 翻訳・パスワード管理の拡張が DOM を書き換える | シークレットウィンドウで再現するか確認する |

`suppressHydrationWarning` は、**その要素 1 つ（1 階層だけ）の、テキストや属性の不一致**を黙らせる機能です。子要素の中身までは効きません。原因がわかっていて、ずれても問題がない場合（時刻表示など）に限って使います。根本的な不一致を隠すために使うと、本当のバグが見えなくなります。

### ブラウザ拡張が原因か切り分ける

自分の手元でだけエラーが出る場合は、ブラウザ拡張を疑います。シークレットウィンドウ（拡張が無効の状態）で開いてエラーが消えるなら、拡張が原因です。React の開発版のエラーメッセージでも、この可能性が案内されています。

## 再発を防ぐ

Hydration エラーは、**本番ビルドで実際にページを開かないと気づきにくい**エラーです。ADA Lab では、Playwright で全ゲームのページを開き、コンソールにエラーが出ていないかを確認するテストを用意しています。

```typescript
const errors: string[] = [];
page.on('pageerror', (err) => errors.push(err.message));
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });

await page.goto('/games/2048');
await page.waitForLoadState('networkidle');
expect(errors.filter((e) => /#418|Hydration/.test(e))).toEqual([]);
```

2 人で同時に操作するテストの書き方は [Playwright の 2 人同時操作の記事](/blog/playwright-multi-user-e2e)で紹介しています。

## まとめ

- Hydration エラーは、**サーバーの HTML とブラウザの初回描画が違う**と起きる
- `'use client'` のコンポーネントもサーバーで一度実行される
- `Math.random()`・`Date.now()`・`localStorage`・`typeof window` での分岐を、**初回描画に使わない**
- ブラウザでしか決まらない値は `useEffect` でマウント後に入れる。保存の effect は読み込み完了まで待つ
- 表示するだけなら `useSyncExternalStore` で、サーバー用の値を別に渡す

実際に直した 2048 は [ADA Lab のゲーム](/games/2048)で遊べます。Next.js のパフォーマンス改善は [Core Web Vitals の記事](/blog/core-web-vitals-nextjs-optimization)もあわせてどうぞ。
