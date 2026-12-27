---
title: "【2026年版】Warpターミナルの使い方｜AI機能・ブロック・Warp Driveまで解説"
date: "2025-12-30T15:00:00"
updated: "2026-12-27"
description: "Warpターミナルとは何か、インストールから使い方までを解説。AI機能（Warp AI）、ブロック、Warp Drive、ワークフローなど普通のターミナルとの違いがわかります。"
tags: ["Warp", "ターミナル", "AI", "開発環境", "CLI", "生産性向上"]
author: "Adabana Saki"
draft: false
summary:
  - "Warpは、コマンドと出力を「ブロック」にまとめて扱い、AIにも頼めるターミナルアプリです。Windows・macOS・Linuxで使えます。"
  - "ターミナルとしては無料で、アカウント登録も必須ではありません。"
  - "AIエージェントの利用枠がつく有料プランは月$20のBuildから。FreeにはWarpのAIの利用枠はなく、使った分だけ払うか、自分のAPIキーを使います（2026年12月時点）。"
  - "コマンドパレットは、macOSが Cmd+P、WindowsとLinuxが Ctrl+Shift+P です。"
  - "2026年に、本体のコードがオープンソース（AGPL v3）になりました。"
---

# Warp完全ガイド - AIが変える次世代ターミナルの使い方

> この記事は [Omarchy・Hyprland・LazyVim・Lazygitで作る開発環境まとめ](/blog/omarchy-dev-environment-roadmap) の一部です。読む順番はまとめページをどうぞ。


**Warp**は、従来のターミナルの概念を覆す**次世代ターミナルエミュレーター**です。

「ターミナルって黒い画面にコマンドを打つだけでしょ？」そう思っているあなた、Warpを使えばその認識が180度変わります。AI補完、モダンなUI、チーム共有機能など、まるでIDEのような体験がターミナルで実現できるんです。

この記事では、Warpの魅力から実践的な使い方まで、エンジニア目線で徹底解説します。

## Warpとは？

### 従来のターミナルとの違い

Warpは2022年に登場した、Rust製のモダンなターミナルエミュレーターです。

```
【従来のターミナル】          【Warp】
┌─────────────────────┐      ┌─────────────────────┐
│ $ ls                │      │ ┌─────────────────┐ │
│ file1.txt           │      │ │ $ ls            │ │
│ file2.txt           │      │ │ file1.txt       │ │
│ $ cat file1.txt     │      │ │ file2.txt       │ │
│ Hello World         │      │ └─────────────────┘ │
│ $ _                 │      │ ┌─────────────────┐ │
│                     │      │ │ $ cat file1.txt │ │
│                     │      │ │ Hello World     │ │
└─────────────────────┘      │ └─────────────────┘ │
 すべてが流れていく           └─────────────────────┘
                               ブロック単位で管理
```

### 主な特徴

| 特徴 | 説明 |
|------|------|
| **Rust製** | メモリ安全性と高速性を両立 |
| **GPU加速** | 描画がサクサク |
| **AI統合** | 自然言語からコマンド生成。AIエージェントも動かせる |
| **ブロック機能** | コマンドと出力をセットで管理 |
| **クロスプラットフォーム** | Windows/macOS/Linux対応 |
| **オープンソース** | 2026年に本体のコードが公開された（AGPL v3） |

## なぜエンジニアにWarpが人気なのか

正直に言うと、最初は「また新しいターミナルか」と思いました。でも使ってみると、これが**本当に生産性を上げてくれる**んです。

### 1. ブロック機能が革命的

従来のターミナルでは、長いログ出力があると「さっき打ったコマンドどこ？」と迷子になりがちでした。

Warpでは**コマンドと出力がブロック単位**でまとまります。

- 各ブロックをクリックで選択
- ブロック単位でコピー
- ブロックを共有リンクで送信

これ、地味に便利なんですよ。チームメンバーに「このエラー出たんだけど」と共有するのが一瞬です。

### 2. AI補完で「あのコマンドなんだっけ」が解消

