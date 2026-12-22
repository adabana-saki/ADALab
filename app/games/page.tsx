import Link from 'next/link';
import { PageHeader } from '@/components/design/PageHeader';
import Image from 'next/image';
import { LabCanvas } from '@/components/lab/LabCanvas';
import { PokeButton } from '@/components/lab/PokeButton';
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
    id: '2048-tetris',
    title: '2048 Tetris',
    description: '2048×テトリス。数字を合体させる落ちものパズル。オンライン対戦も！',
    thumbnail: '/images/games/2048-tetris-thumbnail.webp',
    isNew: true,
  },
  {
    id: 'typing-tetris',
    title: 'Typing Tetris',
    description: 'テトリス×タイピング。単語を打ち切るとピースが落ちる。オンライン対戦も！',
    thumbnail: '/images/games/typing-tetris-thumbnail.webp',
    isNew: true,
  },
  {
    id: 'tetris',
    title: 'Tetris',
    description: 'クラシックなテトリス。ブロックを回転させてラインを消そう！',
    thumbnail: '/images/games/tetris-thumbnail.webp',
    isNew: false,
  },
  {
    id: '2048',
    title: '2048',
    description: '数字タイルをスライドして合体！2048を目指すパズルゲーム。',
    thumbnail: '/images/games/2048-thumbnail.webp',
    isNew: false,
  },
  {
    id: 'snake',
    title: 'Snake',
    description:
      'スネークを操作してエサを食べよう！壁や自分にぶつからないように！',
    thumbnail: '/images/games/snake-thumbnail.webp',
    isNew: false,
  },
  {
    id: 'typing',
    title: 'Typing',
    description:
      'タイピング速度を測定！日本語・英語・プログラミング用語モード搭載。',
    thumbnail: '/images/games/typing-thumbnail.webp',
    isNew: false,
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    description:
      '地雷を避けてすべてのセルを開けよう！初級・中級・上級の3難易度。',
    thumbnail: '/images/games/minesweeper-thumbnail.webp',
    isNew: false,
  },
  {
    id: 'othello',
    title: 'Reversi',
    description: 'AIと対戦できるリバーシ。3つの難易度で頭脳バトル！',
    thumbnail: '/images/games/othello-thumbnail.webp',
    isNew: false,
  },
  {
    id: 'puzzme',
    title: 'PuzzMe',
    description:
      '好きな写真がパズルに。スライド・ジグソーなど7つのモードで遊べます。',
    thumbnail: '/images/games/puzzme-thumbnail.webp',
    isNew: true,
    externalUrl:
      'https://puzzme.adalabtech.com/?utm_source=adalabtech&utm_medium=games&utm_campaign=games_list',
  },
  {
    id: 'boolshoot',
    title: 'BoolShoot',
    description:
      '敵の弾幕を吸収してスキルをクラフト！避けるだけじゃない弾幕アクション。',
    thumbnail: '/images/games/boolshoot-thumbnail.webp',
    isNew: true,
    externalUrl:
      'https://boolshoot.adalabtech.com/?utm_source=adalabtech&utm_medium=games&utm_campaign=games_list',
  },
];

const cardClassName =
  'card-i group relative flex h-full flex-col overflow-hidden';

export default function GamesPage() {
  return (
    <main className="relative isolate min-h-screen">
      <LabCanvas scene="flask" className="absolute inset-x-0 -top-20 bottom-0 -z-10" />
      <PageHeader eyebrow="Play" en="Games" label={'ゲーム'} sub={'ブラウザですぐ遊べるミニゲーム。テトリス・2048・タイピングなど6タイトルはオンライン対戦にも対応。'} topClassName="pt-8 md:pt-12"
        stage={
          <div className="flex flex-col items-center gap-4">
            <div data-lab-flask className="h-[270px] w-full max-w-[300px] lg:h-[380px] lg:max-w-none" />
            <PokeButton>フラスコを沸かす</PokeButton>
          </div>
        }
      />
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
                    className="object-cover"
                  />
                  {game.isNew && (
                    <span className="chip chip-dot chip-now absolute right-3 top-3 bg-background/90">
                      NEW
                    </span>
                  )}
                </div>

                {/* コンテンツ */}
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="mb-1.5 text-xl font-semibold">
                    {game.title}
                  </h2>
                  <p className="mb-4 text-sm leading-[1.8] text-muted-foreground">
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
                data-lab-solid
                className={cardClassName}
              >
                {content}
              </a>
            ) : (
              <Link
                key={game.id}
                href={`/games/${game.id}`}
                data-lab-solid
                className={cardClassName}
              >
                {content}
              </Link>
            );
          })}

          {/* Coming Soon カード */}
          <div data-lab-solid className="relative overflow-hidden rounded-panel border border-dashed border-border bg-card">
            <div className="flex aspect-[16/10] items-center justify-center bg-muted/30">
              <Gamepad2 size={40} strokeWidth={1.6} className="text-subtle" />
            </div>
            <div className="p-5">
              <h2 className="mb-2 text-xl font-semibold text-muted-foreground">
                Coming Soon
              </h2>
              <p className="text-sm text-muted-foreground">
                新しいゲームを準備中...
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
