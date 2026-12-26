# お問い合わせの受け口（adalab-contact）

adalabtech.com のお問い合わせフォームから内容を受け取り、控えを D1（`adalab_db` の `contact_messages`、180日で削除）に残して、運営者へ Cloudflare Email Sending でメールを送る。

- 通知を送れなかったときは `notified: false` を返し、サイト側が EmailJS で送り直す。
- 送った人への自動返信は、サイト側の EmailJS のまま（無料プランの Cloudflare は、確認済みの宛先にしか送れない）。
- 本番への反映は、main へのマージで `.github/workflows/contact-worker.yml` が行う。

## 最初に1回だけ必要な設定（Cloudflare のダッシュボード）

1. Compute > Email Service > Email Sending > Onboard Domain で `adalabtech.com` を追加する（DNS の記録が増える）
2. Email Routing > Destination Addresses に `info.adalabtech@gmail.com` を足し、届いた確認メールのボタンを押す

設定が済むまでも、通知は EmailJS で届く。

## 控えを見る

```
npx wrangler d1 execute adalab_db --remote --command "SELECT * FROM contact_messages ORDER BY id DESC LIMIT 20"
```

## 手元で試す

```
npm install
npx wrangler d1 execute adalab_db --local --file ../../db/schema.sql
npx wrangler dev --port 8788
node test/contact-e2e.mjs http://localhost:8788
```
