---
title: "Durable ObjectsのWebSocketで部屋が約10秒で消える原因と対策"
date: "2026-12-14"
publishDate: "2026-12-14"
description: "Durable Objects の WebSocket 対戦で、放置した部屋が約10秒で消える原因は Hibernation API でした。accept() への切り替えと ping、半開き接続の検出までを実装コード付きで解説します。"
tags: ["Durable Objects", "Cloudflare Workers", "WebSocket", "オンライン対戦", "リアルタイム通信", "TypeScript", "ゲーム開発"]
author: "Adabana Saki"
category: "プログラミング"
---

# Durable ObjectsのWebSocketで部屋が約10秒で消える原因と対策

Cloudflare Durable Objects（以下 DO）で WebSocket の対戦部屋を作ったら、**部屋を作って少し待つと「Room not found」になる**。ADA Lab の[ミニゲーム](/games)のオンライン対戦で、実際にこの不具合を出していました。

友達に部屋コードを LINE で送って、相手が入力するまでの十数秒。そのあいだに部屋が消えていたのです。原因は **WebSocket Hibernation API と「状態をメモリにだけ持つ設計」の組み合わせ**でした。この記事では、原因の調べ方と、実際に入れた 3 つの対策を書きます。

DO で対戦部屋を作る基本は[リバーシのリアルタイム対戦の記事](/blog/othello-battle-durable-objects)にまとめています。この記事はその続きの「本番で起きたこと」です。

## 症状：放置すると部屋が消える

再現手順はこうでした。

1. A さんが部屋を作る（6 桁のコードが出る）
2. 10 秒ほど何もしない
3. B さんがコードを入れて参加 → **「部屋が見つかりません」**

すぐに参加すると成功するので、手元のテストでは気づけませんでした。コードを口頭で伝えたり、別のアプリに貼ったりする現実の使い方でだけ壊れる、たちの悪いバグです。

待機室だけでなく、**結果画面で少し放置してから「もう一度」を押すと再戦できない**こともありました。こちらも原因は同じです。

## 原因：Hibernation で DO がメモリから消える

当時のコードは、WebSocket を `ctx.acceptWebSocket()`（Hibernation API）で受け付けていました。一方で、部屋の状態（プレイヤー一覧・準備完了フラグ・タイマー）は **DO のインスタンス変数、つまりメモリにだけ**置いていました。

Cloudflare の [Durable Object のライフサイクル](https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/)のドキュメントには、次のように書かれています。

- 何もイベントが来ない DO は、**10 秒の無通信で休止（hibernate）できる状態**になる
- 休止できない DO は、70〜140 秒の無通信でメモリから退避される
- 標準の WebSocket API（`ws.accept()`）を使っている、`setTimeout` / `setInterval` が残っている、などの場合は休止しない。Hibernation API で受けた接続はこの条件の対象外

そして休止から起きるときは **コンストラクタが再実行され、メモリ上の状態はリセット**されます。Hibernation API を使いながら状態をメモリにしか持っていなかったので、10 秒放置した時点で部屋の中身が消え、次のリクエストでは空っぽの部屋（＝存在しない部屋）に見えていたわけです。

```text
部屋を作る ─→ [DO: players=[A]] ─(10 秒無通信)→ 休止 ─→ 再起動
                                                     players=[] ← 消えた
B が参加 ─→ 「Room not found」
```

## 対策の選択肢は 2 つ

Hibernation API を使う設計そのものは正しいです。休止中は課金の対象になる時間（Duration）が発生しないので、待機が長い用途ではむしろ推奨されています。直し方は 2 つありました。

| 方法 | やること | 向いているケース |
|------|---------|----------------|
| A. 状態を休止に耐える形にする | `ws.serializeAttachment()` や Storage に状態を保存し、起動時に復元 | 接続が長時間つながりっぱなしのチャット等 |
| B. 休止させない | `ws.accept()`（標準 API）で受ける | 対戦のように短時間で終わり、タイマーをメモリで回す部屋 |

ADA Lab の対戦部屋は `setTimeout` で「相手がゲームオーバーしてから 5 秒後に強制終了」などのタイマーを多用していて、これを休止に耐える形に書き直すのは大仕事でした。1 試合が数分で終わることもあり、**B の「休止させない」を選びました**。

```typescript
// socket.ts — WebSocket の受け入れ（ハイバネーションなし）
export function acceptSocket(ws: WebSocket, handlers: SocketHandlers): void {
  ws.accept(); // ← ctx.acceptWebSocket(ws) から変更
  ws.addEventListener('message', (event) => {
    void handlers.webSocketMessage(ws, event.data as string | ArrayBuffer);
  });
  ws.addEventListener('close', () => void handlers.webSocketClose(ws));
  ws.addEventListener('error', (e) => void handlers.webSocketError(ws, e));
}
```

`ctx.acceptWebSocket()` のときは DO クラスの `webSocketMessage()` などのメソッドが呼ばれますが、`accept()` に変えるとイベントリスナーで受ける形になります。既存のハンドラをそのまま渡せるように薄いラッパーを 1 つ作り、6 種類の部屋（テトリス・2048・スネーク・タイピング・マインスイーパー・リバーシ）から共通で使いました。

:::note warn 課金への影響
標準 API では接続が開いている間 DO がメモリに残るため、休止による節約は効きません。個人のミニゲームの規模なら問題になりませんでしたが、同時接続が多いサービスでは A の方法を検討してください。
:::

## 対策2：クライアントから 5 秒ごとに ping を送る

これだけでは、まだ穴があります。**古いバージョンのサーバーが動いている間**や、何かの理由で休止条件を満たしてしまった場合に備えて、クライアントからも定期的にメッセージを送るようにしました。10 秒で休止するなら、その半分の 5 秒間隔です。

