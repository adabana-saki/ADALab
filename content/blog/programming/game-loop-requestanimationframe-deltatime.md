---
title: "requestAnimationFrameでゲームループを作る：deltaTimeと一時停止"
date: "2026-12-24"
publishDate: "2026-12-24"
description: "requestAnimationFrame でゲームループを正しく作る方法。120Hz 画面で速くなる問題を deltaTime で直し、タブ復帰時のワープ、固定タイムステップ、自動ポーズまで実例付きで解説します。"
tags: ["JavaScript", "TypeScript", "ゲーム開発", "Canvas", "requestAnimationFrame", "フロントエンド"]
author: "Adabana Saki"
category: "プログラミング"
---

# requestAnimationFrameでゲームループを作る：deltaTimeと一時停止

ブラウザでゲームを作ると、最初に書くのが**ゲームループ**です。「毎フレーム、状態を更新して描画する」だけなので数行で書けますが、素朴に書いたまま公開すると次のような問題が出ます。

- 120Hz や 144Hz のモニターだと、敵が速すぎる
- 別のタブから戻ったら、いきなりゲームオーバーになっている
- 一時停止しているのに、経過時間だけ進んでいる

ADA Lab の[ミニゲーム](/games)や弾幕シューティングの BoolShoot で、私もこのあたりを一通り経験しました。この記事では、`requestAnimationFrame` を使ったゲームループを、これらの問題が起きない形で組み立てていきます。