「`tar`の解凍オプションってなんだっけ…」

こういう経験、エンジニアなら誰でもありますよね。Warpなら自然言語で聞けます。

```
> # tarファイルを解凍したい
→ tar -xvf archive.tar.gz
```

使うAIモデルは設定で選べます。Claude CodeやCodexなど、別のAIエージェントをWarpの中で動かすこともできます。

### 3. モダンなエディタ機能

入力欄がまるで**ミニIDE**のように動作します。

- **複数行編集**: 長いコマンドも見やすく編集
- **シンタックスハイライト**: コマンドが色分けされる
- **Vim/Emacsキーバインド**: 慣れた操作で入力可能

## インストール方法

### Windows

```powershell
# wingetを使う場合
winget install Warp.Warp

# または公式サイトからダウンロード
# https://www.warp.dev/
```

### macOS

```bash
# Homebrewを使う場合
brew install --cask warp

# または公式サイトからダウンロード
```

### Linux

```bash
# Ubuntu/Debian: 公式サイトから .deb をダウンロードして入れる
# （以後の更新に使う apt リポジトリも自動で登録される）
sudo apt install ./ダウンロードしたファイル.deb
```

### 初期設定のポイント

1. **アカウント作成**: 任意です。2024年11月から、ログインしなくてもターミナルの基本機能を使えます
2. **テーマ設定**: Settings > Appearance でお好みのテーマを選択
3. **フォント設定**: Nerd Font対応フォントがおすすめ（JetBrains Mono Nerd Font等）
4. **AIの設定**: 使うモデルは設定画面で選びます

## 基本的な使い方

### ブロック機能

各コマンド実行結果は「ブロック」としてまとまります。

**ブロックでできること:**

| 操作 | 方法 |
|------|------|
| ブロック選択 | クリック |
| コマンドや出力をコピー | 右クリックのメニューから選ぶ |
| ブロック共有 | 右クリック → Share（macOSは `Cmd + Shift + S`） |

### AI機能

#### 自然言語でコマンド生成

入力欄で `#` から始めると、自然言語モードになります。

```
# このディレクトリのファイルをサイズ順に表示
→ ls -lhS

# 3日以内に更新されたファイルを検索
→ find . -mtime -3 -type f
```

#### エラー解説

コマンドがエラーになったとき、AIに「なぜ？」と聞けます。

```bash
$ npm install
npm ERR! ERESOLVE could not resolve dependency tree

# 「Explain error」ボタンをクリック
→ 依存関係の競合が発生しています。--legacy-peer-deps
  オプションを付けて再実行するか、package.jsonの
  バージョンを確認してください。
```

### コマンドパレット

macOSは `Cmd + P`、WindowsとLinuxは `Ctrl + Shift + P` で、**何でも検索**できるコマンドパレットが開きます。

- 設定項目を検索
- コマンド履歴を検索
- ワークフローを検索

## エンジニアに嬉しい高度な機能

### Warp AI Agent

2024年から搭載された**AIエージェント**機能。複雑なタスクを自動化できます。

```
> Agent: このプロジェクトのテストを実行して、
  失敗したテストの原因を調査して

→ npm test を実行中...
→ 2つのテストが失敗しました
→ 原因を分析中...
→ UserService.test.ts: モックの設定が不足しています
  修正案: beforeEachでmockUserを追加してください
```

### Warp Drive

**クラウドにコマンドやワークフローを保存**できる機能です。

- よく使うコマンドをスニペットとして保存
- チームで共有
- 検索して一発実行

### Launch Configurations

**ワークスペースを一発で起動**できる設定ファイルです。

```yaml
# ~/.warp/launch_configurations/dev-workspace.yaml
name: Dev Workspace
windows:
  - tabs:
      - title: Frontend
        layout:
          cwd: "~/projects/frontend"
      - title: Backend
        layout:
          split_direction: horizontal
          panes:
            - cwd: "~/projects/backend"
            - cwd: "~/projects/backend"
```

Warpを起動して「Dev Workspace」を選ぶだけで、複数タブ・分割ペインが一発で開きます。

