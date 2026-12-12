---
title: "GitHub Actionsのscheduleが止まる原因と対策【60日で無効化】"
date: "2026-12-30"
publishDate: "2026-12-30"
description: "GitHub Actions の schedule が止まる原因は、60 日間の無操作による自動無効化かもしれません。状態の確認、gh での再有効化、GITHUB_TOKEN で止まらなくする方法と cron の遅延対策を解説します。"
tags: ["GitHub Actions", "GitHub", "自動化", "CI/CD", "Cloudflare", "開発ツール"]
author: "Adabana Saki"
---

# GitHub Actionsのscheduleが止まる原因と対策【60日で無効化】

このブログは、記事に公開日を書いておき、**毎朝 GitHub Actions でサイトを再ビルドする**ことで予約投稿しています。仕組みは[予約投稿の記事](/blog/nextjs-scheduled-publish)で紹介したとおりです。

ところがある日 Actions のページを見ると、毎日動いていたはずのワークフローが **9 月 24 日を最後に止まっていました**。エラーも通知もなく、ただ動いていない。原因は、GitHub の**「60 日間動きがないリポジトリの schedule を自動で無効化する」**仕様でした。

この記事では、その確認方法と、再発しないようにした対策を紹介します。

## 原因：公開リポジトリは60日で schedule が止まる

