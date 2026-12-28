import { BOOLSHOOT } from '@/lib/boolshoot';

// 製品一覧（/products）と各製品ページに出す画面の画像。
// 実際の画面か、文字が正しく出る図だけを使う（AI で描いた画面は使わない）。
export interface ProductShot {
  src: string;
  width: number;
  height: number;
  alt: { ja: string; en: string };
  caption: { ja: string; en: string };
  /** 図の中の文字が日本語だけのもの。英語表示では出さない */
  jaOnly?: boolean;
}

interface ProductImages {
  /** 製品一覧の画像 */
  cover: ProductShot;
  /** 製品ページの画像 */
  shots: ProductShot[];
}

const nanashinokoeCover: ProductShot = {
  src: '/images/works/cover-nanashinokoe.webp',
  width: 1280,
  height: 800,
  alt: {
    ja: 'ナナシノコエの PC とスマホの画面。「名前を出さずに、少しだけ話す」の見出しと「はじめる」ボタン',
    en: 'Nanashinokoe on desktop and phone, with a single start button',
  },
  caption: { ja: 'PC でもスマホでも、ブラウザだけで使える', en: 'Runs in the browser on desktop and phone' },
};

const shieldStore: ProductShot = {
  src: '/images/works/shield-store.webp',
  width: 1280,
  height: 800,
  alt: {
    ja: '拡張機能 adalab shield の画面。タイマーの残り時間と、ブロックするサイトの一覧',
    en: 'The adalab shield popup with the timer and the list of blocked sites',
  },
  caption: { ja: 'タイマーと連動して、集中中だけサイトを止める', en: 'Blocks sites only while the focus timer runs' },
};

const sumioPanel: ProductShot = {
  src: '/images/works/sumio-sidepanel.webp',
  width: 1340,
  height: 859,
  alt: {
    ja: '記事を開いたまま、右のサイドパネルで Sumio が要点を箇条書きにしている画面',
    en: 'Sumio listing the key points of an article in the browser side panel',
  },
  caption: { ja: 'ページを見ながら、横のパネルで要約を読める（画面は簡易要約）', en: 'Read the summary next to the page (basic summary shown)' },
};

const remWorkflow: ProductShot = {
  src: '/images/works/rembot-workflow.webp',
  width: 1280,
  height: 800,
  alt: {
    ja: 'Rem Bot の管理画面のワークフローエディタ。ブロックをつないで毎日のチェックインを自動化している',
    en: 'The Rem Bot workflow editor with connected blocks that automate a daily check-in',
  },
  caption: { ja: 'ブロックをつないで自動化を組める管理画面（見本のデータ）', en: 'Build automations by connecting blocks (sample data)' },
};

const naviConcept: ProductShot = {
  src: '/images/works/fig-navi.svg',
  width: 560,
  height: 350,
  alt: {
    ja: 'Navi の使い方の図。スマホの画面下部のトラックパッドを親指でなぞると、画面上のカーソルが動く',
    en: 'Diagram of Navi: sliding a thumb on the trackpad at the bottom moves a cursor on the screen',
  },
  caption: { ja: '使い方のイメージ図', en: 'How it works (labels in Japanese)' },
};

const potsuCover: ProductShot = {
  src: '/images/works/cover-potsu.webp',
  width: 1280,
  height: 800,
  alt: {
    ja: 'ポツの3つの画面。文字を灯す練習、灯した文字が光る夜の木、ロボットのポツとの交信',
    en: 'Three Potsu screens: lighting a letter, the night tree of learned letters, and talking to the robot',
  },
  caption: { ja: '練習・夜の木・ポツとの交信の画面', en: 'Practice, the night tree and talking to Potsu' },
};

