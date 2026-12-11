---
title: "Chrome 内蔵 AI でサーバーなしの要約拡張を作る — Summarizer API と Prompt API"
date: "2026-12-11"
publishDate: "2026-12-11"
description: "ページ要約の Chrome 拡張「Sumio」を、運営者のサーバーも API キーも不要な構成に作り替えた話。Chrome 内蔵 AI（Summarizer API / Prompt API）の使い方、入力上限に合わせた分割要約、端末内 AI が使えない PC 向けの抽出型要約まで解説します。"
tags: ["Chrome 拡張", "Chrome Built-in AI", "Summarizer API", "Prompt API", "Gemini Nano", "Intl.Segmenter", "Sumio"]
author: "Adabana Saki"
category: "プログラミング"
series: "sumio-dev"
seriesOrder: 1
---

# Chrome 内蔵 AI でサーバーなしの要約拡張を作る — Summarizer API と Prompt API

読んでいるページを要約する Chrome 拡張 **Sumio** を作っています。今は「ページを要約する・内容について質問する・クイズで理解度を確かめる」の 3 つができる拡張で、処理はすべて手元の PC で完結します。

ただ、最初からそうだったわけではありません。この連載では Sumio を 3 回作り直す中で考えたことを書きます。初回は、一番大きな転換だった **「サーバーをやめて Chrome 内蔵 AI に乗り換えた」** 話です。

## 以前の構成と、やめた理由

Sumio 2.x までは、無料で使えるように Cloudflare Workers のプロキシを立て、そこから私の Gemini API キーで要約していました。

```text
拡張 → Cloudflare Worker（運営者の API キー）→ Gemini API
```

動きはしましたが、問題が積み上がっていきました。

- **誰でも叩けるプロキシになりがち**：Origin 制限やレート制限を後から足しても、結局「私の API キーで他人が LLM を使える穴」であることは変わらない
- **費用が利用者数に比例する**：無料で配るほど赤字になる
- **モデルの提供終了に追従し続ける必要がある**：既定にしていたモデルが提供終了になり、保存済み設定の移行まで書く羽目になった
- **プライバシー表記が嘘になる**：本文は Google に送られているのに「ローカル処理」と書いていた時期があり、これは訂正しました

v3.0 で、プロキシごと捨てました。代わりに既定の処理系を **Chrome 内蔵 AI** にしています。

## Chrome 内蔵 AI とは

Chrome 138 以降の対応ハードウェアでは、Gemini Nano がブラウザに組み込まれていて、JavaScript から呼べます。Sumio が使っているのは次の 2 つです。

| API | グローバル | 用途 |
|---|---|---|
| Summarizer API | `Summarizer` | 要約（要点・短文・ティーザー・見出し） |
| Prompt API | `LanguageModel` | 質問への回答、クイズ、判例モード、Anki カード |

ページの本文が PC の外に出ないので、サーバー代は 0、悪用される穴も 0 です。

## まず「使えるか」を確かめる

内蔵 AI は全員の環境で使えるわけではありません。モデルが未ダウンロードのこともあります。`availability()` は `'available' | 'downloadable' | 'downloading' | 'unavailable'` のいずれかを返すので、設定画面でそのまま見せています。

```javascript
export async function onDeviceStatus(lang = 'ja') {
  const result = { summarizer: 'unavailable', prompt: 'unavailable' };
  try {
    if ('Summarizer' in self) {
      result.summarizer = await Summarizer.availability({
        type: 'key-points', format: 'plain-text', length: 'short', outputLanguage: lang,
      });
    }
  } catch { /* unavailable のまま */ }
  try {
    if ('LanguageModel' in self) {
      result.prompt = await LanguageModel.availability({
        expectedInputs: [{ type: 'text', languages: [lang] }],
        expectedOutputs: [{ type: 'text', languages: [lang] }],
      });
    }
  } catch { /* unavailable のまま */ }
  return result;
}
```

ハマりどころは **言語** です。Summarizer は en / ja / es / de / fr を受け付けますが、Prompt API が対応するのは en / ja / es だけでした。ページの言語をそのまま渡すと `unavailable` になるので、対応外なら英語に寄せています。

## 要約：入力上限に合わせて分割する

