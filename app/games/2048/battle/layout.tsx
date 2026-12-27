import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

// 対戦ロビーはゲーム本体と同じ検索語を狙うので、正規URLは本体に寄せる
export const metadata: Metadata = {
  title: '2048 対戦（オンライン・CPU）｜先に2048を作った方の勝ち',
  description: '2048 のオンライン対戦。先に 2048 を作るか、3分後に点数が高い方の勝ちです。クイックマッチで相手を探すか、部屋を作ってコードを友達に送るだけ。相手がいなくても、3段階の強さの CPU とすぐ遊べます。登録なし・無料。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/2048` },
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