> BoolShoot は2026年12月28日に、[新作の弾幕シューティング](https://boolshoot.adalabtech.com)に置き換わりました。この記事に出てくるのは、置き換える前の BoolShoot のコードです。

## setInterval ではなく requestAnimationFrame

まず前提です。ゲームループは `setInterval(update, 16)` ではなく `requestAnimationFrame`（rAF）で回します。

- rAF は**画面の描き換えのタイミング**に合わせて呼ばれるので、カクつきやちらつきが出にくい
- バックグラウンドのタブでは呼ばれなくなり、無駄に電池を使わない

2 つ目は長所ですが、後で出てくる「タブ復帰時のワープ」の原因にもなります。タイマー系の処理がバックグラウンドでどう間引かれるかは、[ポモドーロタイマーの記事](/blog/pomodoro-timer-state-design)でも詳しく書いています。

## 問題1：120Hz の画面だと2倍速になる

よくある最初の実装はこうです。

```javascript
// ❌ フレームごとに一定量動かす
function loop() {
  enemy.x += 2; // 1 フレームに 2px
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
```

rAF が呼ばれる回数は**画面のリフレッシュレートで変わります**。60Hz なら 1 秒に 60 回、120Hz や 144Hz のモニターならその 2 倍以上です。1 フレームに 2px 動かすと、120Hz の画面では**敵が 2 倍の速さ**で動きます。最近は 120Hz のスマホも珍しくないので、これは実際に起きる問題です。

### deltaTime で「秒あたり」にする

直し方は、**前のフレームから何秒たったか（deltaTime、dt）**を測って、速度に掛けることです。

```javascript
let last = performance.now();

function loop(now) {
  const dt = (now - last) / 1000; // 秒
  last = now;

  enemy.x += 120 * dt; // 1 秒に 120px（60Hz で 1 フレーム 2px と同じ）
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
```

rAF のコールバックには、呼ばれた時刻（`performance.now()` と同じ基準のミリ秒）が引数で渡されます。速度を「px/秒」で考えるようにすれば、画面のリフレッシュレートに関係なく同じ速さになります。

## 問題2：タブから戻るとワープする

dt を入れると、今度は別の問題が出ます。別のタブを 30 秒見てから戻ってくると、rAF が止まっていた 30 秒分の dt が**1 フレームでまとめて**入ってきます。

```text
dt = 30 秒 → 敵が 3600px 移動 → 自機を貫通して画面外へ
           → 弾が自機をすり抜ける、または一気に当たってゲームオーバー
```

対策は **dt に上限を付ける**ことです。BoolShoot では 1/20 秒（50ms）を上限にしています。

```javascript
function loop(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (!(dt > 0)) dt = 0;         // 初回や時刻の逆転に備える
  dt = Math.min(dt, 1 / 20);     // 長い停止のあとで一気に進まない

  update(dt);
  draw();
  requestAnimationFrame(loop);
}
```

上限を付けると、処理が重くて 20fps を下回る端末では**ゲーム全体がスローモーション**になります。弾が壁をすり抜けるよりはずっとましなので、アクションゲームではこのトレードオフを受け入れることが多いです。

`!(dt > 0)` という書き方は、`dt` が `NaN` や負の値のときもまとめて 0 にするためのものです。`dt <= 0` だと `NaN` を通してしまいます。

## 問題3：速さで結果が変わる（固定タイムステップ）

dt を掛ける方式（可変タイムステップ）には、もう 1 つ弱点があります。dt が大きいと、**1 回の更新で動く距離が大きくなり、当たり判定をすり抜ける**ことです。また、同じ操作でもフレームレートによって結果が微妙に変わります。

オンライン対戦のように「両者で結果がそろってほしい」ゲームや、物理演算があるゲームでは、**固定タイムステップ**が使われます。更新は常に一定の dt（例えば 1/60 秒）で行い、余った時間は次のフレームに持ち越します。

```javascript
const STEP = 1 / 60;
let acc = 0;
let last = performance.now();

function loop(now) {
  acc += Math.min((now - last) / 1000, 0.25); // ここでも上限は付ける
  last = now;

  let steps = 0;
  while (acc >= STEP && steps < 5) {
    update(STEP);   // 常に同じ dt で更新
    acc -= STEP;
    steps++;
  }
  if (steps === 5) acc = 0; // 追いつけないときは諦める

  draw();
  requestAnimationFrame(loop);
}
```

`steps < 5` の上限は、重い端末で「更新が追いつかず、さらに重くなる」悪循環を防ぐためのものです。

どちらを選ぶかの目安は次のとおりです。

| 方式 | 向いているもの |
|------|---------------|
| 可変タイムステップ（dt を掛ける） | 弾幕・アクションなど、多少の誤差が問題にならないもの |
| 固定タイムステップ | 物理演算、リプレイ、結果の再現性が必要なもの |

## 一時停止を正しく作る

### 止めるのは「時間」

一時停止は「rAF を止める」だけでは不十分です。ゲーム内の**経過時間**も止めなければいけません。

ADA Lab のテトリスでは、以前「一時停止中も経過時間が進み続ける」バグがありました。経過時間を `Date.now() - startTime` で出していたのが原因です。このときは、一時停止した時刻を覚えておき、再開時に**止まっていた時間の分だけ `startTime` を後ろにずらす**ことで直しました。

```javascript
function pause() {
  pausedAt = Date.now();
}
function resume() {
  startTime += Date.now() - pausedAt; // 止まっていた分を差し引く
  pausedAt = 0;
}
```

これから作るなら、ゲーム内の時間は**update で dt を足していく変数**で管理するほうが素直です。止めたときに自然に止まり、上のような補正が要りません。

```javascript
let gameTime = 0;
function update(dt) {
  if (paused) return;
  gameTime += dt; // 実時間ではなく、ゲーム内の時間
}
```

### タブを切り替えたら自動で止める

アクションゲームで、別のタブを見ている間に負けるのは理不尽です。`visibilitychange` で自動的に一時停止します。

```javascript
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') pause();
});
window.addEventListener('blur', () => {
  if (state === 'playing') pause();
});
```

`blur` も見ているのは、PC で別のウィンドウをクリックした場合に `visibilitychange` が来ないことがあるためです。再開は自動にせず、**プレイヤーが「再開」を押してから**にします。戻ってきた瞬間に弾が飛んできたら避けられません。

### 再開時に last を更新する

一時停止中に rAF を止めていた場合、再開時に `last` を更新し忘れると、止まっていた時間がまるごと dt に入ります。上限を付けていればワープはしませんが、1 フレームだけ動きが跳ねます。

```javascript
function resume() {
  paused = false;
  last = performance.now();
  requestAnimationFrame(loop);
}
```

## 1回の例外でループを止めない

最後に、地味ですが効いたものです。update の中で 1 回でも例外が出ると、次の `requestAnimationFrame` が呼ばれず、**ゲームが固まります**。BoolShoot では、ループの中身を try/catch で囲んでいます。

```javascript
function frame(now) {
  try {
    update(dt);
    draw();
  } catch (err) {
    console.error(err); // 1 フレームの例外でループを止めない
  }
  requestAnimationFrame(frame);
}
```

エラーを握りつぶすのは本来よくないことです。ただ、エフェクトの計算ミスのような軽い不具合で、プレイ中の画面が固まるよりはましだと判断しました。`console.error` には必ず残し、エラー監視を入れているならそちらにも送ります。エラー監視については [Sentry 入門の記事](/blog/sentry-beginners-guide)が参考になります。

## まとめ

- ゲームループは `requestAnimationFrame` で回す
- 移動量は「px/秒 × dt」で計算し、リフレッシュレートに依存させない
- dt には上限を付け、タブ復帰時のワープを防ぐ
- 再現性が必要なら固定タイムステップにする
- 一時停止ではゲーム内時間を止め、タブ切り替えで自動ポーズ。再開は手動で

ここで紹介した仕組みは、[ADA Lab のゲーム](/games)で実際に動いています。タブを切り替えて戻ってみると、一時停止の動きが確かめられます。
