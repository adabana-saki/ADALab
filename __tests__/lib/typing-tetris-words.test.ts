import { describe, expect, it } from 'vitest';
import { EN_WORDS, JA_WORDS, WordDeck, tierForLevel, type WordTier } from '@/lib/typing-tetris-words';
import { getFirstRomajiPattern, matchPartialRomaji } from '@/lib/romaji-converter';
import { isKanaOnly } from '@/lib/typing-engine';
import { createSeededRandom } from '@/lib/seededRandom';

const TIERS: WordTier[] = ['short', 'middle', 'long'];

describe('タイピングテトリスの単語帳', () => {
  it('日本語はすべてかなだけで、表示したローマ字で最後まで打てる', () => {
    for (const t of TIERS) {
      for (const w of JA_WORDS[t]) {
        expect(isKanaOnly(w), w).toBe(true);
        const romaji = getFirstRomajiPattern(w);
        expect(romaji.length, w).toBeGreaterThan(0);
        expect(matchPartialRomaji(w, romaji).isComplete, `${w} → ${romaji}`).toBe(true);
      }
    }
  });

  it('段階ごとに十分な数があり、重複がない', () => {
    for (const lists of [JA_WORDS, EN_WORDS]) {
      for (const t of TIERS) {
        expect(lists[t].length).toBeGreaterThanOrEqual(50);
        expect(new Set(lists[t]).size).toBe(lists[t].length);
      }
    }
  });

  it('段階が上がるほど長い。1文字・2文字の語は出ない', () => {
    const avg = (xs: string[]) => xs.reduce((a, w) => a + w.length, 0) / xs.length;
    expect(Math.min(...JA_WORDS.short.map((w) => w.length))).toBeGreaterThanOrEqual(3);
    expect(avg(JA_WORDS.short)).toBeGreaterThanOrEqual(3.5);
    expect(avg(JA_WORDS.middle)).toBeGreaterThan(avg(JA_WORDS.short) + 1);
    expect(avg(JA_WORDS.long)).toBeGreaterThan(avg(JA_WORDS.middle) + 2);
    expect(avg(EN_WORDS.long)).toBeGreaterThan(avg(EN_WORDS.middle));
  });

  it('一巡するまで同じ語は出ない。続けて同じ語も出ない', () => {
    const deck = new WordDeck(JA_WORDS, createSeededRandom(42).next.bind(createSeededRandom(42)));
    const n = JA_WORDS.short.length;
    const first = Array.from({ length: n }, () => deck.next('short'));
    expect(new Set(first).size).toBe(n);
    let prev = first[n - 1];
    for (let i = 0; i < n * 3; i++) {
      const w = deck.next('short');
      expect(w).not.toBe(prev);
      prev = w;
    }
  });

  it('同じタネなら同じ順番（対戦で2人に同じ単語が出る）', () => {
    const r1 = createSeededRandom(7);
    const r2 = createSeededRandom(7);
    const a = new WordDeck(JA_WORDS, () => r1.next());
    const b = new WordDeck(JA_WORDS, () => r2.next());
    const seq = (d: WordDeck) => Array.from({ length: 30 }, (_, i) => d.next(tierForLevel(1 + Math.floor(i / 10) * 3)));
    expect(seq(a)).toEqual(seq(b));
  });
});
