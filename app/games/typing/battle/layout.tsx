import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

// 対戦ロビーはゲーム本体と同じ検索語を狙うので、正規URLは本体に寄せる
export const metadata: Metadata = {
  title: 'タイピング オンライン対戦｜先に打ち終えた方の勝ち',
  description: 'タイピングのオンライン対戦。2人に同じ単語が出て、先に全部打ち終えた方の勝ちです。クイックマッチで相手を探すか、部屋を作ってコードを友達に送るだけ。登録なし・無料。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/typing` },
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