```typescript
// クライアント（React フック内）
const BATTLE_PING_INTERVAL_MS = 5000;

ws.onopen = () => {
  pingTimer = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'ping' }));
    }
  }, BATTLE_PING_INTERVAL_MS);
};
```

サーバーは `ping` に `pong` を返すだけです。これで「待機室で放置」「結果画面で放置」でも部屋が消えなくなりました。

## 対策3：close が届かない「半開き」の接続を検出する

ping を入れたら、別の問題が見えてきました。**スマホで電波が切れると、サーバーに close が届かない**のです。残った側は「対戦中」のまま、相手を永遠に待ち続けます。

TCP の接続が片側だけ生きているこの状態は「半開き（half-open）」と呼ばれます。WebSocket の `close` イベントは、切断を相手が知らせてくれたときにしか来ません。ですから**「最後にメッセージが来てから何秒たったか」を両側で見張る**必要があります。

### サーバー側の見張り

```typescript
const STALE_MS = 8_000;  // 相手に「通信が不安定」を知らせる
const DEAD_MS = 20_000;  // 切断として扱う

export function acceptSocket(ws: WebSocket, handlers: SocketHandlers): void {
  ws.accept();
  let lastSeen = Date.now();
  let closed = false;

  const finish = () => {
    if (closed) return;
    closed = true;
    clearInterval(idleTimer);
    void handlers.webSocketClose(ws); // 退出処理（相手の勝ちを確定など）
    try { ws.close(1000, 'idle'); } catch { /* already closed */ }
  };

  const idleTimer = setInterval(() => {
    const idle = Date.now() - lastSeen;
    if (idle > DEAD_MS) finish();
    // idle > STALE_MS なら同じ部屋の相手に通知（省略）
  }, 1_000);

  ws.addEventListener('message', (event) => {
    if (closed) return;
    lastSeen = Date.now();
    void handlers.webSocketMessage(ws, event.data as string);
  });
  ws.addEventListener('close', finish);
}
```

`setInterval` を DO 内で回すと休止の条件を満たさなくなりますが、すでに `accept()` で休止しない設計にしているので問題ありません。逆に Hibernation API を使う場合は、この方法ではなく [Alarms](https://developers.cloudflare.com/durable-objects/api/alarms/) で見張る必要があります。

### クライアント側の見張り

クライアントも同じ考え方です。5 秒ごとに ping を送っていれば、5 秒以内に pong が返ってくるはずです。

| 無通信の時間 | クライアントの表示 |
|------------|------------------|
| 6 秒 | 「通信が不安定です」 |
| 12 秒 | 「接続が切れました」＋「もう一度接続」ボタン |

```typescript
export function watchSocket(ws: WebSocket, onDead: () => void): () => void {
  let lastSeen = Date.now();
  const onMessage = () => { lastSeen = Date.now(); };
  ws.addEventListener('message', onMessage);
  const timer = setInterval(() => {
    // 接続途中は onerror / onclose に任せる
    if (ws.readyState !== WebSocket.OPEN) { lastSeen = Date.now(); return; }
    if (Date.now() - lastSeen > 12_000) { stop(); onDead(); }
  }, 1000);
  function stop() {
    clearInterval(timer);
    ws.removeEventListener('message', onMessage);
  }
  return stop;
}
```

## 古いクライアントを巻き込まない工夫

この変更でいちばん気を使ったのは、**キャッシュに残った古いクライアント**です。古い版は 30 秒ごとにしか ping を送らないので、サーバーが一律「20 秒で切断」にすると、普通に遊んでいる人を切ってしまいます。

そこでサーバーは、**直前のメッセージから 10 秒未満で次のメッセージが届いたら新しいクライアント**とみなし、20 秒で切断。それ以外は従来どおり 45 秒で切断、という 2 段構えにしました。プロトコルにバージョン番号を入れておけばもっと素直に書けたので、これから作るなら最初から `{"type":"hello","v":2}` のようなメッセージを送らせるのがおすすめです。

## もう1つの落とし穴：古いソケットの onclose

再接続を実装したときに、**新しい接続がつながった直後に「切断されました」と表示される**バグも出ました。古いソケットを `close()` すると、少し遅れてその `onclose` が発火し、新しい接続の状態を「切断」で上書きしていたのです。

```typescript
// 古いソケットはハンドラを外してから閉じる
export function closeSocket(ws: WebSocket | null): void {
  if (!ws) return;
  ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null;
  try { ws.close(); } catch { /* already closed */ }
}
```

## 確認方法：待ち時間を入れたテストを書く

この種のバグは「すぐ操作する」テストでは絶対に見つかりません。ADA Lab では Playwright で 2 人のユーザーを用意し、**部屋を作ってから 12 秒待って参加する**テストを、ワーカーを直すたびにリリース前に回しています。回線断も `context.setOffline(true)` で再現できます。このテストの書き方は次回以降の記事で詳しく紹介する予定です。

## まとめ

- Hibernation API を使う DO は **10 秒の無通信で休止でき、メモリ上の状態は消える**
- 状態をメモリにだけ持つなら `ws.accept()` で受けるか、`serializeAttachment()` / Storage で復元できるようにする
- ping を短い間隔で送り、**最後に受信した時刻**で半開きの接続を両側から検出する
- 古いソケットはハンドラを外してから閉じる
- 「放置してから操作する」テストを用意する

自分の DO で同じ症状が出ていたら、まず `acceptWebSocket` を使っていないか、状態がどこにあるかを確認してみてください。実際に直した対戦は [ADA Lab のゲーム](/games)から誰でも遊べます。
