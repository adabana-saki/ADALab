---
title: "IME変換中のEnterで送信される問題の直し方【JavaScript・React】"
date: "2026-12-22"
publishDate: "2026-12-22"
description: "日本語入力の変換確定の Enter でフォームが送信される問題を、isComposing と keyCode 229 で防ぐ方法。Safari のイベント順の違い、React での書き方、IME の自動テストまで解説します。"
tags: ["JavaScript", "React", "TypeScript", "日本語入力", "IME", "フロントエンド"]
author: "Adabana Saki"
category: "Web開発"
---

# IME変換中のEnterで送信される問題の直し方【JavaScript・React】

チャット欄で「よろしく」と打って、変換を確定するために Enter を押したら、**確定と同時にメッセージが送信された**。日本語ユーザーなら一度は見たことがあるバグです。

原因は、**IME（日本語入力）の変換確定の Enter と、送信の Enter を区別していない**ことです。この記事では、JavaScript と React での正しい直し方を解説します。後半では、ADA Lab の[タイピングゲーム](/games/typing)で IME を有効にしたまま遊ばれたときに起きた問題と、その対策も紹介します。

## 結論：isComposing と keyCode 229 を見る

先に答えです。`keydown` で Enter を処理するときは、次の 1 行を入れます。

```javascript
input.addEventListener('keydown', (e) => {
  if (e.isComposing || e.keyCode === 229) return; // IME の操作は無視
  if (e.key === 'Enter') {
    e.preventDefault();
    send();
  }
});
```

- `isComposing`：IME で変換中なら `true`
- `keyCode === 229`：IME が処理したキー入力に付く特別な値

`keyCode` は非推奨のプロパティですが、それでも併用するのが MDN でも紹介されている書き方です。理由は次の章で説明します。

## なぜ isComposing だけでは足りないのか

MDN の `keydown` イベントのページには、次の注意書きがあります。

- 変換を始める最初の文字では、`compositionstart` が `keydown` より**後**に来ることがある
- 変換を確定する最後のキーでは、`compositionend` が `keydown` より**前**に来ることがある
- このとき `isComposing` は `false` になるが、`keyCode` は `229` のまま

この「確定の Enter で `compositionend` が先に来る」動きをするのが、主に **Safari** です。Chrome で `isComposing` だけ見てテストすると問題なく動くので、Mac の Safari ユーザーからの報告で初めて気づく、というパターンになりがちです。

```text
【Chrome】  keydown(Enter, isComposing=true) → compositionend
【Safari】  compositionend → keydown(Enter, isComposing=false, keyCode=229)
                                              ↑ isComposing だけだと送信されてしまう
```

## React での書き方

React の合成イベント（`React.KeyboardEvent`）の型には `isComposing` がありません。`nativeEvent` から読みます。

```tsx
function ChatInput({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState('');

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (text.trim()) onSend(text);
      setText('');
    }
  };

  return <textarea value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} />;
}
```

Shift+Enter で改行、Enter で送信、という定番の挙動です。`keyCode` は非推奨なので、エディタによっては取り消し線が出ますが、ここは意図して使っています。コメントを残しておくと、後から誰かが「非推奨だから」と消してしまう事故を防げます。

:::note tip form の submit でも同じ
`<form onSubmit>` で送信している場合も、input 内の Enter は暗黙の送信を起こします。IME の確定で送信されるかはブラウザによって挙動が異なるため、日本語を入力する欄では `keydown` 側で Enter を制御するほうが確実です。
:::

## タイピングゲームで起きたこと

ここからは、もう少し踏み込んだ例です。ADA Lab のタイピングゲームは、`<input>` に打たれたローマ字を 1 文字ずつ判定しています。ここで **IME がオンのまま遊ばれる**と、いくつも問題が起きました。

1. 「k」を打った瞬間に変換候補の「ｋ」が入り、**判定でミス扱い**になる
2. ミスしたら即終了のモードで、**1 文字目で即ゲームオーバー**
3. 確定すると「か」が入り、ローマ字のお題と一致しない

IME をオフにしてもらうよう案内するのが簡単ですが、それでは不親切です。そこで、入力を次のように扱うようにしました。