内蔵モデルは入力できる量（クォータ）が小さく、長い記事はそのまま入りません。`measureInputUsage()` で実際の使用量を測り、収まらなければ段落単位で分割します。

```javascript
export async function splitForQuota(model, text, fallbackChars = 4000) {
  let budget = fallbackChars;
  const q = quotaOf(model);
  if (q) {
    const usage = await q.measure(text);
    if (usage <= q.quota * 0.9) return { chunks: [text], truncated: false };
    // 1 文字あたりの使用量から、1 チャンクに入る文字数を逆算
    const perChar = usage / Math.max(text.length, 1);
    budget = Math.max(500, Math.floor((q.quota * 0.85) / perChar));
  } else if (text.length <= budget) {
    return { chunks: [text], truncated: false };
  }
  // ...段落ごとに budget まで詰めていく
}
```

`quotaOf()` は API のプロパティ名の揺れ（`inputQuota` と `contextWindow`、`measureInputUsage` と `measureContextUsage`）を吸収する小さなヘルパーです。プレビュー段階の API は名前が変わるので、こうした薄い層を 1 枚挟んでおくと追従が楽でした。

分割した場合は、チャンクごとに要約してからそれらをつなぎ、最後にもう一度要約する map-reduce 方式です。最後の 1 回だけ `summarizeStreaming()` を使って、文字が流れるように表示しています。

## 質問とクイズ：Prompt API と JSON Schema

「このページについて質問」は Prompt API にページ本文と質問を渡すだけですが、回答のための余白を残す必要があります。プロンプトがクォータの 75% を超えている間は本文を削って測り直す、を最大 6 回繰り返しています。

クイズは形式が崩れると画面に出せないので、`responseConstraint` に JSON Schema を渡して出力形式を保証させています。

```javascript
const out = await session.prompt(prompt, { responseConstraint: QUIZ_SCHEMA, signal });
```

小さいモデルに「JSON で返して」とお願いするより、制約付き生成で縛ってしまう方が確実でした。

## 内蔵 AI が使えない PC のための「簡易要約」

内蔵 AI が使えない環境でも、何も出ないよりは何か出したい。そこで LLM を使わない **抽出型要約** を自前で書きました（`lib/local-summarizer.js`）。

1. `Intl.Segmenter` で文に分割する（「。」「！」と英語の文末の両方を扱える）
2. 同じく `Intl.Segmenter` の単語単位で分かち書きし、ストップワードを除く
3. キーワードの出現頻度・文の位置・数字や「結論」「重要」などの手がかり語で文に点数を付ける
4. 似た文を減点しながら上位を選び、元の順番に並べ直す

日本語は空白で単語が区切られないので、正規表現の `\w` では単語が取れません。ブラウザ標準の `Intl.Segmenter` で日本語の単語境界がそのまま取れるのが、この方式を選んだ一番の理由です。

使ってみると、技術記事ではコードやディレクトリ構成の行が「重要な文」に選ばれてしまう問題が出ました。罫線や記号の比率が高い行、`git ` や `npm ` で始まる行をコードとみなして除外しています。

内蔵 AI が失敗したときはこの簡易要約に自動で切り替え、「簡易要約で表示しています」と理由を添えて出します。また、簡易要約の結果は **キャッシュしません**。あとで内蔵 AI が使えるようになったとき、ちゃんとした要約を出したいからです。

## API キーを持っている人向けの逃げ道

内蔵 AI の品質では足りない人のために、自分の OpenAI / Gemini / Claude の API キーを設定画面で登録すれば、そのプロバイダーを直接呼べるようにしています。この場合は本文がそのプロバイダーに送られるので、README と設定画面の両方に明記しました。拡張の CSP の `connect-src` には、この 3 つのエンドポイントしか書いていません。

## まとめ

- 無料配布の拡張でサーバーを持つと、費用・悪用・モデル追従の負担がずっと残る
- Chrome 内蔵 AI なら本文は PC の外に出ず、サーバー代も 0
- 入力上限は小さいので、使用量を測って分割する仕組みが必須
- 使えない環境向けに、`Intl.Segmenter` ベースの抽出型要約を用意しておくと体験が途切れない

次回は、ポップアップをやめてサイドパネルに作り直した v3.1 の話です。
