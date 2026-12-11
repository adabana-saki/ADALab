import Link from 'next/link';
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
  'group relative bg-card border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10';

export default function GamesPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        {/* ヘッダー */}
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 text-primary">
            <Gamepad2 size={24} />
            <span className="text-sm font-medium uppercase tracking-wider">
              ADA Lab
            </span>
          </div>
          <h1 className="mb-4 text-4xl font-bold">Games</h1>
          <p className="mx-auto max-w-md text-muted-foreground">
            ブラウザで遊べるミニゲームコレクション。息抜きにどうぞ！
          </p>
        </div>

        {/* ゲーム一覧 */}
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => {
            const content = (
              <>
                {/* サムネイル */}
                <div className="relative h-40 overflow-hidden">
                  <Image
                    src={game.thumbnail}
                    alt={game.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {game.isNew && (
                    <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-1 text-xs font-bold text-primary-foreground">
                      NEW
                    </span>
                  )}
                </div>

                {/* コンテンツ */}
                <div className="p-5">
                  <h2 className="mb-2 text-xl font-semibold transition-colors group-hover:text-primary">
                    {game.title}
                  </h2>
                  <p className="mb-4 text-sm text-muted-foreground">
                    {game.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm font-medium text-primary">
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
            <div className="flex h-40 items-center justify-center bg-muted/30">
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
