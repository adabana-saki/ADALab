import { Metadata } from 'next';
import Link from 'next/link';
import { TetrisGame } from '@/components/games/TetrisGame';
import { GameStructuredData } from '@/components/games/GameStructuredData';
import { SITE_CONFIG } from '@/lib/constants';
import { GamePageHeader } from '@/components/games/GamePageHeader';
import { ArcadeGuide } from '@/components/games/arcade/ArcadeGuide';
import { TETRIS_GUIDE } from '@/lib/arcade-guides';

export const metadata: Metadata = {
  title: 'テトリス｜ブラウザで無料・登録なし【CPU・オンライン対戦】',
  description:
    'ブラウザを開くだけで遊べる無料のテトリス。登録もダウンロードもいりません。エンドレス・40ライン・2分の3モードに、強さを選べる CPU 対戦と、友達とのオンライン対戦。パソコンでもスマホでも。',
  keywords: ['テトリス', 'Tetris', 'テトリス ブラウザ', 'テトリス web', 'ブラウザゲーム', '無料', 'パズルゲーム', 'ADA Lab'],
  alternates: {
    canonical: `${SITE_CONFIG.url}/games/tetris`,
  },
  openGraph: {
    title: 'テトリス｜ブラウザで無料・登録なし【CPU・オンライン対戦】',
    description: 'ブラウザを開くだけで遊べる無料のテトリス。登録もダウンロードもいりません。エンドレス・40ライン・2分の3モードに、強さを選べる CPU 対戦と、友達とのオンライン対戦。パソコンでもスマホでも。',
    url: `${SITE_CONFIG.url}/games/tetris`,
    images: ['/images/games/tetris-thumbnail.png'],
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'テトリス｜ブラウザで無料・登録なし【CPU・オンライン対戦】',
    description: 'ブラウザを開くだけで遊べる無料のテトリス。登録もダウンロードもいりません。エンドレス・40ライン・2分の3モードに、強さを選べる CPU 対戦と、友達とのオンライン対戦。パソコンでもスマホでも。',
    images: ['/images/games/tetris-thumbnail.png'],
  },
};

const MODES = [
  { name: 'エンドレス', body: 'ゲームオーバーになるまで続けて、点数を競います。10ライン消すごとにレベルが上がり、落ちるのが速くなります。' },
  { name: 'スプリント', body: '40ラインを消すまでの速さを競います。' },
  { name: 'タイムアタック', body: '2分間で、どれだけ点数を取れるかを競います。' },
  { name: 'オンライン対戦', body: '相手を自動で探すか、部屋を作って6文字のルームコードを友達に送ると始められます。登録はいりません。' },
  { name: 'CPU 対戦', body: '相手がいなくても、よわい・ふつう・つよいの3段階の CPU とすぐ対戦できます。ルールはオンライン対戦と同じで、ニックネームもいりません。' },
];

const CONTROLS = [
  { action: '左右に動かす', pc: '← →', touch: '左右にスワイプ / 下のボタン' },
  { action: '回転', pc: '↑ または X（右回り）、Z（左回り）', touch: '盤面をタップ / 下のボタン' },
  { action: 'ゆっくり落とす', pc: '↓', touch: '下のボタン' },
  { action: '一気に落とす', pc: 'スペース', touch: '下にスワイプ / 下のボタン' },
  { action: 'ホールド', pc: 'C または Shift', touch: '下のボタン' },
  { action: 'ポーズ', pc: 'P', touch: '画面のボタン' },
];

export default function TetrisPage() {
  return (
    <>
      <GameStructuredData
        name="テトリス"
        description="ブラウザを開くだけで遊べる無料のテトリス。登録もダウンロードもいりません。エンドレス・40ライン・2分の3モードに、強さを選べる CPU 対戦と、友達とのオンライン対戦。パソコンでもスマホでも。"
        url={`${SITE_CONFIG.url}/games/tetris`}
        image={`${SITE_CONFIG.url}/images/games/tetris-thumbnail.webp`}
        genre={['Puzzle', 'Arcade']}
        applicationCategory="Game"
      />
      <main id="main-content" className="min-h-screen">
      <div className="container mx-auto px-4 py-4">
        <GamePageHeader
          title="テトリス"
          description="クラシックなテトリスをブラウザで。ブロックを回転させてラインを消そう！"
          page="tetris"
          battleHref="/games/tetris/battle"
          cpu
        />

        {/* ゲーム本体 */}
        <div className="flex justify-center">
          <TetrisGame />
        </div>

        {/* ゲーム情報 */}
        <div className="max-w-2xl mx-auto mt-12 grid gap-6 md:grid-cols-2">
          <div className="bg-card border border-border rounded-panel p-6">
            <h2 className="font-semibold mb-3">遊び方</h2>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• ブロックを左右に動かして配置</li>
              <li>• 横一列を揃えるとラインが消える</li>
              <li>• 一度に多くのラインを消すと高得点</li>
              <li>• ブロックが画面上部に達するとゲームオーバー</li>
            </ul>
          </div>
          <div className="bg-card border border-border rounded-panel p-6">
            <h2 className="font-semibold mb-3">スコアリング</h2>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• 1ライン: 100点</li>
              <li>• 2ライン: 300点</li>
              <li>• 3ライン: 500点</li>
              <li>• 4ライン (テトリス): 800点</li>
            </ul>
          </div>
        </div>

        <section className="mx-auto mt-10 max-w-2xl space-y-8">
          <div>
            <h2 className="text-xl font-semibold">3つのモードと、CPU・オンライン対戦</h2>
            <dl className="mt-4 border-b border-border text-sm leading-[1.8]">
              {MODES.map((m) => (
                <div key={m.name} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="font-semibold">{m.name}</dt>
                  <dd className="text-muted-foreground">{m.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-xl font-semibold">操作方法</h2>
            <div className="mt-4 overflow-x-auto rounded-panel border border-border bg-card">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th scope="col" className="px-4 py-3 font-medium">動き</th>
                    <th scope="col" className="px-4 py-3 font-medium">パソコン</th>
                    <th scope="col" className="px-4 py-3 font-medium">スマホ</th>
                  </tr>
                </thead>
                <tbody>
                  {CONTROLS.map((c) => (
                    <tr key={c.action} className="border-b border-border last:border-0">
                      <th scope="row" className="px-4 py-3 font-semibold">{c.action}</th>
                      <td className="px-4 py-3 text-muted-foreground">{c.pc}</td>
                      <td className="px-4 py-3 text-muted-foreground">{c.touch}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm leading-[1.8] text-muted-foreground">パソコンのキーは、設定で好きなキーに変えられます（ゴーストの切り替えを除く）。</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold">作り方の記事</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-[1.8] text-muted-foreground marker:text-primary">
              <li><Link href="/blog/tetris-srs-rotation-wall-kick" className="underline underline-offset-4 hover:text-primary">回転と壁蹴り（SRS）の仕組み</Link></li>
              <li><Link href="/blog/tetris-7bag-algorithm-and-random-sync" className="underline underline-offset-4 hover:text-primary">ピースの順番を決める 7-bag と、対戦での同期</Link></li>
            </ul>
          </div>
        </section>

        <ArcadeGuide name="テトリス" guide={TETRIS_GUIDE} />
      </div>
    </main>
    </>
  );
}
