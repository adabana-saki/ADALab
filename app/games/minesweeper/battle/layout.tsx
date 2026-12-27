import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

// 対戦ロビーはゲーム本体と同じ検索語を狙うので、正規URLは本体に寄せる
export const metadata: Metadata = {
  title: 'マインスイーパー 対戦（オンライン・CPU）｜同じ盤面で勝負',
  description: 'マインスイーパーのオンライン対戦。2人が同じ盤面に挑み、先に全部開けた方の勝ち。相手の進み具合も見えます。クイックマッチで相手を探すか、部屋を作ってコードを友達に送るだけ。相手がいなくても、3段階の強さの CPU とすぐ遊べます。登録なし・無料。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/minesweeper` },
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