### YAML Workflows

定型コマンドをYAMLで定義できます。

```yaml
# ~/.warp/workflows/git-shortcuts.yaml
name: Git Status & Log
command: git status && git log --oneline -5
tags:
  - git
description: Show git status and recent commits
```

コマンドパレットで `w:` と打つと、ワークフローだけに絞って検索・実行できます。

## 他ターミナルとの比較

「結局どのターミナルがいいの？」という疑問に答えます。

| 機能 | Warp | WezTerm | Alacritty | Kitty | Windows Terminal |
|------|------|---------|-----------|-------|------------------|
| **AI統合** | ◎ | × | × | × | × |
| **GPU加速** | ◎ | ◎ | ◎ | ◎ | ◎ |
| **ブロック機能** | ◎ | × | × | × | × |
| **マルチプレクサ** | ◎ | ◎ | × | ◎ | ◎ |
| **設定の柔軟性** | ○ | ◎ | ○ | ◎ | ○ |
| **OSS** | ○（本体のみ） | ◎ | ◎ | ◎ | ◎ |
| **クロスプラットフォーム** | ◎ | ◎ | ◎ | △ | × |

### Warpが向いている人

- AIを活用して効率化したい
- チームでコマンドを共有したい
- モダンなUIが好き
- 設定に時間をかけたくない

### WezTermが向いている人

- 完全な自由度でカスタマイズしたい
- Luaスクリプトでプログラマブルに制御したい
- クラウドの機能も含めて、全部がOSSのものを使いたい

### Alacrittyが向いている人

- 究極のシンプルさと軽量さを求める
- tmux/Zellijと組み合わせて使う

## 料金プラン（2026年12月時点）

ターミナルとしては無料で使えます。お金がかかるのは、Warpが用意するAIエージェントを使う分です。

| プラン | 価格（月払い） | 含まれるAIの利用枠 |
|--------|------|-----------|
| **Free** | $0 | なし（使った分だけ払うか、自分のAPIキーを使う） |
| **Build** | $20/月 | 毎月$20分 |
| **Max** | $200/月 | 毎月$200分 |
| **Business** | $50/人/月 | 1人あたり毎月$20分 |

ほかに、大きな組織向けのEnterprise（要問い合わせ）があります。年払いにすると少し安くなります。2025年までのPro・Teamなどのプランはなくなりました。料金はよく変わるので、契約の前に[公式の料金ページ](https://www.warp.dev/pricing)を確認してください。

ターミナルとして使うだけならFreeで十分です。Warp内のAIエージェントを毎日使うなら、Buildが候補になります。

## まとめ

Warpは**「ターミナルもIDEのように進化していい」**という考えを形にしたプロダクトです。

こんな人におすすめ：

- ✅ コマンドをよく忘れる（AI補完で解決）
- ✅ チームでターミナル作業を共有したい（Warp Drive）
- ✅ 設定なしで今すぐ使いたい（デフォルトで高機能）
- ✅ モダンなツールが好き

逆に、こんな人には向かないかも：

- ❌ クラウドの機能まで含めて完全なOSSにこだわる（公開されているのは本体のコードだけ）
- ❌ オフライン環境メイン（最初の起動とAI機能にはネット接続が必要）

まずはFreeプランで試してみてください。一度使うと、従来のターミナルに戻れなくなるかもしれません。

## 関連記事

- [fzf活用テクニック集](/blog/fzf-practical-techniques) - ターミナルの検索を効率化
- [LazyVim完全ガイド](/blog/lazyvim-complete-guide) - モダンなNeovim環境を構築

## 参考リンク

- [Warp公式サイト](https://www.warp.dev/)
- [Warp Documentation](https://docs.warp.dev/)
- [Warp GitHub (Issues/Discussions)](https://github.com/warpdotdev/Warp)
- [Launch Configurations ドキュメント](https://docs.warp.dev/features/sessions/launch-configurations)
- [YAML Workflows ドキュメント](https://docs.warp.dev/features/entry/yaml-workflows)
