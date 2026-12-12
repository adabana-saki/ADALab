---
title: "JavaScriptで画像をリサイズしてアップロード【EXIF・HEIC対応】"
date: "2026-12-16"
publishDate: "2026-12-16"
description: "JavaScript で画像をアップロード前にリサイズ・圧縮する方法。スマホ写真が横向きになる EXIF、iPhone の HEIC、巨大な写真、透過 PNG が黒くなる問題まで、実例と完成版コード付きで解説します。"
tags: ["JavaScript", "TypeScript", "Canvas", "画像処理", "フロントエンド", "スマホ対応"]
author: "Adabana Saki"
category: "Web開発"
---

# JavaScriptで画像をリサイズしてアップロード【EXIF・HEIC対応】

ユーザーが選んだ画像を**アップロード前にブラウザ側でリサイズ**しておくと、通信量もサーバーの処理も一気に減ります。やり方自体は「canvas に描いて `toBlob()`」の数行です。

ただ、実際のスマホ写真を相手にすると、その数行では足りません。写真パズル [PuzzMe](https://puzzme.adalabtech.com) の「自分の写真でパズルを作る」機能を作ったときは、次の問題をすべて片付ける必要がありました。

- 縦に撮った写真が**横向き**になる
- iPhone の **HEIC** が読み込めない
- 4800 万画素級の写真でスマホのタブが**落ちる**
- 透過 PNG の透明部分が**真っ黒**になる
- 壊れたファイルで変なエラーが出る

この記事では、これらをまとめて処理する関数を作ります。最後に完成版のコードを載せるので、そのままコピーして使えます。

## 基本：canvas に描いて縮める

まず最小の形です。

```typescript
async function resizeImage(file: File, maxSide = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('変換に失敗'))), 'image/jpeg', 0.85)
  );
}
```

`Math.min(1, ...)` で**拡大はしない**ようにしているのがポイントです。小さい画像を引き伸ばしても容量が増えるだけです。

12MP（4032×3024）のスマホ写真を長辺 1600px・品質 0.85 で書き出すと、数 MB の元画像が数百 KB 程度になります。正確なサイズは写真の内容で変わるので、自分のサービスの画像で一度測ってみてください。

ここからは、この最小版が壊れるケースを 1 つずつ潰していきます。

## 問題1：縦の写真が横向きになる（EXIF Orientation）

スマホのカメラは、縦持ちで撮っても画素データ自体は横向きのまま保存し、**「表示するときは 90 度回してね」という情報を EXIF に書く**ことがよくあります。

`<img>` で表示するときは、CSS の `image-orientation` の初期値が `from-image` なので、今のブラウザは自動で正しい向きにしてくれます。問題は canvas に描くときで、使う API やブラウザの世代によって EXIF が反映されないことがありました。

確実なのは、`createImageBitmap()` に **`imageOrientation: 'from-image'`** を明示することです。

```typescript
const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
// bitmap.width / height は「回転後」のサイズ
```

MDN によると `from-image` は既定値でもありますが、意図をコードに残す意味で明示しています。古いブラウザで `createImageBitmap` が使えない・失敗する場合に備えて、`<img>` + `decode()` で読み直すフォールバックも用意しておくと安心です（完成版に入れています）。

:::note tip 副次的なメリット
canvas から書き出した JPEG には元の EXIF が引き継がれません。つまり**撮影場所の GPS 情報も消えます**。ユーザーの写真を公開する機能では、これがそのままプライバシー対策になります。
:::

## 問題2：iPhone の HEIC が読めない

iPhone の写真は既定で HEIC 形式です。Can I use によると、HEIC を表示できるのは **Safari 17 以降だけ**で、Chrome・Edge・Firefox は対応していません。

iPhone の Safari で `<input type="file" accept="image/*">` から写真を選ぶと、多くの場合は JPEG に変換されて渡されます。ただ、PC に転送した `.heic` を Chrome から選ぶケースなどでは、そのまま HEIC が来ます。

PuzzMe では HEIC の変換ライブラリは入れていません。WebAssembly のデコーダーは数百 KB〜MB 単位になり、一部の人のために全員の読み込みを重くしたくなかったからです。代わりに、**選んだ時点で理由と対処法を出す**ようにしました。

```typescript
function unsupportedReason(file: File): string | null {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  if (/\.(heic|heif)$/.test(name) || /image\/hei[cf]/.test(type)) {
    return 'HEIC 形式はこのブラウザで読み込めません。写真アプリで JPEG として書き出すか、スクリーンショットを選んでください。';
  }
  return null;
}
```

`file.type` が空文字になる環境もあるので、**拡張子と MIME の両方**を見ています。「読み込めませんでした」だけでは、ユーザーは何をすればいいかわかりません。

## 問題3：巨大な写真でタブが落ちる

最近のスマホには 4800 万画素級のカメラがあります。これを**そのままのサイズで canvas に描くと、1 枚で 200MB 近いメモリ**（4 バイト × 画素数）を使います。iOS Safari ではキャンバスの面積にも上限があり、超えると真っ白な画像が出たり、タブごと再読み込みされたりします。

対策は 2 つです。

1. **長辺だけでなく総画素数にも上限を掛ける**（パノラマ写真は長辺が同じでも面積が違う）
2. **使い終わった canvas と ImageBitmap をすぐ解放する**

```typescript
const scale = Math.min(
  1,
  maxSide / Math.max(w, h),
  Math.sqrt(maxPixels / (w * h)) // 面積の上限から逆算
);

// 書き出しが終わったら
canvas.width = 0;
canvas.height = 0;  // 大きなバッファを早めに手放す
bitmap.close();
```

PuzzMe では、選んだ直後に **約 400 万画素**まで縮めてから切り抜き画面に渡し、切り抜いた結果は**長辺 1200px** にして保存しています。元画像のまま切り抜き画面に渡すと、拡大・移動のたびに数千万画素を描き直すことになり、スマホでは操作が重くなるからです。

## 問題4：透過 PNG が黒くなる

JPEG には透明がありません。透過 PNG を canvas に描いて JPEG で書き出すと、**透明な部分が黒**になります。描く前に白で塗りつぶしておけば解決です。

```typescript
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, width, height);
ctx.drawImage(bitmap, 0, 0, width, height);
```

透過を残したいなら `image/png` や `image/webp` で書き出す手もありますが、写真用途なら JPEG と白背景がいちばん無難です。

## 完成版のコード

ここまでをまとめた関数です。PuzzMe で使っているものから、切り抜き機能を外して整理しました。

```typescript
export const UNREADABLE = '画像を読み込めませんでした。ファイルが壊れているか、対応していない形式の可能性があります。';

interface Drawable {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

async function decode(file: Blob): Promise<Drawable> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
    } catch {
      // 下の方法で読み直す
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => {} };
  } catch {
    throw new Error(UNREADABLE);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function normalizeImage(
  file: Blob,
  { maxSide = 1600, maxPixels = 4_000_000, quality = 0.85 } = {}
): Promise<{ blob: Blob; width: number; height: number }> {
  const img = await decode(file);
  try {
    if (!img.width || !img.height) throw new Error(UNREADABLE);
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height), Math.sqrt(maxPixels / (img.width * img.height)));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('画像を処理できませんでした');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img.source, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('画像を処理できませんでした'))), 'image/jpeg', quality)
    );
    canvas.width = 0;
    canvas.height = 0;
    return { blob, width, height };
  } finally {
    img.close();
  }
}
```

使う側はこうなります。

```typescript
input.addEventListener('change', async () => {
  const file = input.files?.[0];
  if (!file) return;
  const reason = unsupportedReason(file);
  if (reason) return showError(reason);
  if (file.size > 20 * 1024 * 1024) return showError('20MB 以下の画像を選んでください');
  try {
    const { blob } = await normalizeImage(file);
    const form = new FormData();
    form.append('image', blob, 'photo.jpg');
    await fetch('/api/upload', { method: 'POST', body: form });
  } catch (e) {
    showError(e instanceof Error ? e.message : UNREADABLE);
  }
});
```

`showError` は自分の UI に合わせて用意してください。

## テストするときのコツ

この手の処理は、**手元の写真だけで試すと見落とします**。PuzzMe では次のテスト画像を Python（Pillow）で生成し、Playwright で 1 枚ずつアップロードするテストを書きました。

- EXIF の Orientation を 6 にした JPEG（画素は寝かせて保存）
- 透過 PNG
- 6000×4500 で 10MB を超える JPEG と、5000×1000 のパノラマ
- 先頭だけ JPEG の、中身が壊れた `.jpg`
- 先頭だけそれらしくしたダミーの `.heic`

画像は「左上が赤、右上が緑、左下が青、右下が黄」になるように描いておき、出力の四隅の色を読んで向きを判定しています。Orientation 6 は縦横が入れ替わるので、**出力の width と height が入れ替わっているか**も一緒にチェックすると確実です。

## まとめ

- リサイズは `createImageBitmap` + canvas + `toBlob` が基本
- `imageOrientation: 'from-image'` で向きを確定させる
- HEIC は対応ブラウザが限られるので、対処法を案内する
- 長辺だけでなく**総画素数**にも上限を掛け、canvas はすぐ解放する
- JPEG にするなら白で塗ってから描く

実際の動きは [PuzzMe](https://puzzme.adalabtech.com) で自分の写真を選ぶと確かめられます。サイト全体の画像最適化については [Core Web Vitals の記事](/blog/core-web-vitals-nextjs-optimization)も参考にしてください。
