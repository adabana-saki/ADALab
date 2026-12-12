---
title: "Playwrightで2人同時操作のE2Eテストを書く方法"
date: "2026-12-18"
publishDate: "2026-12-18"
description: "Playwright の browser.newContext() で 2 人のユーザーを同時に動かし、オンライン対戦やチャットを E2E テストする方法。待ち時間の再現、setOffline での回線断、不安定にしないコツまで解説します。"
tags: ["Playwright", "E2Eテスト", "テスト", "WebSocket", "オンライン対戦", "JavaScript", "開発ツール"]
author: "Adabana Saki"
---

# Playwrightで2人同時操作のE2Eテストを書く方法

チャット、共同編集、オンライン対戦。**2 人以上が同時に使う機能**は、1 人で画面を触るテストではほとんどのバグが見つかりません。

ADA Lab の[ミニゲーム](/games)には 6 種類のオンライン対戦があり、以前は 2 つのブラウザを手で並べて確認していました。それでも「同じニックネームだと両方 WIN になる」「再戦直後に相手が準備完了と表示される」といった不具合が本番まで残っていました。

そこで Playwright で **2 人のユーザーを自動で動かすテスト**を書きました。部屋を作る・参加する・3 回続けて対戦する・再戦する・途中でリロードする、までを 6 つのゲームで毎回同じ手順で確かめられるようになり、リリース前の不安がかなり減りました。この記事ではその書き方を紹介します。

なお、手元のスクリプトは `@playwright/test` のテストランナーではなく、Playwright をライブラリとして呼ぶ素の Node スクリプトです。考え方は同じなので、記事では読みやすいテストランナーの形で書きます（`goto('/games/...')` のような相対パスは、設定の `use.baseURL` を前提にしています）。

## 基本：ユーザーごとに BrowserContext を作る

Playwright の `BrowserContext` は、Cookie や localStorage を共有しない**独立したブラウザのプロファイル**です。ブラウザを 2 つ起動する必要はなく、1 つのブラウザから 2 つのコンテキストを作れば、別人として振る舞わせられます。

```typescript
import { test, expect } from '@playwright/test';

test('2 人で部屋に入れる', async ({ browser }) => {
  const ctxA = await browser.newContext();
  const ctxB = await browser.newContext();
  const alice = await ctxA.newPage();
  const bob = await ctxB.newPage();

  await alice.goto('/games/tetris/battle');
  await bob.goto('/games/tetris/battle');

  // ... 操作と検証

  await ctxA.close();
  await ctxB.close();
});
```

`@playwright/test` では、テスト関数の引数で `browser` を受け取れます。いつもの `page` フィクスチャは 1 人分しかないので、2 人目以降は自分でコンテキストを作るのがコツです。

:::note warn page を 2 つ開くだけではダメ
同じコンテキストで `newPage()` を 2 回呼ぶと、localStorage や Cookie を共有します。プレイヤー ID を localStorage に保存しているアプリでは、**2 つのタブが同じ人**になってしまいます。
:::

## 部屋を作って、コードで参加する

対戦の流れをテストにするとこうなります。A が部屋を作り、画面に出たコードを読み取って B が入力します。

```typescript
// A が部屋を作る
await alice.getByPlaceholder('名前を入力...').fill('Alice');
await alice.getByRole('button', { name: /部屋を作る/ }).click();

// 画面に出た 6 桁のコードを読む
const codeEl = alice.getByText(/^[A-Z0-9]{6}$/);
await expect(codeEl).toBeVisible();
const code = (await codeEl.textContent())!.trim();

// B がコードで参加
await bob.getByPlaceholder('名前を入力...').fill('Bob');
await bob.getByRole('button', { name: /部屋に参加/ }).click();
await bob.getByPlaceholder('XXXXXX').fill(code);
await bob.getByRole('button', { name: '参加する' }).click();

// 両方の画面に「プレイヤー (2/2)」と出る
await expect(alice.getByText('(2/2)')).toBeVisible();
await expect(bob.getByText('(2/2)')).toBeVisible();
```

**検証は必ず両方の画面で行う**のが大事です。片方の画面では正しく見えていても、もう片方には古い状態が出ている、というのがこの種のバグの典型だからです。

## 「人間らしい待ち時間」を入れる

私がいちばん効果を感じたのが、**部屋を作ってから参加するまでわざと待つ**テストです。

```typescript
// 部屋コードを LINE で送って、相手が入力するまでの時間を再現
const JOIN_DELAY = Number(process.env.JOIN_DELAY ?? 12_000);
await alice.waitForTimeout(JOIN_DELAY);
```

普段は `waitForTimeout` を使うべきではありません。ただ、ここでは**時間の経過そのものがテスト対象**です。実際、サーバー（Cloudflare Durable Objects）が約 10 秒の無通信で部屋の状態を失っていて、すぐ参加するテストでは毎回成功していました。原因と対策は[部屋が約10秒で消える問題の記事](/blog/durable-objects-websocket-room-lost)に書いています。

12 秒待つとテストは遅くなりますが、待機室・結果画面など「人が放置しがちな画面」だけに絞れば、全体で数十秒の増加で済みます。

## 回線断を setOffline で再現する

スマホで電車がトンネルに入ったとき、相手側はどうなるか。これも `BrowserContext.setOffline()` で再現できます。

