---
title: "Canvas弾幕ゲームを軽くする方法：弾数上限と画面サイズ別の難易度"
date: "2026-12-28"
publishDate: "2026-12-28"
description: "Canvas の弾幕ゲームをスマホでも軽く公平に遊べるようにした方法。shadowBlur をやめたスプライト化、配列の詰め直し、面積に比例した弾数上限、画面サイズ別の難易度調整を実装コード付きで解説します。"
tags: ["Canvas", "JavaScript", "ゲーム開発", "パフォーマンス", "スマホ対応", "BoolShoot"]
author: "Adabana Saki"
category: "プログラミング"
---

# Canvas弾幕ゲームを軽くする方法：弾数上限と画面サイズ別の難易度

ブラウザで動く弾幕シューティング BoolShoot を作りました。素の JavaScript と Canvas 2D だけで、画面に数百発の弾が飛びます。

> BoolShoot は2026年12月28日に、[新作の弾幕シューティング](https://boolshoot.adalabtech.com)に置き換わりました。この記事に出てくるのは、置き換える前の BoolShoot のコードです。

作っている途中で、2 種類の問題にぶつかりました。

1. **重い**：弾が増えるとスマホでカクつく
2. **不公平**：同じゲームなのに、スマホは難しすぎて PC は簡単すぎる

この記事では、Canvas ゲームを軽くするために効いた方法と、画面サイズが違っても難易度をそろえるための考え方を紹介します。Canvas がぼやける問題の対策は[devicePixelRatio の記事](/blog/canvas-blurry-devicepixelratio)、ループの組み方は [requestAnimationFrame の記事](/blog/game-loop-requestanimationframe-deltatime)にまとめています。

## 軽くする1：shadowBlur を毎フレーム使わない

弾幕ゲームの弾は光らせたくなります。Canvas 2D で光らせるいちばん簡単な方法は `ctx.shadowBlur` ですが、これは**描くたびにぼかしの計算が走る重い処理**です。数百発の弾に毎フレーム使うと、それだけでフレームレートが落ちます。

BoolShoot では、光る見た目を**起動時にオフスクリーン canvas に焼き込み**、毎フレームは `drawImage` で貼るだけにしています。

```javascript
const spriteCache = new Map();

function glowSprite(color, radius) {
  const key = `${color}:${radius}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const size = radius * 4;
  const c = document.createElement('canvas');
  c.width = c.height = size * 2;        // 2 倍の解像度で作っておく
  const g = c.getContext('2d');
  g.scale(2, 2);
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.25, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);

  const sprite = { canvas: c, size };
  spriteCache.set(key, sprite);
  return sprite;
}

// 毎フレーム：貼るだけ
function drawBullet(ctx, b) {
  const s = glowSprite(b.color, b.radius);
  ctx.drawImage(s.canvas, b.x - s.size / 2, b.y - s.size / 2, s.size, s.size);
}
```

弾の色と大きさの組み合わせは限られるので、キャッシュは小さく済みます。グラデーションや `shadowBlur` を使うのは起動時の 1 回だけになります。

光の重なりは `ctx.globalCompositeOperation = 'lighter'`（加算合成）で表現しています。これは `shadowBlur` ほど重くありません。

## 軽くする2：消えた弾は配列を詰め直して消す

弾は毎フレーム生まれて消えます。消すときに `splice` や `filter` を使うと、それぞれ要素の移動や新しい配列の生成が毎フレーム起きます。

BoolShoot では、更新ループの中で**生きている弾だけを前に詰める**書き方にしています。

```javascript
function updateBullets(bullets, dt, W, H) {
  let w = 0; // 書き込み位置
  for (let i = 0; i < bullets.length; i++) {
    const b = bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    // 画面外に出た弾は書き戻さない（＝消える）
    if (b.x < -40 || b.x > W + 40 || b.y < -40 || b.y > H + 40) continue;
    // 当たり判定など ...
    if (!b.dead) bullets[w++] = b;
  }
  bullets.length = w; // 後ろの余りを切り捨てる
}
```

1 回のループで「更新」「当たり判定」「削除」が終わり、新しい配列も作りません。弾の順番（＝描画順）も保たれます。

### 当たり判定は平方根を取らない

距離の比較は 2 乗のまま行います。`Math.sqrt` 自体は十分速いので劇的には変わりませんが、2 乗どうしで比べれば平方根を取る理由がそもそもありません。

```javascript
const dx = b.x - p.x, dy = b.y - p.y;
if (dx * dx + dy * dy < (b.r + p.r) ** 2) hit();
```

## 軽くする3：弾の数に上限を付ける

いちばん効果が大きく、そしてゲームデザインにも関わるのがこれです。**同時に画面に出せる敵弾の数に上限**を付けました。

```javascript
// 画面の面積に比例した上限（1280×800 で 300 発、最低 160 発）
this.bulletCap = Math.max(160, Math.round(300 * (w * h) / (1280 * 800)));

