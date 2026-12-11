---
title: "ポップアップをやめてサイドパネルへ — Chrome 拡張を作り直して減らした権限と機能"
date: "2026-12-11"
publishDate: "2026-12-11"
description: "要約拡張「Sumio」v3.1 でポップアップから Side Panel API に作り直した設計判断を解説。activeTab と任意権限による最小権限化、ユーザー操作の中で sidePanel.open を呼ぶ制約、CSS Custom Highlight API でページを書き換えずに印を付ける方法を紹介します。"
tags: ["Chrome 拡張", "Manifest V3", "Side Panel API", "activeTab", "CSS Custom Highlight API", "セキュリティ", "Sumio"]
author: "Adabana Saki"
category: "プログラミング"
series: "sumio-dev"
seriesOrder: 2
---

# ポップアップをやめてサイドパネルへ — Chrome 拡張を作り直して減らした権限と機能

Sumio 開発記の 2 回目です。前回はサーバーをやめて Chrome 内蔵 AI に乗り換えた話でした。今回は v3.1 で **UI をポップアップからサイドパネルに作り直した** 話です。

作り直しのきっかけは、人に触ってもらったときのレビューでした。クイズのタブが表示されない、読み込み表示が壊れている、右クリックメニューが動かない、設定で選んだ AI が反映されない。1 つずつ直すより、画面と処理を作り直した方が早いと判断しました。

## なぜサイドパネルか

ポップアップは、ページをクリックした瞬間に閉じます。要約を読みながら本文を確認する、という一番やりたい使い方ができません。

Side Panel API なら、ページの横に開いたまま、タブやページを移動しても閉じません。manifest には `side_panel` と `sidePanel` 権限を書くだけです。

```json
{
  "side_panel": { "default_path": "sidepanel.html" },
  "permissions": ["activeTab", "scripting", "sidePanel", "storage", "contextMenus"]
}
```

ツールバーのアイコンで開くようにするには、インストール時に 1 行設定します。

```javascript
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
```

## 右クリックとショートカットから開く

アイコン以外に、右クリックメニュー（ページ全体／選択範囲）と `Alt+Shift+S` から開けるようにしました。ここで 1 つ制約があります。**`chrome.sidePanel.open()` はユーザー操作の中で同期的に呼ばないと失敗します。** `await` を挟んだだけでジェスチャー扱いが切れます。

そこで background では、まずパネルを開き、やりたいことは `chrome.storage.session` に置いておくだけにしました。

```javascript
function openAndRun(tab, mode, selectionText) {
  if (!tab?.id) return;
  // ジェスチャーの中で同期的に呼ぶ
  chrome.sidePanel.open({ tabId: tab.id }).catch(() => {});
  // サイドパネルはウィンドウごとにあるので、ウィンドウ ID をキーにする
  chrome.storage.session.set({
    [`pendingAction:${tab.windowId}`]: { mode, tabId: tab.id, selectionText, at: Date.now() },
  });
}
```

サイドパネル側は起動時と `storage.session.onChanged` でこのキーを読み、取り出したらすぐ消します。キーをウィンドウ単位にしたのは、複数ウィンドウで同じ操作が二重に走るのを防ぐためです。

選択範囲の要約では、ページから選択テキストを取り直さず、右クリックメニューが渡してくれる `info.selectionText` をそのまま使っています。これなら iframe の中や PDF ビューアでの選択にも対応できます。

## 権限を減らす

v3.1 で一番時間をかけたのは、機能追加ではなく **権限を減らすこと** でした。

| 以前 | v3.1 |
|---|---|
| 全サイトへのアクセス権 | `activeTab`（操作したタブだけ）＋必要なときだけ任意権限 |
| 常駐コンテンツスクリプト | 必要な瞬間に `scripting.executeScript` で注入 |
| `innerHTML` で描画 | `textContent` だけで DOM を組み立て |
| Google Fonts を読み込み | 読み込まない |
| CSP 未指定 | `script-src 'self'` などを明示、`connect-src` は 3 つの AI API のみ |
| シークレットモードでも動く | `incognito: not_allowed` |

`activeTab` は、アイコンやショートカットで起動したタブにだけ一時的に権限をくれる仕組みです。ただし、サイドパネルを開いたまま別のタブに移ると、そのタブには権限がありません。この場合は「読み取れません」で終わらせず、アイコンか `Alt+Shift+S` で開き直す案内と、「すべてのサイトで許可」ボタンを出しています。ボタンを押したときだけ `chrome.permissions.request()` で `optional_host_permissions` を求めます。

要約対象のページには、拡張への指示のような文章が含まれているかもしれません。プロンプトでは本文を区切りタグで囲み、本文中の指示には従わないよう書いています。本文側に同じ閉じタグが含まれていても区切りが崩れないよう、タグの中身も無害化しています。

## 機能を削る

作り直しでは機能も削りました。

- **比較モード**：2 ページを並べて比べる機能。使われている形跡がなかった
- **感情分析**：要約拡張に必要か説明できなかった
- **マインドマップ**：描画のために mermaid（約 3.3MB）を同梱していた

拡張は 1 つの目的に絞った方がストア審査でも説明しやすく、何より自分が保守できます。代わりに入れたのは「このページについて質問」、同じページの結果キャッシュ、モデルのダウンロード進捗、生成中の逐次表示、中止ボタンでした。

## ページを書き換えずに印を付ける

要約の要点がページのどこに書いてあるかを示す「ページ内に表示」機能があります。以前は `<mark>` を差し込んでいましたが、ページの DOM を書き換えるとサイトの JavaScript が壊れることがあります。

v3.1 では **CSS Custom Highlight API** に変えました。DOM はそのままで、`Range` を登録して CSS で色を付けるだけです。

```javascript
// 要点の文に対応する Range を集めて登録
CSS.highlights.set('sumio', new Highlight(...ranges));
```

```css
::highlight(sumio) {
  background-color: rgba(255, 214, 0, 0.45);
  color: inherit;
}
```

CSS は `scripting.insertCSS` で注入します。太字やリンクをまたぐ文でも、テキストノードをたどって複数の Range を作れば印を付けられます。

## キャッシュと中止

同じページ・同じ設定の要約結果は `chrome.storage.local` に最大 50 件、7 日間キャッシュしています。もう一度開いたときは一瞬で表示されます。

要約・質問・クイズは並行して走る可能性があるので、処理ごとに `AbortController` を作り、新しい処理が始まったら古い処理は画面に触れないようにしました。中止ボタンもこの `signal` をそのまま内蔵 AI の API に渡しているだけです。

## まとめ

- 「読みながら確認する」用途なら、ポップアップよりサイドパネル
- `sidePanel.open()` はユーザー操作の中で同期的に。やりたいことは `storage.session` で渡す
- 全サイト権限をやめ、`activeTab` と任意権限で必要なときだけ
- ページの DOM は書き換えず、CSS Custom Highlight API で印を付ける

次回は、Anki カード書き出しと判例モード、そして Chrome ウェブストアへの申請準備で踏んだ罠についてです。