```typescript
test('相手の回線が切れたら残った側が勝つ', async ({ browser }) => {
  // ... 対戦開始まで進める

  await ctxB.setOffline(true);

  // 残った側には警告 → 勝利
  await expect(alice.getByText('相手の通信が不安定です')).toBeVisible({ timeout: 15_000 });
  await expect(alice.getByText('WIN!')).toBeVisible({ timeout: 30_000 });
  // 切れた側には切断表示
  await expect(bob.getByText('接続が切れました')).toBeVisible({ timeout: 20_000 });

  // 復帰して再接続できる
  await ctxB.setOffline(false);
  await bob.getByRole('button', { name: 'もう一度接続' }).click();
});
```

`setOffline(true)` にすると、すでに開いている WebSocket も通信できなくなります。このときサーバーには close が届かないことがあり、**「close イベントが来ない切断」を検出できているか**を確かめられます。手動でテストしようとすると Wi-Fi を切ったりスマホを機内モードにしたりと面倒なので、自動化の恩恵が大きい部分です。

## スマホ同士の対戦もテストする

コンテキストを作るときにデバイスの設定を渡せば、スマホ同士の対戦も試せます。

```typescript
import { devices } from '@playwright/test'; // 先頭の import にまとめてもよい

const ctxA = await browser.newContext({ ...devices['iPhone 13'] });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
```

ADA Lab では、スマホ縦・タブレット・スマホ横の 3 パターンで「盤面が画面に収まっているか」「横スクロールが出ていないか」も同じテストの中で確認しています。

```typescript
const overflow = await alice.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
expect(overflow).toBe(false);
```

## 結果の「整合性」を確かめる

勝敗のあるゲームでは、**A が WIN なら B は LOSE**という関係を確かめます。どちらが勝つかを固定できないゲーム（2048 の点数勝負など）でも、整合性なら確かめられます。

```typescript
// Page 型は '@playwright/test' から import しておく
const resultOf = async (p: Page) => {
  const text = await p.locator('main').innerText();
  return /WIN!/.test(text) ? 'WIN' : /LOSE/.test(text) ? 'LOSE' : /引き分け|DRAW/.test(text) ? 'DRAW' : null;
};

const [a, b] = await Promise.all([resultOf(alice), resultOf(bob)]);
const ok = (a === 'WIN' && b === 'LOSE') || (a === 'LOSE' && b === 'WIN') || (a === 'DRAW' && b === 'DRAW');
expect(ok, `alice=${a} bob=${b}`).toBe(true);
```

冒頭の「同じニックネームだと両方 WIN」は、まさにこのチェックで捕まえるべきバグでした。勝者をニックネームで判定していたのが原因で、プレイヤー ID で判定するよう直しました。テストでは両者に違う名前を付けがちなので、**わざと同じ名前で対戦させるケース**を入れておくのがおすすめです。

## 不安定なテストにしないための3つのコツ

2 人を同時に動かすテストは、どうしても不安定（flaky）になりがちです。実際に効いたことを挙げます。

### 1. 入力はハイドレーション後に

Next.js のページでは、HTML が表示されてから React が動き出すまでに少し間があります。その間に `fill()` した文字は消えることがありました。**ボタンが有効になるまで待ってから入力**するか、入力後に値を読み直して確認します。

### 2. 同時操作は Promise.all で

「2 人がほぼ同時に再戦ボタンを押す」ケースは、`await` を順に書くと同時になりません。

```typescript
await Promise.all([
  alice.getByRole('button', { name: '再戦する' }).click(),
  bob.getByRole('button', { name: '再戦する' }).click(),
]);
```

逆に「A が押してから B が押す」順番のテストも別に用意します。ADA Lab ではこの 2 つで挙動が違い、順番に押したときだけ「相手が準備完了のまま」というバグがありました。

### 3. 乱数に結果を左右させない

テトリスのように乱数で展開が変わるゲームでは、「A が先に負ける」ように操作を作り込みます。ADA Lab のテストでは、負ける側はハードドロップを連打してすぐ積み上げ、勝つ側は何もしない、という単純な戦略で勝者を固定しました。

## CI に入れるか

正直に書くと、ADA Lab ではこのテストを**まだ CI には入れていません**。本物の対戦サーバー（Workers）につなぐので、外部の状態に左右されるからです。サーバー側を直したとき、リリース前に手元で `node e2e/games/battle/run.js tetris` のように回す運用にしています。

CI に入れるなら、`wrangler dev` でローカルにサーバーを立ててから回すのが筋です。その場合、CSP の `connect-src` がローカルの `ws://127.0.0.1:8787` を許可しているかに注意してください。本番用の `_headers` をそのまま使うと、接続がブラウザに黙ってブロックされます。

## まとめ

- ユーザーごとに `browser.newContext()` を作る（`newPage()` を増やすだけでは同一人物）
- 検証は**両方の画面で**行う
- 放置時間や同時押しなど、人間の操作の「間」を再現する
- `setOffline()` で close が届かない切断を再現する
- 勝敗は「WIN と LOSE がそろっているか」の整合性で確かめる

GitHub Actions でテストを自動化する基本は [Git 実践編の記事](/blog/git-cicd-practical-guide-2025)で紹介しています。実際にテストしている対戦は [ADA Lab のゲーム](/games)から遊べます。