| 入力 | 扱い |
|------|------|
| 変換中（composition 中） | 判定しない（表示だけ更新） |
| 確定した全角英数（ｋａ） | 半角（ka）にして受け付ける |
| 日本語のお題で確定したかな（か） | ローマ字（ka）に変換して受け付ける |
| それ以外の全角 | 「半角英数で入力してください」と案内 |

### 変換中は判定しない

`onChange` は変換中も発火します。`compositionstart` 〜 `compositionend` の間はフラグを立てておき、判定をスキップします。

```tsx
const composingRef = useRef(false);

const onCompositionStart = () => { composingRef.current = true; };

const onCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
  composingRef.current = false;
  commit(value + (e.data ?? '')); // それまでの入力 + 確定した文字列を判定に回す
};

const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const native = e.nativeEvent as InputEvent;
  if (composingRef.current || native.isComposing) return; // 変換中は判定しない
  commit(e.target.value);
};
```

ここでも Safari の順番の違いが効いてきます。Safari などでは `compositionend` の**直後に `onChange` がもう一度来る**ことがあり、そのままだと同じ文字を 2 回判定してしまいます。ADA Lab では「`compositionend` の直後の change を 1 回だけ無視する」フラグ（次のタスクで自動的に解除）を足して対処しています。

### 全角英数を半角にする

全角英数（U+FF01〜U+FF5E）は、半角（U+0021〜U+007E）との差がちょうど `0xFEE0` です。全角スペース（U+3000）だけは別に扱います。

```typescript
export function toHalfWidth(s: string): string {
  return s
    .replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/　/g, ' ');
}

toHalfWidth('ｔｙｐｉｎｇ！'); // 'typing!'
```

`String.prototype.normalize('NFKC')` でも全角英数は半角になりますが、半角カナが全角カナになるなど他の文字も変わります。変えたい範囲がはっきりしているなら、上のように範囲を絞ったほうが予想外の変換が起きません。

### 確定したかなをローマ字にする

日本語のお題では、確定した「か」を「ka」として受け付けるようにしました。ローマ字の表記ゆれ（shi と si など）は別の判定ロジックで吸収しているので、ここでは代表的な 1 通りに変換するだけです。表記ゆれの扱いは[「shi」と「si」問題の記事](/blog/typing-game-romaji-converter)で詳しく書いています。

## IME の動きを自動テストする

IME の動きは手でテストするのが面倒です。Playwright（Chromium）なら、Chrome DevTools Protocol の `Input.imeSetComposition` で**変換中の状態を作れます**。

```javascript
const cdp = await context.newCDPSession(page);
await input.focus();

// 変換中の「ｋ」を入れる
await cdp.send('Input.imeSetComposition', { text: 'ｋ', selectionStart: 1, selectionEnd: 1 });
// → 即終了モードでもゲームが終わっていないことを確認

// 「か」を確定する
await cdp.send('Input.imeSetComposition', { text: 'か', selectionStart: 1, selectionEnd: 1 });
await cdp.send('Input.insertText', { text: 'か' });
// → 入力欄の値が 'ka' になっていることを確認
```

CDP は Chromium 専用なので、Safari 特有のイベント順はこれでは再現できません。Safari の確認だけは、今も実機で手作業です。

## チェックリスト

日本語を入力する欄を作ったら、次を確認してみてください。

- 変換確定の Enter で送信されないか（**Safari でも**）
- 変換中の文字で、文字数カウントやバリデーションが誤作動しないか
- 全角英数が入ったときにどう扱うか決めてあるか
- `keyCode === 229` のチェックを「非推奨だから」と消していないか

## まとめ

- Enter の処理では `isComposing || keyCode === 229` で IME の操作を除外する
- Safari は `compositionend` が `keydown` より先に来るので、`isComposing` だけでは足りない
- React では `e.nativeEvent.isComposing` を使う
- 入力判定するアプリは、変換中は判定せず、確定した文字だけを扱う

実際に IME 対応した入力は [ADA Lab のタイピングゲーム](/games/typing)で試せます。IME をオンにしたまま打ってみてください。
