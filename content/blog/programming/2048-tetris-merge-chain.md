---
title: "2048テトリスの作り方｜数字ブロックの合体と連鎖をTypeScriptで実装する"
date: "2026-12-20"
publishDate: "2026-12-20"
description: "2048とテトリスを合わせた落ちものパズル「2048テトリス」の作り方。落ちた数字が上下左右の同じ数字とまとめて合体するルール、合体で空いた所に落ちてくるブロックの連鎖、重力の処理を、テストしやすい純関数で書いた実装コード付きで解説します。"
tags: ["2048", "テトリス", "ゲーム開発", "TypeScript", "React", "アルゴリズム"]
author: "Adabana Saki"
category: "プログラミング"
---

# 2048テトリスの作り方｜数字ブロックの合体と連鎖をTypeScriptで実装する

「2048」と「テトリス」を合わせた落ちものパズルを作りました。上から落ちてくる数字ブロックを左右に動かし、同じ数字の隣に落として合体させるゲームです。

:::note info 遊んでみる
[2048テトリスをプレイする](/games/2048-tetris)（登録なし・無料、スマホでも遊べます）
:::

この記事では、ゲームの心臓部である **合体と連鎖** をどう書いたかを説明します。画面やタイマーとは切り離し、盤面を受け取って新しい盤面を返す純関数にしたので、ルールをテストで確かめながら作れました。

## ルールを先に決める

作る前に決めたルールはこれだけです。

| ルール | 内容 |
|---|---|
| 盤面 | 5列 × 7行。ブロックは下に積もる |
| 合体 | 落ちたブロックの **上下左右** に同じ数字があれば、全部まとめて落ちた場所に集まる |
| 合体後の数字 | 隣が1つなら ×2、2つなら ×4、3つなら ×8 |
| 連鎖 | 合体で空いた所には上のブロックが落ち、落ちた先でまた合体できれば続けて合体 |
| 終わり | 落とす列が上まで埋まって置けなくなったら終わり |

2048 は「2つが1つになる」ゲームですが、落ちものにすると3方向から同時に同じ数字が並ぶことがあります。そこで、隣の数だけまとめて倍にする（×2、×4、×8）ことにしました。一度に大きな数字が作れるので、狙って並べる楽しさが出ます。

## 盤面の持ち方

盤面は `number[][]` の2次元配列で、`0` を空きとします。`row 0` が一番上です。

```typescript
export const COLS = 5;
export const ROWS = 7;

export type Grid = number[][]; // 0 は空き

export function emptyGrid(): Grid {
  return Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0));
}
```

ブロックが落ちる先は「その列の一番下の空き」です。列が埋まっていたら `-1` を返し、これがゲームオーバーの判定になります。

```typescript
export function landingRow(g: Grid, col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (g[r][col] === 0) return r;
  }
  return -1;
}
```

## 重力：列を下に詰める

合体でブロックが消えると、その上のブロックは宙に浮きます。各列を下から見て、空きを詰めていきます。あとで「動いたブロックが合体するか」を調べたいので、動いたブロックの新しい位置を返しておきます。

```typescript
export function applyGravity(g: Grid): Cell[] {
  const moved: Cell[] = [];
  for (let c = 0; c < COLS; c++) {
    let write = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r--) {
      const v = g[r][c];
      if (v === 0) continue;
      if (write !== r) {
        g[write][c] = v;
        g[r][c] = 0;
        moved.push({ row: write, col: c });
      }
      write--;
    }
  }
  return moved;
}
```

## 合体と連鎖

ここが一番悩んだところです。最初は「落ちたブロックの周りだけ見る」書き方をしていましたが、それだと次のような連鎖を取りこぼします。

```text
（左の 2 の隣に 2 を落とす）

 .  8  .        .  .  .         .  .  .
 8  2  .   →   8  8  4    →    .  16 4
               ↑ 2+2=4 で空いた所に 8 が落ちる   ↑ 横の 8 と合体
```

合体したブロックではなく、**重力で落ちてきた別のブロック** が次の合体を起こしています。そこで「合体するかもしれないブロック」を `focus` という候補の列として持ち、合体のたびに

- 合体してできたブロック
- 重力で動いたブロック全部

を候補に足し直すようにしました。候補がどれも合体しなくなったら終わりです。

