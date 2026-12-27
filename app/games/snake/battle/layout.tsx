import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

// 対戦ロビーはゲーム本体と同じ検索語を狙うので、正規URLは本体に寄せる
export const metadata: Metadata = {
  title: 'スネークゲーム 対戦（オンライン・CPU）｜1つの盤面で勝負',
  description: 'スネークゲームのオンライン対戦。同じフィールドでエサを取り合い、壁や相手にぶつかったら負けです。クイックマッチで相手を探すか、部屋を作ってコードを友達に送るだけ。相手がいなくても、3段階の強さの CPU とすぐ遊べます。登録なし・無料。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/snake` },
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