const kuzushijiCover: ProductShot = {
  src: '/images/works/cover-kuzushiji.webp',
  width: 1280,
  height: 800,
  alt: {
    ja: 'くずし字ののれんと、くずし字ドリルの3つの画面。江戸時代の本の写真を読む問題、指で書いた字の採点、変体仮名の表',
    en: 'A shop curtain in old letters above three Kuzushiji Drill screens: reading a photo, scored writing, and the hentaigana chart',
  },
  caption: { ja: '読む・書く・調べるの画面', en: 'Reading, writing and looking up' },
};

const qraftCover: ProductShot = {
  src: '/images/works/cover-qraft.webp',
  width: 1280,
  height: 800,
  alt: {
    ja: 'QRaft の3つの画面。ホーム、Wi-Fi の QR を作ったところ、あやしい URL の警告',
    en: 'Three QRaft screens: home, a Wi-Fi QR code, and a warning for a suspicious link',
  },
  caption: { ja: '読み取り・作成・安全チェックの画面', en: 'Scan, create and safety check' },
};

export const productShots: Record<string, ProductImages> = {
  adalabstudy: {
    cover: {
      src: '/images/works/cover-adalab-focus.webp',
      width: 1280,
      height: 800,
      alt: {
        ja: 'adalab focus の PC のトップ画面と、スマホのポモドーロ画面',
        en: 'adalab focus on desktop, and the Pomodoro timer on a phone',
      },
      caption: { ja: 'PC のトップ画面と、スマホのポモドーロ', en: 'Desktop top page and phone timer' },
    },
    shots: [],
  },
  'adalab-shield': {
    cover: shieldStore,
    shots: [
      shieldStore,
      {
        src: '/images/works/fig-focus-block.svg',
        width: 560,
        height: 322,
        alt: {
          ja: 'JavaScript で消す方式はページが一瞬見え、declarativeNetRequest はページを読み込む前に止まることを比べた図',
          en: 'Comparison of hiding a page after it loads and stopping it before it loads',
        },
        caption: { ja: 'ページを読み込む前に止めるので、一瞬も見えない', en: 'Stopped before the page loads' },
        jaOnly: true,
      },
    ],
  },
  nanashinokoe: {
    cover: nanashinokoeCover,
    shots: [
      nanashinokoeCover,
      {
        src: '/images/works/fig-nanashinokoe-extend.svg',
        width: 560,
        height: 386,
        alt: {
          ja: '会話の流れ図。2人とも延長を押したときだけ名前・ID・年代が見え、押さなければ何も見えないまま終わる',
          en: 'Flow of a conversation: names show only if both people extend',
        },
        caption: { ja: '通話は、2人とも延長したときだけお互いが見える', en: 'Names show only if both extend' },
        jaOnly: true,
      },
    ],
  },
  sumio: {
    cover: sumioPanel,
    shots: [
      sumioPanel,
      {
        src: '/images/works/fig-sumio-fallback.svg',
        width: 560,
        height: 386,
        alt: {
          ja: '内蔵 AI が使える PC では内蔵 AI で要約し、使えない PC では簡易要約に切り替えて理由と直し方を案内する図',
          en: 'Uses the built-in AI when available, otherwise switches to a basic summary',
        },
        caption: { ja: '内蔵 AI が使えない PC でも止まらない', en: 'Works without the built-in AI too' },
        jaOnly: true,
      },
    ],
  },
  rem: { cover: remWorkflow, shots: [remWorkflow] },
  navi: { cover: naviConcept, shots: [naviConcept] },
  // 製品ページは縦長の画面を並べるので、page.tsx の中で出す
  potsu: { cover: potsuCover, shots: [] },
  kuzushiji: { cover: kuzushijiCover, shots: [] },
  qraft: {
    cover: qraftCover,
    shots: [
      qraftCover,
      {
        src: '/images/works/fig-qraft-verify.svg',
        width: 560,
        height: 306,
        alt: {
          ja: 'QR を作った直後に端末の中で読み直し、中身が入力と同じなら「読み取り確認済み」と表示する流れの図',
          en: 'A new QR code is read back on the device and marked as verified when it matches',
        },
        caption: { ja: '作ったその場で読み直して確かめる', en: 'Read back right after it is made' },
        jaOnly: true,
      },
    ],
  },
  puzzme: {
    cover: {
      src: '/images/games/puzzme-thumbnail.webp',
      width: 800,
      height: 450,
      alt: { ja: 'PuzzMe のパズルの画面', en: 'A puzzle in PuzzMe' },
      caption: { ja: '写真をパズルにして遊べる', en: 'Turn photos into puzzles' },
    },
    shots: [],
  },
  konosakiwana: {
    cover: {
      src: '/images/games/konosakiwana-thumbnail.webp',
      width: 800,
      height: 500,
      alt: { ja: 'この先ワナありの部屋で、岩の罠にはね飛ばされた場面', en: 'A player knocked away by a rock trap in この先ワナあり' },
      caption: { ja: '罠だらけの部屋から脱出する', en: 'Escape rooms full of traps' },
    },
    shots: [
      {
        src: '/images/works/wana-cloud.webp',
        width: 1120,
        height: 630,
        alt: { ja: '「安全確認済みの通路」という看板の部屋で、落ちてきた雲につぶされ、「雲の落下に注意　先ほど設置しました」の標識が立った場面', en: 'Crushed by a falling cloud in a room signed as safety-checked' },
        caption: { ja: '安全は、確認済みです', en: 'The corridor has been safety-checked' },
      },
      {
        src: '/images/works/wana-goal.webp',
        width: 1120,
        height: 630,
        alt: { ja: '「この出口は安全です」という看板の部屋で、出口が爆発した場面', en: 'The goal explodes in a room whose sign says the exit is safe' },
        caption: { ja: '出口の看板も、信じない', en: 'Do not trust the exit either' },
      },
      {
        src: '/images/works/wana-make.webp',
        width: 1120,
        height: 630,
        alt: { ja: '部屋を作る画面。雲が落ちてくる道すじを矢印で決めている', en: 'The room editor, with an arrow showing where a cloud will fall' },
        caption: { ja: '部屋を作る画面。雲も罠になる', en: 'The room editor, where even a cloud can be a trap' },
      },
    ],
  },
  boolshoot: {
    cover: {
      src: '/images/games/boolshoot-play.webp',
      width: 1280,
      height: 800,
      alt: { ja: `${BOOLSHOOT.name.ja}のプレイ画面。吸った弾を花の形にして撃ち返し、画面の上にはボスがいる`, en: `${BOOLSHOOT.name.en} gameplay: absorbed bullets fired back as a flower while the boss streams bullets from above` },
      caption: BOOLSHOOT.tagline,
    },
    shots: [],
  },
  'commit-toybox': {
    cover: {
      src: '/images/works/cover-commit-toybox.webp',
      width: 1280,
      height: 800,
      alt: {
        ja: 'commit-toybox の開発者トレカ3枚と、リバーシ・コミット天気図・夜の街の絵（見本のデータ）',
        en: 'Three commit-toybox trading cards above reversi, a commit weather map and a night city (sample data)',
      },
      caption: { ja: 'トレカと、プロフィールに置けるおもちゃ（見本のデータ）', en: 'Trading cards and toys for a profile (sample data)' },
    },
    shots: [],
  },
  commitfolk: {
    cover: {
      src: '/images/works/cover-commitfolk.webp',
      width: 1280,
      height: 800,
      alt: {
        ja: 'commitfolk の見本。編み物やタイルなど世界の手仕事で描いた HELLO WORLD の文字と、1年分の GitHub の草',
        en: 'commitfolk sample: HELLO WORLD and a year of GitHub activity drawn in crafts such as knitting and tiles',
      },
      caption: { ja: '1年分の草を、9つの手仕事で分けて描く（見本のデータ）', en: 'One year shared by nine crafts (sample data)' },
    },
    shots: [],
  },
};
