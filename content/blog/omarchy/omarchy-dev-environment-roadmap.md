---
title: "Omarchy・Hyprland・LazyVim・Lazygitで作る開発環境まとめ【2026年版】"
date: "2026-12-19"
description: "Omarchy（オマーキー）を入れてから、Hyprland・LazyVim・Lazygit・fzf・Warp までを使いこなすまでの道順をまとめました。どの記事から読めばいいかが一目でわかる、開発環境づくりの目次ページです。"
tags: ["Omarchy", "Hyprland", "LazyVim", "Lazygit", "Neovim", "Linux", "開発環境"]
author: "Adabana Saki"
draft: false
---

# Omarchy・Hyprland・LazyVim・Lazygitで作る開発環境まとめ

このブログでは、私が普段使っている Linux の開発環境について、ツールごとに記事を書いてきました。記事が増えてきたので、**どの順番で読めば環境が完成するか**をこのページにまとめます。

全体の構成はこうなっています。

```text
Omarchy（OS・Arch Linux ベース）
 └─ Hyprland（ウィンドウの並べ方を決める）
     └─ ターミナル
         ├─ LazyVim（エディタ）
         ├─ Lazygit（Git をキーボードで操作）
         └─ fzf（ファイルや履歴をあいまい検索）
```

上から順に入れていくと、つまずきにくいです。

## ステップ0：Linux をどう試すか決める

いきなり今の PC を消すのは怖いので、まず試し方を決めます。

- [デュアルブート vs 仮想マシン - Linuxを試す最適な方法](/blog/dualboot-vs-vm-comparison)
  - 仮想マシンで触ってみて、気に入ったらデュアルブートにする流れがおすすめです

## ステップ1：Omarchy を入れる

Omarchy（オマーキー）は、Ruby on Rails の作者 DHH が作った、Arch Linux ベースの開発者向け環境です。設定済みの状態で始められるのが特徴です。

| 読む順 | 記事 | 内容 |
|---|---|---|
| 1 | [Omarchyとは？特徴とインストール方法（Part 1）](/blog/omarchy-guide-part1-introduction) | 読み方・特徴・インストール |
| 2 | [Omarchy vs Ubuntu・Fedora・Arch Linux比較](/blog/omarchy-vs-linux-distros) | ほかのディストリビューションとの違い |
| 3 | [Omarchyが他のLinuxと違う5つの理由](/blog/omarchy-developer-advantages) | 開発者にとっての利点 |
| 4 | [開発ワークフロー（Part 2）](/blog/omarchy-guide-part2-workflow) | 毎日の作業の流れ |
| 5 | [カスタマイズ（Part 3）](/blog/omarchy-guide-part3-customization) | 自分好みにする |
| 困ったら | [Omarchyトラブルシューティング集](/blog/omarchy-troubleshooting-guide) | よくある問題と直し方 |

## ステップ2：Hyprland でウィンドウを操る

Omarchy の画面は Hyprland というタイル型のウィンドウマネージャーで動いています。ウィンドウが重ならずに自動で並ぶので、マウスをほとんど使わずに作業できます。

- [Hyprland設定ガイド - hyprland.confのキーバインド・アニメーション・マルチモニター](/blog/hyprland-configuration-guide)

## ステップ3：ターミナルの中の道具をそろえる

| ツール | 何をするもの | 記事 |
|---|---|---|
| LazyVim | Neovim を最初から使える状態にした設定集 | [LazyVimとは？使い方・インストール・キーマップ](/blog/lazyvim-complete-guide) |
| Lazygit | Git の操作を画面で見ながらキーボードで行う | [Lazygitの使い方まとめ](/blog/lazygit-usage-guide) |
| fzf | ファイル・コマンド履歴・ブランチをあいまい検索 | [fzf活用テクニック集](/blog/fzf-practical-techniques) |
| Warp | AI 機能つきのターミナル（Omarchy 以外でも） | [Warpターミナルの使い方](/blog/warp-terminal-guide) |

LazyVim の中から Lazygit を開けるので、この2つはセットで覚えると便利です。

## よくある質問

### Omarchy の読み方は？

「オマーキー」です。日本語の「おまかせ（Omakase）」と「Arch」を合わせた名前です。

### Lazygit はどうやって終了する？

`q` キーで終了します。ほかのキー操作は [Lazygitの使い方まとめ](/blog/lazygit-usage-guide) にまとめています。

### LazyVim と Neovim の違いは？

Neovim はエディタ本体、LazyVim はその上にのせる設定のセットです。Neovim を入れたうえで LazyVim を入れると、プラグインやキーマップが最初からそろった状態で使い始められます。

## まとめ

1. まず仮想マシンかデュアルブートで Linux を試す
2. Omarchy を入れて、Hyprland の操作に慣れる
3. LazyVim・Lazygit・fzf をそろえて、キーボードだけで開発できるようにする

記事を追加したら、このページも更新していきます。