```typescript
export function resolve(grid: Grid, start: Cell[]): PlaceResult {
  const g = cloneGrid(grid);
  const events: MergeEvent[] = [];
  let gained = 0;
  let chain = 0;
  let focus: Cell[] = start.slice();

  for (let guard = 0; guard < 200 && focus.length > 0; guard++) {
    // 下にあるブロックから調べる
    focus.sort((a, b) => b.row - a.row || a.col - b.col);
    const target = focus.find((cell) => sameNeighbors(g, cell).length > 0);
    if (!target) break;

    // 隣の同じ数字をまとめて吸い込み、隣の数だけ倍にする
    const neighbors = sameNeighbors(g, target);
    const value = g[target.row][target.col] * 2 ** neighbors.length;
    for (const n of neighbors) g[n.row][n.col] = 0;
    g[target.row][target.col] = value;
    chain++;
    gained += value;
    events.push({ at: { ...target }, value, count: neighbors.length + 1, chain });

    // 重力で列が詰まっても順番は変わらないので、下にあるブロックの数から合体後の位置が分かる
    let below = 0;
    for (let r = target.row + 1; r < ROWS; r++) if (g[r][target.col] !== 0) below++;
    const moved = applyGravity(g);
    const merged: Cell = { row: ROWS - 1 - below, col: target.col };

    // 次の候補：合体したブロック・重力で動いたブロック・残りの候補（重複と空きは除く）
    focus = uniqueNonEmpty(g, [merged, ...moved, ...focus]);
  }

  return { grid: g, events, gained };
}
```

いくつか工夫した点があります。

- **合体したブロック自身も落ちる。** 下のブロックを吸い込むと、合体したブロックの下が空きます。重力をかけたあとの位置は、「その列で自分より下にあったブロックの数」から計算できます（重力は列の中の順番を変えないため）
- **下から順に調べる。** 上から調べると、まだ落ちていないブロック同士が先に合体してしまい、見た目と結果が合わなくなります
- **無限ループの保険。** 合体のたびにブロックは必ず減るので終わるはずですが、`guard` で回数の上限を付けています

## テストで「連鎖」を確かめる

盤面を下の行から書けるヘルパーを作り、連鎖のパターンをテストにしました。

```typescript
it('合体で空いた所に上のブロックが落ちて、横と合体する', () => {
  const g = gridFromBottom([
    [8, 2, '.', '.', '.'],
    ['.', 8, '.', '.', '.'],
  ]);
  const r = place(g, 2, 2)!; // 左の 2 と合体して 4 → 空いた所に 8 が落ち、左の 8 と合体して 16
  expect(r.events.map((e) => e.value)).toEqual([4, 16]);
  expect(bottomRows(r.grid, 2)).toEqual([
    [0, 16, 4, 0, 0],
    [0, 0, 0, 0, 0],
  ]);
});
```

実はこのテスト、最初は期待する盤面を `[16, 0, 0, 0, 0]` と書いていて落ちました。手で追い直すと、16 ができるのは **落ちてきた 8 の位置（2列目）** で、左端ではありません。ロジックではなく自分の想定が間違っていた例で、盤面を図に描いてから期待値を書くようにしました。

## 次に落ちてくる数字

最初から大きな数字が落ちてくると合体の狙いようがないので、盤面の最大値に合わせて出る数字の上限を上げています。小さい数字ほど出やすくしました。

```typescript
export function nextValue(boardMax: number, random: () => number = Math.random): number {
  // 盤面の最大値の 1/4 くらいまで（8〜64）
  const capExp = Math.min(6, Math.max(3, Math.floor(Math.log2(Math.max(2, boardMax))) - 2));
  const values: number[] = [];
  const weights: number[] = [];
  for (let e = 1; e <= capExp; e++) {
    values.push(2 ** e);
    weights.push(2 ** (capExp - e)); // 2 が一番出やすい
  }
  // 重みつきで1つ選ぶ
  const total = weights.reduce((a, b) => a + b, 0);
  let x = random() * total;
  for (let i = 0; i < values.length; i++) {
    x -= weights[i];
    if (x < 0) return values[i];
  }
  return values[0];
}
```

`random` を引数で差し替えられるようにしておくと、テストで「必ず最小」「必ず最大」を出せます。

## 画面側：落下と操作

React のコンポーネントは、落下のタイマーと表示と操作だけを持ちます。

- `requestAnimationFrame` で毎フレーム、落下中のブロックの高さ `y` を進める
- `y` が落ちる先の行に届いたら、盤面のロジックの `place()` を呼んで確定
- ← → で列を動かす。ただし、今の高さで移動先の列にブロックがあれば動けない
- スペースで即座に落とす。スマホでは列をタップするとその列に落ちる

真下の列が埋まっていてもすぐにゲームオーバーにせず、上で1.5秒だけ待って別の列へ逃がせるようにしました。テトリスと違って回転がないぶん、「どの列に置くか」を考える時間を残したかったからです。

## まとめ

- 合体と連鎖は、盤面を受け取って新しい盤面を返す **純関数** にするとテストしやすい
- 連鎖は「合体したブロック」だけでなく「重力で動いたブロック」も候補に入れ直すと取りこぼさない
- 期待値は盤面を図に描いてから書く

テトリスのほうの仕組みは、[テトリスの7-bagとは？ピース順の決まり方](/blog/tetris-7bag-algorithm-and-random-sync) や [SRS（回転と壁蹴り）の実装](/blog/tetris-srs-rotation-wall-kick) に書いています。

[2048テトリスで遊ぶ →](/games/2048-tetris)
