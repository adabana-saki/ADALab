/**
 * タイピングテトリスの単語帳（日本語はすべてかなだけ。ローマ字で最後まで打てることはテストで確かめている）。
 *
 * - 段階はレベルで切り替える: 1〜2 は short（3〜4文字）、3〜5 は middle（5〜6文字）、6 以上は long（7文字以上）
 * - 同じ語は一巡するまで出さない（WordDeck）。対戦では2人に同じタネの乱数を渡すので、同じ順番で出る
 */

export type WordTier = 'short' | 'middle' | 'long';

export const JA_WORDS: Record<WordTier, string[]> = {
  short: [
    'あさひ', 'ゆうひ', 'さくら', 'もみじ', 'すすき', 'ひまわり', 'あさがお', 'たんぽぽ', 'つくし', 'どんぐり',
    'りんご', 'みかん', 'ぶどう', 'いちご', 'すいか', 'めろん', 'ばなな', 'れもん', 'すもも', 'やきいも',
    'ごはん', 'おにぎり', 'みそしる', 'たまご', 'うどん', 'ざるそば', 'まきずし', 'てんぷら', 'からあげ', 'おでん',
    'くるま', 'でんしゃ', 'ひこうき', 'ふうせん', 'じてんしゃ', 'ばすてい', 'たくしー', 'えきべん', 'くうこう', 'みなと',
    'つくえ', 'ほうき', 'まくら', 'ふとん', 'かばん', 'さいふ', 'めがね', 'とけい', 'かさたて', 'くつした',
    'ねこじた', 'いぬごや', 'うさぎ', 'きつね', 'たぬき', 'くじら', 'いるか', 'ぱんだ', 'きりん', 'ぞうさん',
    'そらいろ', 'あおぞら', 'ゆうだち', 'こがらし', 'はるかぜ', 'なつやすみ', 'あきばれ', 'ふゆぞら', 'あまぐも', 'ゆきだま',
    'えんぴつ', 'けしごむ', 'のーと', 'ほんだな', 'こくばん', 'きょうしつ', 'としょかん', 'しゅくだい', 'じかんわり', 'きゅうしょく',
    'おまつり', 'はなび', 'ゆかた', 'うちわ', 'ふうりん', 'かきごおり', 'おみこし', 'ぼんおどり', 'きんぎょ', 'わたあめ',
    'てがみ', 'きって', 'しゃしん', 'おんがく', 'がっき', 'ぴあの', 'ぎたー', 'たいこ', 'うたごえ', 'えほん',
  ],
  middle: [
    'おべんとう', 'おにごっこ', 'かくれんぼ', 'なわとび', 'すなあそび', 'しゃぼんだま', 'かみひこうき', 'たからもの', 'ひみつきち', 'ゆうえんち',
    'どうぶつえん', 'すいぞくかん', 'はくぶつかん', 'びじゅつかん', 'こうえんち', 'えいがかん', 'しょうてんがい', 'こんびに', 'すーぱー', 'ぱんやさん',
    'あさごはん', 'ひるごはん', 'ばんごはん', 'おやつじかん', 'はみがき', 'おふろあがり', 'ねぼすけ', 'はやおき', 'ひるやすみ', 'よふかし',
    'かいすいよく', 'きもだめし', 'ゆきがっせん', 'ゆきだるま', 'はつもうで', 'おとしだま', 'ひなまつり', 'こどものひ', 'たなばた', 'おつきみ',
    'てんきよほう', 'たいふう', 'かみなり', 'にじのはし', 'ほしぞら', 'ながれぼし', 'まんげつ', 'みかづき', 'あまのがわ', 'ひのでまえ',
    'ちゅうがっこう', 'しょうがっこう', 'うんどうかい', 'がくげいかい', 'しゅうがくりょこう', 'そつぎょうしき', 'にゅうがくしき', 'せんせい', 'ともだち', 'くらすめいと',
    'ぷろぐらむ', 'こんぴゅーた', 'きーぼーど', 'すまーとふぉん', 'いんたーねっと', 'ぱすわーど', 'だうんろーど', 'あっぷでーと', 'ばっくあっぷ', 'せきゅりてぃ',
    'おりがみ', 'けんだま', 'こままわし', 'たこあげ', 'すごろく', 'はねつき', 'かるたとり', 'ふくわらい', 'あやとり', 'しりとり',
    'おこのみやき', 'たこやき', 'やきそば', 'ちゃわんむし', 'にくじゃが', 'おやこどん', 'かつどん', 'てりやき', 'すきやき', 'しゃぶしゃぶ',
    'ふじさん', 'しんかんせん', 'おんせんがい', 'りょかん', 'おみやげ', 'かんこうち', 'ろてんぶろ', 'まつりばやし', 'ちょうちん', 'かざぐるま',
  ],
  long: [
    'いっしょうけんめい', 'ありがとうございます', 'よろしくおねがいします', 'おつかれさまでした', 'いただきます', 'ごちそうさまでした', 'おはようございます', 'おやすみなさい', 'いってきます', 'おかえりなさい',
    'たいいくのじかん', 'おんがくのじゅぎょう', 'なつやすみのしゅくだい', 'ふゆやすみのよてい', 'はるのえんそく', 'あきのうんどうかい', 'がっこうのかえりみち', 'ほうかごのぶかつ', 'じゅぎょうさんかん', 'せきがえのひ',
    'ほしがきれいなよる', 'あめあがりのにじ', 'ゆきのふるまち', 'さくらなみき', 'もみじがりにいく', 'うみべのさんぽ', 'やまのぼりのあさ', 'ひなたぼっこ', 'こもれびのみち', 'かぜがふくおか',
    'ぷろぐらみんぐ', 'たいぴんぐれんしゅう', 'きーぼーどをうつ', 'てとりすのぶろっく', 'らいんをけす', 'おじゃまぶろっく', 'はいすこあをめざす', 'れんさをつなぐ', 'すぴーどあっぷ', 'げーむおーばー',
    'でんしゃののりかえ', 'しんかんせんのまど', 'ひこうきのつばさ', 'くうこうのろびー', 'えきまえのひろば', 'こうさてんをわたる', 'しんごうがかわる', 'ばすていでまつ', 'みちをたずねる', 'ちずをひろげる',
    'てづくりのけーき', 'やきたてのぱん', 'あったかいすーぷ', 'つめたいむぎちゃ', 'おかあさんのりょうり', 'おとうさんのやすみ', 'おばあちゃんのいえ', 'おじいちゃんのはたけ', 'いとこのたんじょうび', 'かぞくりょこう',
    'としょかんでべんきょう', 'しけんのまえのひ', 'ゆめをかなえる', 'あたらしいちょうせん', 'すこしずつまえへ', 'きょうもがんばる', 'あしたははれる', 'ゆっくりやすもう', 'ふかくしんこきゅう', 'えがおでいこう',
    'こうえんのぶらんこ', 'すべりだいであそぶ', 'すなばのおやま', 'じてんしゃのれんしゅう', 'さかみちをのぼる', 'ゆうやけこやけ', 'からすがなく', 'まちのあかり', 'よぞらのつき', 'ほしにねがいを',
  ],
};

