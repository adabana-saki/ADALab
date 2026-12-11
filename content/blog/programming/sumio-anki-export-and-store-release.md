---
title: "Anki カード書き出しとストア申請の罠 — 要約拡張を学習ツールにする"
date: "2026-12-11"
publishDate: "2026-12-11"
description: "要約拡張「Sumio」に Anki カード書き出しと判例・法律モードを追加した実装と、Chrome ウェブストア申請準備で踏んだ罠（Windows で作った ZIP のパス区切り、簡易要約がコードを要点に選ぶ問題）を解説します。"
tags: ["Chrome 拡張", "Anki", "Prompt API", "Chrome Web Store", "Windows", "Sumio"]
author: "Adabana Saki"
category: "プログラミング"
series: "sumio-dev"
seriesOrder: 3
---

# Anki カード書き出しとストア申請の罠 — 要約拡張を学習ツールにする

Sumio 開発記の最終回です。要約して終わりではなく、**読んだ内容を覚えるところまで** つなげたくて、Anki カードの書き出しと判例・法律モードを追加しました。あわせて、Chrome ウェブストアへの申請準備で踏んだ罠も書いておきます。

## Anki カードの書き出し

Anki は「ファイル → 読み込む」でタブ区切りのテキストを取り込めます。Anki 2.1.55 以降は、ファイル先頭の `#` で始まる行で区切り文字や列の意味を指定できます。古いバージョンではコメントとして読み飛ばされるので、付けておいて損はありません。

```javascript
export function toAnkiTsv(cards, { title = '', url = '', tag = 'sumio' } = {}) {
  // セル内のタブ・改行は列や行を壊すので空白に
  const cell = (s) => String(s).replace(/[\t\r\n]+/g, ' ').trim();
  const source = url ? ` (${cell(title || url)})` : '';
  const lines = ['#separator:tab', '#html:false', '#tags column:3'];
  for (const c of cards) lines.push([cell(c.front), cell(c.back) + source, tag].join('\t'));
  return lines.join('\n') + '\n';
}
```

`#html:false` を付けているのは、ページ由来の文字列に `<` などが含まれていても HTML として解釈させないためです。裏面には出典（ページのタイトル）を付けて、あとで元記事に戻れるようにしています。

### カードの中身をどう作るか

カードの表と裏は、使える処理系によって作り方を変えています。

- **内蔵 AI か API キーがある場合**：Prompt API に「問い」と「答え」のペアを作らせる。出力は JSON Schema（`responseConstraint`）で形式を縛る
- **どちらもない場合**：簡易要約で選んだ重要文から、キーワードを空欄にした穴埋めカードを作る

```javascript
export function clozeCards(sentences, keywords) {
  const cards = [];
  for (const s of sentences) {
    // その文に含まれる一番長いキーワードを空欄にする
    const kw = keywords.filter((k) => k.length >= 2 && s.includes(k)).sort((a, b) => b.length - a.length)[0];
    if (kw) cards.push({ front: s.replace(kw, '［　　　］'), back: kw });
  }
  return cards;
}
```

LLM がない環境でも何かしらのカードが出るので、「使えません」で終わる場面を減らせます。一方で、API キーの設定ミスのようなエラーは握りつぶさずに表示します。黙って穴埋めカードに切り替わると、ユーザーは設定が間違っていることに気づけないからです。

## 判例・法律モード

法律の勉強では、判例を「事案・争点・判旨・理由・覚えるべき点」に分けて整理するのが定番です。要約の種類に `case` を追加し、この形で出力させるプロンプトを用意しました。

普通の要約は Summarizer API で済みますが、決まった見出しで出させたいので、このモードだけは Prompt API を使います。内蔵 AI が使えない場合は、通常の要点表示に切り替えます。

## 「社外秘でも安心」と言える理由

学習用途で読むページには、社内資料や有料の教材も含まれます。既定の処理系は端末内 AI と簡易要約なので、本文は PC の外に出ません。API キーを登録した場合だけ、そのプロバイダーに本文が送られます。

ここは製品紹介で一番強く言いたい点ですが、だからこそ表現を正確にしました。以前「100% ローカル処理」と書いていた時期があり、実際にはサーバーに送っていたので訂正しています。今は「既定では外に出ない」「API キーを使うときは送られる」を両方書いています。

## ストア申請の罠 1：Windows で作った ZIP が拒否される

ストアに上げる ZIP は `npm run package` で作っています。最初は Windows で PowerShell の `Compress-Archive` を使っていたのですが、これで作った ZIP は **エントリのパス区切りがバックスラッシュ** になります。`src\engines.js` のような名前で格納され、ストアに拒否されます。

Windows 10 以降には bsdtar（`tar.exe`）が同梱されていて、これならスラッシュで書いてくれます。

```javascript
// bsdtar (Windows 10+ と macOS に同梱) はスラッシュ区切りで書く。
// PowerShell の Compress-Archive はバックスラッシュになり、ストアに拒否される。
if (process.platform === 'linux') {
  execFileSync('zip', ['-qr', out, ...FILES], { stdio: 'inherit' });
} else {
  const tar = process.platform === 'win32'
    ? `${process.env.SystemRoot || 'C:\\Windows'}\\System32\\tar.exe`
    : 'tar';
  execFileSync(tar, ['-a', '-cf', out, ...FILES], { stdio: 'inherit' });
}
```

`tar.exe` をフルパスで指定しているのは、Git Bash などに入っている GNU tar を拾わないためです。GNU tar には `-a` で ZIP を作る機能がありません。

ZIP に入れるファイルも明示的に列挙しています。テストやストア用画像、`dist` 自体が紛れ込まないようにするためです。

## ストア申請の罠 2：スクリーンショットで要約がコードだらけ

ストア掲載用のスクリーンショットを撮るために技術記事を要約したら、簡易要約が「要点」としてコマンドやディレクトリ構成の行を選んでいました。記号の多い行は文としては短く、キーワードも多いので点数が高くなってしまうのです。

罫線や括弧などの記号の比率が一定以上の行、`git ` や `npm ` などで始まる行をコードとみなし、要点の候補から外しました。宣伝用の画像で一番目立つのが要約結果なので、ここは申請前に気づけてよかった点です。

## 申請準備で書いたもの

- **プライバシーポリシー**：何を保存するか（設定・履歴・キャッシュは端末内）、何を送るか（API キー利用時のみ、そのプロバイダーへ）を明記
- **権限の利用目的**：`activeTab`、`scripting`、`sidePanel`、`storage`、`contextMenus`、任意のホスト権限について、それぞれ何に使うか
- **掲載文と画像**：日本語と英語の両方

前回書いた権限の削減は、ここで効いてきます。全サイト権限を常時要求していたら、その理由を説明する必要がありました。

## まとめ

- Anki への書き出しは、ヘッダー付きのタブ区切りテキストで十分
- LLM がなくても穴埋めカードで代替できる。ただし設定ミスのエラーは隠さない
- Windows でストア用 ZIP を作るなら `Compress-Archive` ではなく `tar.exe`
- プライバシーの表現は、強く言いたい部分ほど正確に

Sumio は現在、Chrome ウェブストアへの申請を準備中です。公開されたら[製品ページ](/products/sumio)でお知らせします。
