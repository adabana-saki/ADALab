import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

// 対戦ロビーはゲーム本体と同じ検索語を狙うので、正規URLは本体に寄せる
export const metadata: Metadata = {
  title: 'タイピング 対戦（オンライン・CPU）｜同じ単語で速さの勝負',
  description: 'タイピングのオンライン対戦。2人に同じ単語が出て、正しく速く打てた方の勝ちです。クイックマッチで相手を探すか、部屋を作ってコードを友達に送るだけ。相手がいなくても、3段階の強さの CPU とすぐ遊べます。登録なし・無料。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/typing` },
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
