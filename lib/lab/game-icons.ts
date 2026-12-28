/** フラスコに入れるゲームの玉の絵。小さなドット絵を、その場で描く */

const COLORS: Record<string, string> = {
  w: '#f4f7ff',
  k: '#0b1022',
  c: '#2bd0dc',
  v: '#9a5cf0',
  g: '#4fd08a',
  r: '#ff6b6b',
  o: '#ffb04a',
  y: '#ffe07a',
  b: '#5b8cff',
  s: '#8a93ad',
};

/** [地の色, 9x9 のドット絵]。「.」は地の色のまま */
const ICONS: [string, string][] = [
  // 2048 Tetris：数字のブロックが落ちる
  ['#c9622c', '......... ...www... .....w... ...www... ...w..... ...www... ......... .yy.yy.yy .yy.yy.yy'],
  // Typing Tetris：キーとブロック
  ['#1d6f86', '......... ..wwwww.. ..wkkkw.. ..wkwkw.. ..wkkkw.. ..wkwkw.. ..wwwww.. ...cc.... ....cc...'],
  // Tetris：T ブロック
  ['#4a2a9c', '......... ......... .vv.vv.vv .vv.vv.vv ......... ....vv... ....vv... ......... .........'],
  // 2048
  ['#d99a2b', '......... .w.w.www. .w.w.w.w. .www.www. ...w.w.w. ...w.www. ......... ......... .........'],
  // Snake
  ['#1c6b45', '......... .ggggg... .....g.r. .ggggg... .g....... .ggggggg. .......g. ...ggggw. .........'],
  // Typing：キーボード
  ['#27408f', '......... ......... wwwwwwwww w.w.w.w.w wwwwwwwww w.w.w.w.w wwwwwwwww w.sssss.w wwwwwwwww'],
  // Minesweeper：旗
  ['#4b5573', '......... ...wr.... ...wrrr.. ...wrrrr. ...wrr... ...w..... ...w..... ..kkk.... .kkkkk...'],
  // Reversi
  ['#117a52', '......... .ww...kk. .ww...kk. ......... ......... .kk...ww. .kk...ww. ......... .........'],
  // PuzzMe：ピース
  ['#8a3fa8', '......... ....yy... .yyyyyy.. .yyyyyyy. ..yyyyyyy .yyyyyyy. .yyyyyy.. .yy..yy.. .........'],
  // 弾幕シューティング（lib/boolshoot.ts）：花の形に返る弾と、機体
  ['#2a0f14', '..o...o.. .o.o.o.o. o...o...o .o..c..o. o..ccc..o .o.c.c.o. o...o...o .o.o.o.o. ..o...o..'],
];

export const GAME_ICONS = ICONS.map(([ground, art]) => (x: CanvasRenderingContext2D, size: number) => {
  x.fillStyle = ground;
  x.fillRect(0, 0, size, size);
  // 玉の丸みで端がゆがむので、絵は中央の6割に置く
  const cell = (size * 0.62) / 9;
  const pad = size * 0.19;
  art.split(' ').forEach((row, j) =>
    [...row].forEach((p, i) => {
      if (p === '.') return;
      x.fillStyle = COLORS[p];
      x.fillRect(pad + i * cell, pad + j * cell, cell + 0.6, cell + 0.6);
    })
  );
});
