'use client';

import { useState } from 'react';

// 「は」と「な」の変体仮名と、もとの漢字（Unicode の順）
const HA: [string, string][] = [['\u{1B0A6}', '者'], ['\u{1B09E}', '八'], ['\u{1B0A1}', '波'], ['\u{1B0A2}', '盤'], ['\u{1B09F}', '半'], ['\u{1B0A0}', '婆'], ['\u{1B0A3}', '盤'], ['\u{1B0A4}', '破'], ['\u{1B0A5}', '者'], ['\u{1B0A7}', '葉'], ['\u{1B0A8}', '頗']];
const NA: [string, string][] = [['\u{1B080}', '奈'], ['\u{1B084}', '那'], ['\u{1B07E}', '南'], ['\u{1B086}', '難'], ['\u{1B07F}', '名'], ['\u{1B081}', '奈'], ['\u{1B083}', '菜'], ['\u{1B085}', '那'], ['\u{1B082}', '奈']];
const WAYS = HA.length * NA.length; // 11 × 9 = 99。どちらも1つずつ送ると、99通りを1回ずつ通る

type Sample = { sign: string; from?: string; old?: boolean };

const samples: ((way: number) => Sample[])[] = [
  () => [{ sign: '波' }, { sign: '奈' }],
  () => [{ sign: '\u{1B0A1}', from: '波', old: true }, { sign: '\u{1B080}', from: '奈', old: true }],
  (way) => [HA[way % HA.length], NA[way % NA.length]].map(([sign, from]) => ({ sign, from, old: true })),
  () => [{ sign: 'は' }, { sign: 'な' }],
  () => [{ sign: 'は' }, { sign: 'な' }],
];

const words = {
  ja: {
    title: 'くずし字ってなに？',
    lead: '筆で続けて書いて、形がくずれた字のことです。昔の人は、本も手紙もこの字で読み書きしていました。「はな」という言葉で、1300年の変わり方を見てみましょう。',
    from: 'もとは',
    another: (n: number) => `ほかの書き方を見る（${n} / ${WAYS}）`,
    next: '次の時代へ',
    shown: (age: string) => `${age}のころの「はな」`,
    ages: [
      { name: '奈良', title: '漢字で、音だけ書いた', text: 'まだ、ひらがながないころ。漢字の音を借りて、花を「波奈」と書きました。『万葉集』の書き方です。' },
      { name: '平安', title: 'くずれて、ひらがなになった', text: '漢字を速く書くうちに、形がくずれて丸くなりました。「波」は「は」に、「奈」は「な」に。ひらがなの始まりです。' },
      { name: '江戸', title: '1つの音に、いくつもの字', text: 'どの字で書くかは、書く人しだい。このアプリの字だけでも「は」は11字、「な」は9字あります。「はな」の書き方は99通りです。' },
      { name: '明治', title: '1つの音に、1つの字', text: '1900年、小学校で教えるひらがなが、1つの音に1字と決まりました。選ばれなかった字は、だんだん見なくなります。いまは「変体仮名」と呼ばれています。' },
      { name: 'いま', title: '町と、古い本に残っている', text: 'そば屋ののれんや箸袋には、いまも昔の字が残っています。くずし字の本や手紙もたくさんありますが、きちんと読める人は全国で数千人ほどと推定されています。' },
    ],
    source: '人数は国立情報学研究所の発表（2019年）から',
  },
  en: {
    title: 'What is kuzushiji?',
    lead: 'It is cursive Japanese, written so quickly with a brush that the shapes flow and break down. People once read books and wrote letters in it. Follow one word, hana (flower), through 1,300 years.',
    from: 'From',
    another: (n: number) => `Another way to write it (${n} of ${WAYS})`,
    next: 'Next age',
    shown: (age: string) => `“Hana” in the ${age} period`,
    ages: [
      { name: 'Nara', title: 'Kanji, used only for sound', text: 'Before hiragana existed, people borrowed the sounds of kanji and wrote hana as 波奈. This is how the Man’yoshu poems were written.' },
      { name: 'Heian', title: 'Worn down into hiragana', text: 'Written fast, the kanji grew round and simple. 波 became は and 奈 became な. This is where hiragana began.' },
      { name: 'Edo', title: 'Many letters for one sound', text: 'Which letter to use was up to the writer. This app alone has 11 for “ha” and 9 for “na”, so there are 99 ways to write “hana”.' },
      { name: 'Meiji', title: 'One letter for each sound', text: 'In 1900, schools settled on a single hiragana for each sound. The letters left out slowly fell out of use. Today they are called hentaigana.' },
      { name: 'Now', title: 'Still in town and in old books', text: 'Soba shop curtains and chopstick sleeves still carry the old letters. Countless old books and letters survive too, but only a few thousand people are thought to read them well.' },
    ],
    source: 'Number of readers: National Institute of Informatics, 2019',
  },
};

