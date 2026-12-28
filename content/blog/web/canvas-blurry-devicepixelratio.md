---
title: "Canvasがぼやける原因とdevicePixelRatioの正しい対応"
date: "2026-12-26"
publishDate: "2026-12-26"
description: "canvas がスマホや Retina でぼやける原因は devicePixelRatio です。解像度と表示サイズの違い、setTransform での正しい対応、画面回転やズームへの追従、重くしないための上限まで解説します。"
tags: ["Canvas", "JavaScript", "TypeScript", "フロントエンド", "スマホ対応", "ゲーム開発"]
author: "Adabana Saki"
category: "Web開発"
---

# Canvasがぼやける原因とdevicePixelRatioの正しい対応

`<canvas>` に描いた文字や線が、**PC では綺麗なのにスマホだとぼやける**。canvas を使い始めた人がほぼ必ず通る道です。

原因は **devicePixelRatio（デバイスピクセル比）**への対応漏れです。この記事では、なぜぼやけるのかを説明したうえで、正しい対応コードを紹介します。ADA Lab の[テトリス](/games/tetris)や弾幕シューティングの BoolShoot で実際に使っている方法です。

> BoolShoot は2026年12月28日に、[新作の弾幕シューティング](https://boolshoot.adalabtech.com)に置き換わりました。この記事に出てくるのは、置き換える前の BoolShoot のコードです。

## なぜぼやけるのか

canvas には 2 つのサイズがあります。

| サイズ | 設定方法 | 意味 |
|-------|---------|------|
| 描画バッファの解像度 | `canvas.width` / `canvas.height` | 実際に何ピクセル分の絵を持つか |
| 画面上の表示サイズ | CSS の `width` / `height` | 何 CSS ピクセルの大きさで表示するか |

一方、最近のスマホや Retina ディスプレイは、**1 CSS ピクセルを 2〜3 個の物理ピクセルで表示**しています。この倍率が `window.devicePixelRatio` です。iPhone なら多くの機種で 3、一般的なノート PC なら 1〜2 です。

```text
canvas.width = 300（バッファは 300px 分）
CSS width   = 300px
devicePixelRatio = 3

→ 画面上は 900 物理ピクセル分の場所に、300px 分の絵を 3 倍に引き伸ばして表示
→ ぼやける
```

画像を拡大表示するとぼやけるのと同じことが、canvas 全体で起きているわけです。

## 正しい対応：バッファを DPR 倍にして、座標は CSS ピクセルのまま

対応方法は次の 3 ステップです。

1. バッファの解像度を **表示サイズ × devicePixelRatio** にする
2. CSS の表示サイズは元のまま
3. `setTransform` で描画を DPR 倍に拡大し、**描画コードは CSS ピクセルのまま書く**

```typescript
function setupCanvas(canvas: HTMLCanvasElement, cssWidth: number, cssHeight: number) {
  const dpr = window.devicePixelRatio || 1;

  // 1. バッファは物理ピクセル分
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);

  // 2. 表示サイズは CSS ピクセル
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;

  // 3. 座標系を DPR 倍に
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

const ctx = setupCanvas(canvas, 300, 600);
ctx.fillRect(10, 10, 100, 50); // ← CSS ピクセルで書けば、くっきり描かれる
```

ポイントは 3 です。`setTransform` で拡大しておけば、ゲームのロジックや当たり判定は **CSS ピクセルの座標のまま**書けます。DPR を意識するのはセットアップの 1 か所だけになります。

:::note warn scale() ではなく setTransform()
`ctx.scale(dpr, dpr)` でも同じ見た目になりますが、`scale` は**今の変換に掛け算**されます。リサイズのたびに呼ぶと 2 倍、4 倍、8 倍……と膨らんでいきます。`setTransform` は変換を丸ごと置き換えるので、何度呼んでも安全です。なお、`canvas.width` を設定し直すと変換もリセットされます。
:::

## リサイズ・画面回転・ズームに追従する

スマホを横にしたとき、ブラウザでズームしたとき、外部モニターにウィンドウを移したとき。表示サイズや DPR は途中で変わります。

### 表示サイズの変化は ResizeObserver で

CSS で `width: 100%` のように親に合わせている場合は、`ResizeObserver` で要素の大きさの変化を拾います。

```typescript
const ro = new ResizeObserver((entries) => {
  const { width, height } = entries[0].contentRect;
  setupCanvas(canvas, width, height);
  draw(); // バッファを作り直すと中身は消えるので描き直す
});
ro.observe(canvas.parentElement!);
```

`canvas.width` を設定すると**中身はクリアされます**。リサイズ後は必ず描き直してください。

### DPR の変化は matchMedia で

ブラウザのズーム（Ctrl + / Ctrl -）や、DPR の違うモニターへの移動では、表示サイズが変わらなくても DPR だけが変わります。これは `resize` イベントでは拾えないことがあるので、`matchMedia` で監視します。

```typescript
function watchDpr(onChange: () => void) {
  const listen = () => {
    const mq = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    mq.addEventListener('change', () => {
      onChange();
      listen(); // 新しい DPR で監視し直す
    }, { once: true });
  };
  listen();
}
```

「今の DPR と一致する」メディアクエリを作り、それが一致しなくなった瞬間に呼ばれる、という仕組みです。DPR が変わるたびにクエリを作り直す必要があるので、`{ once: true }` で 1 回ごとに付け直しています。

## スマホで重くしないために：DPR に上限を付ける

DPR 対応をすると、描くピクセル数は **DPR の 2 乗倍**になります。DPR 3 のスマホでは 9 倍です。弾が数百発飛び、しかも全画面の canvas を毎フレーム描き直す BoolShoot では、この差がそのまま処理の重さになります。

そこで、BoolShoot では **DPR の上限を 2** にしています。

```typescript
const dpr = Math.min(window.devicePixelRatio || 1, 2);
```

DPR 2 と 3 の差は、動きの速いゲーム画面ではほとんど気づきません。一方、描くピクセル数は 4 倍と 9 倍で、2 倍以上違います。**静止した文字や図表は DPR そのまま、動きの多いゲームは上限 2** くらいが、私の経験では落としどころでした。

### ぼかす背景は低解像度で

もう 1 つ効いたのが、背景の描き分けです。BoolShoot の背景はぼかしたグラデーションなので、**画面の半分の解像度**のオフスクリーン canvas に一度だけ描き、毎フレームそれを拡大して貼っています。

```typescript
const bg = document.createElement('canvas');
const scale = 0.5; // ぼかしなので低解像度で十分
bg.width = Math.max(1, Math.round(width * scale));
bg.height = Math.max(1, Math.round(height * scale));
// bg に背景を一度だけ描いておく ...

// 毎フレーム
ctx.drawImage(bg, 0, 0, width, height);
```

くっきりさせる必要があるもの（弾・文字・自機）だけ高解像度で描く、という考え方です。

## よくあるつまずき

### 1px の線がにじむ

DPR が 1 の画面で、整数座標に 1px の線を引くと、線が 2 つのピクセルにまたがって薄く太く見えます。線の中心がピクセルの境界に来るためです。0.5 ずらすとくっきりします。

```typescript
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(10.5, 0);
ctx.lineTo(10.5, 100);
ctx.stroke();
```

DPR 2 の画面では 1 CSS ピクセル＝2 物理ピクセルなので、この問題は起きにくくなります。

### ドット絵がぼやける

ドット絵を拡大して描くと、ブラウザが補間してぼやけます。補間を切ります。

```typescript
ctx.imageSmoothingEnabled = false;
```

`canvas.width` を設定し直すとこの設定もリセットされるので、`setupCanvas` の中で毎回設定します。

### マウス座標がずれる

`setTransform` 方式にしていれば、マウスやタッチの座標は CSS ピクセルのまま使えます。

```typescript
canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left; // CSS ピクセル
  const y = e.clientY - rect.top;
  // DPR を掛ける必要はない
});
```

ここで DPR を掛けてしまうと、クリック位置が右下にずれます。バッファの座標で計算しているコードが混ざっていないか確認してください。

## 確認方法

DPR 対応ができているかは、PC の Chrome DevTools でも確認できます。デバイスツールバー（Ctrl+Shift+M）で iPhone などを選ぶと DPR も切り替わるので、文字の輪郭を拡大して見比べてみてください。

ADA Lab では Playwright のテストで、スマホの画面サイズのときに **`canvas.width` が表示サイズ × DPR になっているか**を自動でチェックしています。

```typescript
const ok = await page.evaluate(() => {
  const c = document.querySelector('canvas')!;
  const rect = c.getBoundingClientRect();
  return Math.abs(c.width - rect.width * devicePixelRatio) <= 1;
});
```

## まとめ

- canvas がぼやけるのは、バッファの解像度が物理ピクセルより小さいから
- バッファは「表示サイズ × DPR」、座標は `setTransform(dpr, 0, 0, dpr, 0, 0)` で CSS ピクセルのまま
- `scale()` は累積するので、`setTransform()` を使う
- リサイズは ResizeObserver、DPR の変化は matchMedia で拾う
- 動きの多いゲームは DPR に上限を付け、ぼかしの背景は低解像度で

描画が重い場合の対策は、次回の弾幕ゲームの最適化の記事でも詳しく書く予定です。ゲームループの基本は [requestAnimationFrame の記事](/blog/game-loop-requestanimationframe-deltatime)をどうぞ。
