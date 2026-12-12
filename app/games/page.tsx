import Link from 'next/link';
import { PageHeader } from '@/components/design/PageHeader';
import Image from 'next/image';
import { ArrowUpRight, Gamepad2, Play } from 'lucide-react';

interface GameCard {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  isNew: boolean;
  /** 別サイトで公開しているゲームは URL を指定する（新しいタブで開く） */
  externalUrl?: string;
}

const games: GameCard[] = [
  {
    id: 'tetris',
    title: 'Tetris',
    description: 'クラシックなテトリス。ブロックを回転させてラインを消そう！',
    thumbnail: '/images/games/tetris-thumbnail.png',
    isNew: false,
  },
  {
    id: '2048',
    title: '2048',
    description: '数字タイルをスライドして合体！2048を目指すパズルゲーム。',
    thumbnail: '/images/games/2048-thumbnail.png',
    isNew: false,
  },
  {
    id: 'snake',
    title: 'Snake',
    description:
      'スネークを操作してエサを食べよう！壁や自分にぶつからないように！',
    thumbnail: '/images/games/snake-thumbnail.png',
    isNew: false,
  },
  {
    id: 'typing',
    title: 'Typing',
    description:
      'タイピング速度を測定！日本語・英語・プログラミング用語モード搭載。',
    thumbnail: '/images/games/typing-thumbnail.png',
    isNew: false,
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    description:
      '地雷を避けてすべてのセルを開けよう！初級・中級・上級の3難易度。',
    thumbnail: '/images/games/minesweeper-thumbnail.png',
    isNew: false,
  },
  {
    id: 'othello',
    title: 'Reversi',
    description: 'AIと対戦できるリバーシ。3つの難易度で頭脳バトル！',
    thumbnail: '/images/games/othello-thumbnail.png',
    isNew: false,
  },
  {
    id: 'puzzme',
    title: 'PuzzMe',
    description:
      '好きな写真がパズルに。スライド・ジグソーなど7つのモードで遊べます。',
    thumbnail: '/images/games/puzzme-thumbnail.png',
    isNew: true,
    externalUrl:
      'https://puzzme.adalabtech.com/?utm_source=adalabtech&utm_medium=games&utm_campaign=games_list',
  },
  {
    id: 'boolshoot',
    title: 'BoolShoot',
    description:
      '敵の弾幕を吸収してスキルをクラフト！避けるだけじゃない弾幕アクション。',
    thumbnail: '/images/games/boolshoot-thumbnail.png',
    isNew: true,
    externalUrl:
      'https://boolshoot.adalabtech.com/?utm_source=adalabtech&utm_medium=games&utm_campaign=games_list',
  },
];

const cardClassName =
  'group relative flex h-full flex-col bg-card border border-foreground/10 rounded-2xl overflow-hidden hover:border-foreground/40 transition-all duration-500 hover:-translate-y-1';

export default function GamesPage() {
  return (
    <main className="min-h-screen">
      <PageHeader eyebrow="Play" en="Games" label={'ゲーム'} sub={'ブラウザですぐ遊べるミニゲーム。息抜きにどうぞ。テトリスとリバーシはオンライン対戦もできます。'} topClassName="pt-8 md:pt-12" />
      <div className="container mx-auto px-4 pt-12 pb-16">

        {/* ゲーム一覧 */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => {
            const content = (
              <>
                {/* サムネイル */}
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={game.thumbnail}
                    alt={game.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  />
                  {game.isNew && (
                    <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-1 text-xs font-bold text-primary-foreground">
                      NEW
                    </span>
                  )}
                </div>

                {/* コンテンツ */}
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="mb-2 font-grotesk text-2xl font-bold tracking-tight transition-colors group-hover:text-primary">
                    {game.title}
                  </h2>
                  <p className="mb-4 text-[15px] leading-[1.8] text-foreground/75">
                    {game.description}
                  </p>
                  <div className="mt-auto flex items-center gap-2 pt-2 text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                    <Play size={16} />
                    プレイする
                    {game.externalUrl && (
                      <ArrowUpRight size={14} aria-label="別サイトで開きます" />
                    )}
                  </div>
                </div>
              </>
            );

            return game.externalUrl ? (
              <a
                key={game.id}
                href={game.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cardClassName}
              >
                {content}
              </a>
            ) : (
              <Link
                key={game.id}
                href={`/games/${game.id}`}
                className={cardClassName}
              >
                {content}
              </Link>
            );
          })}

          {/* Coming Soon カード */}
          <div className="relative overflow-hidden rounded-xl border border-dashed border-border bg-card/50 opacity-60">
            <div className="flex aspect-[16/10] items-center justify-center bg-muted/30">
              <Gamepad2 size={48} className="text-muted-foreground/30" />
            </div>
            <div className="p-5">
              <h2 className="mb-2 text-xl font-semibold text-muted-foreground">
                Coming Soon
              </h2>
              <p className="text-sm text-muted-foreground/70">
                新しいゲームを準備中...
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