/** くずし字を知らない人のための、さわって読む歴史。同じ「はな」が、時代ごとの字に替わる。 */
export function Story({ language }: { language: 'ja' | 'en' }) {
  const [age, setAge] = useState(0);
  const [way, setWay] = useState(0);
  const t = words[language];
  const now = t.ages[age];

  return (
    <section className="mb-16">
      <style>{`
        @font-face{font-family:'Story Old';src:url(/images/works/kuzushiji/story-old.woff2) format('woff2');font-display:block}
        @font-face{font-family:'Story Brush';src:url(/images/works/kuzushiji/story-brush.woff2) format('woff2');font-display:block}
      `}</style>
      <h2 className="text-xl font-semibold mb-2">{t.title}</h2>
      <p className="text-[15px] leading-[1.9] text-muted-foreground mb-6 max-w-2xl">{t.lead}</p>
      <div className="card-i overflow-hidden">
        <div className="grid grid-cols-5 border-b border-border">
          {t.ages.map((a, i) => (
            <button
              key={a.name}
              type="button"
              aria-pressed={i === age}
              onClick={() => setAge(i)}
              className={`h-12 text-sm font-semibold transition-colors focus-visible:-outline-offset-2 ${i === age ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-surface-2 hover:text-foreground'}`}
            >
              {a.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[116px_1fr] gap-5 p-5 md:grid-cols-[200px_1fr] md:gap-10 md:p-8">
          {/* 短冊。字は上から下へ */}
          <div role="img" aria-label={t.shown(now.name)} className="flex h-[290px] flex-col items-center justify-center gap-3 self-start rounded-[4px] bg-[#F6E7CA] text-[#231F1B] md:h-[340px]">
            {samples[age](way).map((s, i) => (
              <span key={i} className="flex flex-col items-center">
                <span className="text-[76px] leading-[1.15] md:text-[100px]" style={{ fontFamily: s.old ? "'Story Old'" : "'Story Brush', serif" }}>
                  {s.sign}
                </span>
                {s.from && (
                  <span className="text-[13px] leading-snug">
                    {t.from} {s.from}
                  </span>
                )}
              </span>
            ))}
          </div>
          <div className="flex flex-col">
            <div aria-live="polite">
              <h3 className="mb-2 text-lg font-semibold leading-snug">{now.title}</h3>
              <p className="text-sm leading-[1.9] text-muted-foreground">{now.text}</p>
              {age === 4 && <p className="mt-2 text-[13px] leading-[1.7] text-muted-foreground">{t.source}</p>}
            </div>
            <div className="mt-auto flex flex-wrap gap-2 pt-5">
              {age === 2 && (
                <button type="button" className="btn !h-auto min-h-10 py-2 tnum" onClick={() => setWay((way + 1) % WAYS)}>
                  {t.another(way + 1)}
                </button>
              )}
              {age < 4 && (
                <button type="button" className="btn" onClick={() => setAge(age + 1)}>
                  {t.next}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
