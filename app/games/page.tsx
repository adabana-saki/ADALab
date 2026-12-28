import Link from 'next/link';
import { PageHeader } from '@/components/design/PageHeader';
import Image from 'next/image';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { ItemListStructuredData } from '@/components/seo/ItemListStructuredData';
import { LabCanvas } from '@/components/lab/LabCanvas';
import { PokeButton } from '@/components/lab/PokeButton';
import { ArrowUpRight, Gamepad2, Play } from 'lucide-react';
import { BOOLSHOOT } from '@/lib/boolshoot';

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
    id: 'konosakiwana',
    title: 'この先ワナあり',
    description:
      '罠だらけの部屋から脱出する初見殺しゲーム。自分で罠を仕掛けて、知らない人に遊んでもらうこともできます。',
    thumbnail: '/images/games/konosakiwana-thumbnail.webp',
    isNew: true,
    externalUrl: 'https://konosakiwana.adalab.workers.dev/?f=a1',
  },
  {
    id: 'tetris',
    title: 'テトリス',
    description: 'クラシックなテトリス。3段階のCPUとも、オンラインでも対戦できる！',
    thumbnail: '/images/games/tetris-thumbnail.webp',
    isNew: false,
  },
  {
    id: '2048-tetris',
    title: '2048テトリス',
    description: '連鎖で大きな数字を作る2分勝負。オンライン・CPU対戦も！',
    thumbnail: '/images/games/2048-tetris-thumbnail.webp',
    isNew: true,
  },
  {
    id: 'typing-tetris',
    title: 'タイピングテトリス',
    description: '続けて打つと下の段が吹き飛ぶ2分勝負。オンライン・CPU対戦も！',
    thumbnail: '/images/games/typing-tetris-thumbnail.webp',
    isNew: true,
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
    title: 'スネークゲーム',
    description:
      'スネークを操作してエサを食べよう！壁や自分にぶつからないように！',
    thumbnail: '/images/games/snake-thumbnail.webp',
    isNew: false,
  },
  {
    id: 'typing',
    title: 'タイピングゲーム',
    description:
      'タイピング速度を測定！日本語・英語・プログラミング用語モード搭載。',
    thumbnail: '/images/games/typing-thumbnail.webp',
    isNew: false,
  },
  {
    id: 'minesweeper',
    title: 'マインスイーパー',
    description:
      '地雷を避けてすべてのセルを開けよう！初級・中級・上級の3難易度。',
    thumbnail: '/images/games/minesweeper-thumbnail.webp',
    isNew: false,
  },
  {
    id: 'othello',
    title: 'リバーシ（オセロ）',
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
    title: BOOLSHOOT.name.ja,
    description:
      '敵の弾幕を喰って、撃ち返すシューティング。図形を育てて融合させ、2分半後に現れるボスを倒そう！',
    thumbnail: '/images/games/boolshoot-play.webp',
    isNew: true,
    externalUrl:
      `${BOOLSHOOT.url}/?utm_source=adalabtech&utm_medium=games&utm_campaign=games_list`,
  },
];

/** 早見表。操作と特徴は、各ゲームのページに書いてあることだけにする */
const quickGuide = [
  { href: '/games/tetris', name: 'テトリス', solo: '一人用・CPU対戦（3段階）', controls: 'キーボード・タッチ', point: 'ホールド、次のピースの表示、T-Spin、ランキング。キー割り当ても変えられる' },
  { href: '/games/2048-tetris', name: '2048テトリス', solo: '一人用・CPU対戦（3段階）', controls: 'キーボード・タッチ', point: '落ちてくる数字を同じ数字の隣に落として合体。8回合体すると、何とでも合体する★が出る' },
  { href: '/games/typing-tetris', name: 'タイピングテトリス', solo: '一人用・CPU対戦（3段階）', controls: 'キーボード・タッチ', point: '単語を打ち切るとピースが落ち、3語続けると下の段が吹き飛ぶ。日本語（ローマ字）と英語に対応' },
  { href: '/games/2048', name: '2048', solo: '一人用・CPU対戦（3段階）', controls: 'キーボード・スワイプ', point: '3回まで1手戻せる。2048を作ったあとも続けられる' },
  { href: '/games/typing', name: 'タイピングゲーム', solo: '一人用・CPU対戦（3段階）', controls: 'キーボード', point: '日本語・英語・プログラミング用語で、速さ（WPM）と正確さを測る' },
  { href: '/games/snake', name: 'スネークゲーム', solo: '一人用・CPU対戦（3段階）', controls: 'キーボード・スワイプ', point: 'エサを食べて長くなる。長くなるほど速くなる' },
  { href: '/games/minesweeper', name: 'マインスイーパー', solo: '一人用・CPU対戦（3段階）', controls: 'マウス・タッチ', point: '初級・中級・上級。運に頼らず論理だけで解ける盤面を作る（上級はまれに例外あり）' },
  { href: '/games/othello', name: 'リバーシ（オセロ）', solo: 'AI対戦（3段階）', controls: 'マウス・タッチ', point: '「むずかしい」は AI が先読みする' },
];

