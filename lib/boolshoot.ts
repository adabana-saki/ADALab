// 弾幕シューティングの題名、住所、一言。
// 変えるときは、ここと README.md の表、ブログ3本の注記のリンクを直す（画像の名前と slug は題名に合わせない）。
const HOST = 'boolshoot.adalabtech.com';

export const BOOLSHOOT = {
  host: HOST,
  url: `https://${HOST}`,
  name: { ja: 'ダンマクイ', en: 'Danmakui (ダンマクイ)' },
  /** 題名の由来。お知らせで1回だけ添える */
  origin: { ja: '弾幕＋喰い', en: '"danmaku" (bullet hell) + "kui" (devour)' },
  tagline: { ja: '弾幕を喰って撃ち返す、無料ブラウザシューティング', en: 'Devour the bullet hell and fire it back. A free browser shooter' },
} as const;