export const EN_WORDS: Record<WordTier, string[]> = {
  short: [
    'cat', 'dog', 'sun', 'sky', 'sea', 'tree', 'book', 'fish', 'bird', 'rain', 'snow', 'wind', 'fire', 'moon', 'star', 'lake',
    'hill', 'road', 'home', 'food', 'milk', 'cake', 'ball', 'game', 'play', 'jump', 'walk', 'talk', 'hand', 'door', 'room', 'desk',
    'time', 'week', 'year', 'hope', 'help', 'work', 'rest', 'song', 'blue', 'gold', 'rock', 'wave', 'leaf', 'seed', 'rose', 'bell',
    'kite', 'ship', 'boat', 'card', 'coin', 'drum', 'lamp', 'mask', 'nest', 'pond', 'ring', 'sand', 'tent', 'wolf', 'yard', 'zero',
  ],
  middle: [
    'apple', 'water', 'bread', 'music', 'happy', 'smile', 'phone', 'table', 'chair', 'window', 'garden', 'flower', 'summer', 'winter',
    'spring', 'autumn', 'bridge', 'river', 'forest', 'island', 'coffee', 'orange', 'banana', 'potato', 'tomato', 'cheese', 'butter',
    'sugar', 'honey', 'paper', 'pencil', 'school', 'friend', 'family', 'dinner', 'planet', 'rocket', 'castle', 'dragon', 'pirate',
    'jungle', 'desert', 'valley', 'canyon', 'harbor', 'meadow', 'puzzle', 'riddle', 'ticket', 'basket', 'candle', 'mirror', 'shadow',
    'silver', 'thunder', 'monkey', 'turtle', 'rabbit', 'parrot', 'lizard',
  ],
  long: [
    'beautiful', 'wonderful', 'important', 'different', 'difficult', 'adventure', 'celebrate', 'chocolate', 'delicious', 'education',
    'experience', 'fantastic', 'happiness', 'incredible', 'knowledge', 'mysterious', 'necessary', 'opportunity', 'photograph',
    'restaurant', 'successful', 'technology', 'temperature', 'understand', 'university', 'vocabulary', 'yesterday', 'atmosphere',
    'basketball', 'comfortable', 'competition', 'communicate', 'conversation', 'development', 'environment', 'imagination',
    'independent', 'information', 'interesting', 'international', 'relationship', 'keyboard', 'algorithm', 'programming',
    'lightning', 'butterfly', 'waterfall', 'telescope', 'microphone', 'strawberry',
  ],
};

export function tierForLevel(level: number): WordTier {
  return level < 3 ? 'short' : level < 6 ? 'middle' : 'long';
}

/**
 * 段階ごとに山札を持ち、一巡するまで同じ語を出さない。
 * 山札が尽きたら混ぜ直すが、直前に出た語が最初に来ないようにする。
 */
export class WordDeck {
  private decks: Partial<Record<WordTier, string[]>> = {};
  private last = '';

  constructor(
    private readonly lists: Record<WordTier, string[]>,
    private readonly random: () => number,
  ) {}

  next(tier: WordTier): string {
    let deck = this.decks[tier];
    if (!deck || deck.length === 0) {
      deck = [...this.lists[tier]];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      if (deck.length > 1 && deck[deck.length - 1] === this.last) {
        [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
      }
      this.decks[tier] = deck;
    }
    const word = deck.pop()!;
    this.last = word;
    return word;
  }
}