const cardClassName =
  'card-i group relative flex h-full flex-col overflow-hidden';

export default function GamesPage() {
  return (
    <main id="main-content" className="relative isolate min-h-screen">
      <BreadcrumbStructuredData items={[{ name: 'ゲーム', path: '/games' }]} />
      <ItemListStructuredData
        name="ADA Lab の無料ブラウザゲーム"
        items={games.map((g) => ({ name: g.title, href: g.externalUrl?.split('?')[0] ?? `/games/${g.id}` }))}
      />
      <LabCanvas scene="flask" className="absolute inset-x-0 -top-20 bottom-0 -z-10" />
      <PageHeader eyebrow="Play" en="Games" label={'ゲーム'} sub={'ブラウザですぐ遊べるミニゲーム。テトリス・2048・タイピングなど8タイトルは、CPU 対戦とオンライン対戦にも対応。'} topClassName="pt-8 md:pt-12"
        stage={
          <div className="flex flex-col items-center gap-4">
            <div data-lab-flask className="flex h-[270px] w-full max-w-[300px] items-center justify-center lg:h-[380px] lg:max-w-none">
              {/* 動く背景の準備ができるまでと、描けない端末用のフラスコ */}
              <svg viewBox="-90 -106 180 212" className="lab-fallback h-full w-auto" fill="none" aria-hidden="true">
                <path d="M-59 40H59L79 82c3 10-4 16-14 16H-65c-10 0-17-6-14-16z" fill="hsl(var(--accent-2) / 0.28)" />
                <path d="M-24-98h48M-20-98v56L-79 82c-3 10 4 16 14 16H65c10 0 17-6 14-16L20-42v-56" stroke="hsl(var(--accent))" strokeWidth="2.5" strokeLinecap="round" />
                <g fill="hsl(var(--accent) / 0.5)"><circle cx="-34" cy="76" r="13" /><circle cx="2" cy="70" r="15" /><circle cx="38" cy="78" r="12" /><circle cx="22" cy="48" r="8" /><circle cx="-14" cy="44" r="6" /></g>
              </svg>
            </div>
            <PokeButton className="lab-poke-motion">フラスコを沸かす</PokeButton>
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

        {/* 早見表 */}
        <section data-lab-solid aria-labelledby="quick-guide" className="mt-20">
          <h2 id="quick-guide" className="text-2xl font-semibold">オンライン対戦できる8タイトルの早見表</h2>
          <p className="mt-3 max-w-3xl text-base leading-[1.85] text-muted-foreground">
            どれも無料で、会員登録もインストールもいりません。対戦は、相手を自動で探すか、部屋を作って友達を呼ぶかを選べます。相手がいないときは、どのゲームも3段階の強さの CPU とすぐ対戦できます。
          </p>
          <div className="mt-6 overflow-x-auto rounded-panel border border-border bg-card">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-medium">ゲーム</th>
                  <th scope="col" className="px-4 py-3 font-medium">一人で</th>
                  <th scope="col" className="px-4 py-3 font-medium">対戦</th>
                  <th scope="col" className="px-4 py-3 font-medium">操作</th>
                  <th scope="col" className="px-4 py-3 font-medium">特徴</th>
                </tr>
              </thead>
              <tbody>
                {quickGuide.map((g) => (
                  <tr key={g.href} className="border-b border-border last:border-0">
                    <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">
                      <Link href={g.href} className="transition-colors hover:text-primary">{g.name}</Link>
                    </th>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{g.solo}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <Link href={`${g.href}/battle`} className="underline underline-offset-4 transition-colors hover:text-primary">オンライン対戦</Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{g.controls}</td>
                    <td className="min-w-[17rem] px-4 py-3 leading-relaxed text-muted-foreground">{g.point}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