GitHub の[ワークフローの無効化と有効化](https://docs.github.com/ja/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/disabling-and-enabling-a-workflow)のドキュメントによると、**公開リポジトリで 60 日間リポジトリに動きがないと、`on: schedule` のワークフローは自動で無効化**されます。ワークフロー自体が毎日動いて成功していても、それは「リポジトリの動き」に数えられません。

予約投稿はまさにこの条件にはまります。記事をまとめて書いて予約し、あとは放っておく。それが予約投稿の目的なのに、放っておくと止まるわけです。

## 確認方法：ワークフローの state を見る

止まっているかどうかは、GitHub CLI（`gh`）で確認できます。

```bash
gh workflow list --all
```

無効化されたワークフローは `disabled_inactivity` と表示されます。API で状態だけを見るならこうです。

```bash
gh api repos/{owner}/{repo}/actions/workflows \
  --jq '.workflows[] | [.name, .state] | @tsv'
```

```text
CI                active
Scheduled Deploy  active
Security          disabled_inactivity
```

これは実際に私のリポジトリで実行した結果です。予約投稿のワークフローを直したあとで確認したら、週 1 回の依存関係チェック（Security）も**同じ理由で止まっていました**。schedule を使っているワークフローが他にもないか、一度まとめて確認してみてください。

## すぐ直す：gh workflow enable

止まったワークフローは、Actions の画面の「Enable workflow」ボタンか、次のコマンドで再開できます。

```bash
gh workflow enable scheduled-deploy.yml
```

ただし、これは**一時しのぎ**です。また 60 日間コミットがなければ、同じように止まります。

## 再発を防ぐ：自分で自分を有効化し直す

止まらないようにする方法として広く使われてきたのが、**ワークフローが毎回、自分自身を「有効化」する API を呼ぶ**方法です。

GitHub の REST API には、ワークフローを有効にするエンドポイントがあります。

```text
PUT /repos/{owner}/{repo}/actions/workflows/{workflow_id}/enable
```

`workflow_id` にはファイル名（`scheduled-deploy.yml`）も使えます。このエンドポイントは、GitHub Apps のトークンでは **Actions の write 権限**が必要です。ワークフロー内で使える `GITHUB_TOKEN` もこの種類のトークンなので、`permissions` で `actions: write` を与えれば呼べます。

このブログで使っているワークフローは次のとおりです。

```yaml
name: Scheduled Deploy

on:
  schedule:
    - cron: '0 0 * * *' # 毎日 9:00 JST
  workflow_dispatch:

permissions:
  contents: read

jobs:
  trigger-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Cloudflare Pages Deploy
        env:
          DEPLOY_HOOK: ${{ secrets.CLOUDFLARE_DEPLOY_HOOK }}
        run: curl -fsS -X POST "$DEPLOY_HOOK"

  keepalive:
    runs-on: ubuntu-latest
    permissions:
      actions: write
    steps:
      - name: Re-enable this workflow
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          gh api -X PUT "repos/${{ github.repository }}/actions/workflows/scheduled-deploy.yml/enable"
```

ポイントをいくつか補足します。

- **権限は最小限に**：全体は `contents: read` にし、keepalive のジョブにだけ `actions: write` を付けています
- **`gh` は GitHub のランナーに最初から入っている**ので、インストールは不要です
- **`curl -f` を付ける**：Deploy Hook が失敗したとき、`-f` がないと HTTP エラーでもステップが成功扱いになります。元の設定では付けておらず、失敗に気づけない状態でした

### 注意：keepalive-workflow について

この方法は、`gautamkrishnar/keepalive-workflow` という有名な Action の v2（API モード）と同じ考え方です。ただ、2026 年 12 月時点でこのリポジトリは GitHub 側で利用できない状態になっていました。外部の Action に頼らず、上のように **`gh api` の 1 行を自分で書く**ほうが、依存が減って安心です。

もう 1 つ正直に書いておくと、「有効化 API を呼べば 60 日のカウントがリセットされる」とは、GitHub の公式ドキュメントには明記されていません。広く使われている方法ですが、念のため**2 か月に 1 回くらいは state を確認する**ことをおすすめします。

### 「空コミットを積む」方法はおすすめしない

昔よく使われていたのは、定期的に空のコミットを自動で積んで「動き」を作る方法です。確実ではありますが、**コミット履歴が自動コミットで埋まる**のが難点です。今は上の API 方式で十分だと思います。

## cron は時間どおりに動かない

もう 1 つ、schedule を使うなら知っておきたいのが**遅延**です。ドキュメントには、負荷が高いときは schedule の実行が遅れることがあり、特に**毎時 0 分は混みやすい**と書かれています。負荷が非常に高いと、キューに入ったジョブが**実行されない**こともあるそうです。

実際、このブログのワークフローは `0 0 * * *`（UTC 0:00）で設定していますが、実行履歴を見ると開始時刻は **UTC 2:03〜2:16**、つまり 2 時間ほど遅れていました。

```bash
gh run list --workflow scheduled-deploy.yml -L 5
```

予約投稿なら 2 時間の遅れは困りませんが、時間が重要な処理では問題です。対策は次のとおりです。

- 毎時 0 分を避ける（`17 0 * * *` のように半端な分にする）
- 遅れても困らない処理にだけ schedule を使う
- `workflow_dispatch` を付けて、手動でも実行できるようにしておく

なお、cron の時刻は既定では **UTC** です。日本時間の 9:00 は UTC の 0:00 になります。最近のドキュメントでは、`timezone` キーで IANA のタイムゾーン名を指定する書き方も案内されています。

```yaml
on:
  schedule:
    - cron: '17 9 * * *'
      timezone: 'Asia/Tokyo' # 日本時間 9:17
```

UTC への換算ミスが減るので、新しく書くならこちらが読みやすいと思います。また、schedule は**デフォルトブランチの最新コミット**で実行されます。別のブランチでワークフローを直しても、マージするまでは反映されない点にも注意してください。

## GitHub に頼らない選択肢

「60 日で止まる」「時間どおりに動かない」が気になるなら、定期実行を GitHub の外に出す手もあります。このサイトは Cloudflare Pages で動いているので、たとえば **Cloudflare Workers の Cron Triggers** から Deploy Hook を叩く方法が考えられます。

```typescript
// Workers の scheduled ハンドラ（wrangler の設定で crons を指定する）
export default {
  async scheduled(_controller: ScheduledController, env: { DEPLOY_HOOK: string }, ctx: ExecutionContext) {
    ctx.waitUntil(fetch(env.DEPLOY_HOOK, { method: 'POST' }));
  },
};
```

私は、設定がリポジトリの中で完結し、実行履歴も GitHub で見られる手軽さを優先して、今回は GitHub Actions + keepalive を選びました。止まったときに気づける仕組み（state の定期確認）をセットにしておくのが大事だと感じています。

## まとめ

- 公開リポジトリでは、**60 日間動きがないと schedule のワークフローが自動で止まる**
- `gh workflow list --all` で `disabled_inactivity` になっていないか確認できる
- 再開は `gh workflow enable`。再発防止には、`actions: write` を付けた `GITHUB_TOKEN` で**自分自身を有効化する API を毎回呼ぶ**
- schedule は遅れる前提で使う。毎時 0 分は特に混む
- `curl` には `-f` を付けて、失敗を見逃さない

GitHub Actions の基本は [Git 実践編の記事](/blog/git-cicd-practical-guide-2025)で紹介しています。予約投稿の仕組みそのものは [Next.js + Cloudflare Pages の予約投稿の記事](/blog/nextjs-scheduled-publish)をどうぞ。