fireBullet(x, y, angle, speed, style) {
  // 危険弾（吸収できない赤い弾）は上限を無視して必ず出す
  const cap = style === 'danger' ? MAX_ENEMY_BULLETS : this.bulletCap;
  if (this.bullets.length >= cap) return null;
  // ...
}
```

ポイントは 2 つあります。

**面積に比例させた**こと。上限を固定の数にすると、スマホの小さな画面では弾の密度が高くなりすぎて避けられません。逆に 4K の大画面では弾がスカスカになります。

**危険弾は例外にした**こと。上限で弾を間引くと、ゲームの公平さに関わる「絶対に避けるべき弾」まで消えることがあります。プレイヤーから見ると、予告線が出たのに弾が来ない、という不自然な挙動になります。危険弾だけは別枠（上限 900）にしています。

### 弾が多いときは光を抑える

上限とは別に、弾が多いときは**吸収できる弾の明るさを下げる**ようにしました。加算合成で光る弾が重なると、画面が白っぽくなり、危険弾や自機の当たり判定の点が見えなくなるからです。

```javascript
const n = bullets.length;
const dim = n > 120 ? Math.max(0.6, 0.82 - (n - 120) / 700) : 0.82;
```

さらに、危険弾だけは加算合成をやめて**通常の合成で最前面に**描いています。光に溶けず、くっきり見えます。性能の工夫に見えて、実は見やすさのための工夫です。

## 公平にする：画面サイズで難易度が変わる問題

ここからが、もう 1 つの問題です。公開前のレビューで「スマホと PC で難易度が違いすぎる」と指摘されました。スマホの縦画面では弾が詰まって見え、大きなモニターでは逆に間延びして見えます。

原因は単純で、**敵の数や出現間隔を画面サイズに関係なく固定**していたからです。スマホの縦画面は PC の数分の 1 の面積しかありません。同じ数の敵が同じだけ弾を撃てば、スマホのほうが圧倒的に密度が高くなります。

### 最初の失敗：いろいろ調整しすぎた

最初は、画面が狭いときに**敵の数・弾の数・弾の速さ・弾の輪の密度**をそれぞれ別の係数で減らしました。結果、確かにスマホは簡単になりましたが、今度は「スマホだと弾の模様がスカスカで、弾幕っぽくない」「調整の理由が自分でもわからない」状態になりました。係数が 4 つもあると、どれがどう効いているのか追えません。

### 係数を1つにまとめた

作り直したのが、次の考え方です。

- **弾の模様と速さは、全画面で共通**にする（ゲームの見た目と感触は変えない）
- **敵の数・出現間隔・イベントの規模**だけを、画面サイズ係数で調整する
- 係数は**面積の平方根**に比例させる

```javascript
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// HUD やボタンを除いた「遊べる範囲」の幅と高さから計算
setSizeFactor(w, h) {
  const base = Math.sqrt((w * h) / (1280 * 640));
  // 背の低い横画面は上下に逃げ場が少ないので、少しだけ減らす
  this.sizeF = clamp(base, 0.66, 1.1) * (h < 320 ? 0.9 : 1);
}
```

### なぜ「面積の平方根」なのか

敵の弾は、撃たれてから画面を横切るまで残ります。

- 画面に残る弾の数 ≒ 敵の数 × 弾が画面を横切る時間
- 横切る時間は画面の**長さ**、つまり面積の平方根に比例する
- 弾の密度 ＝ 弾の数 ÷ 面積

これを整理すると、**敵の数を面積の平方根に比例させれば、面積あたりの弾の密度がそろいます**。面積にそのまま比例させると、小さい画面では敵が減りすぎて退屈になります。

下限の 0.66 と上限の 1.1 は、理論から出した値ではなく、実際に遊びながら決めた経験的な値です。小さすぎる画面で敵を減らしすぎると、今度は退屈になります。

### 経験値は補正していない

もう 1 つ心配だったのが、敵が減るとレベルアップが遅くなることです。ただ、狭い画面では敵が近くにいて倒しやすいので、**撃破数は大きくは変わらない**と考え、経験値の補正は入れていません。ここは今後、記録を見ながら確かめたいところです。

### 「遊べる範囲」で計算する

係数の計算には、画面全体ではなく、**HUD やボタンに隠れていない範囲**を使っています。スマホでは下にスキルボタン、上にスコアなどが並び、画面の縦方向のかなりの部分がそれらに取られます。要素の位置は `getBoundingClientRect()` で測っています。

```javascript
const top = hud.getBoundingClientRect().bottom + 6;
const bottom = skillBar.getBoundingClientRect().top - 8;
this.safe = { top, bottom, left: 8, right: W - 8 };
this.setSizeFactor(W - 16, bottom - top);
```

自機と雑魚敵もこの範囲の中に収めるようにしたので、「ボタンの裏に自機が隠れて被弾する」という問題も同時に直りました。

## 最初の1分はやさしくする

最後に、数字の調整を 1 つ。BoolShoot では、**開始から 1 分間は被ダメージを最大 30% 軽く**しています。

```javascript
const ease = 0.7 + 0.3 * Math.min(1, gameTime / 60);
damage = Math.round(baseDamage * ease);
```

操作に慣れる前に倒されると、そこで遊ぶのをやめてしまいます。逆に 1 分たてば通常どおりなので、慣れた人にとっての難易度はほとんど変わりません。

## まとめ

- `shadowBlur` は起動時の焼き込みにだけ使い、毎フレームは `drawImage`
- 弾の削除は配列の詰め直しで、新しい配列を作らない
- 弾数の上限は画面の面積に比例させ、危険弾は例外にする
- 画面サイズの調整は係数 1 つにまとめ、**敵の数を面積の平方根に比例**させる
- 計算には HUD を除いた「遊べる範囲」を使う

数字の根拠を説明できるように調整しておくと、後から直すときに迷いません。ほかのミニゲームは [ADA Lab のゲーム](/games)にあります。
