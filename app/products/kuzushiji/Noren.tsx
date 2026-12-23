'use client';

import { useState } from 'react';
import { glyphs } from './glyphs';

// アプリのアイコンと同じ色
const CLOTH = '#1E4D6C';
const SLIT = '#173D57';
const WOOD = '#7D4A21';
const CREAM = '#F6E7CA';
const INK = '#231F1B';

const panels = [
  { d: glyphs.nama, kana: 'き', voiced: false, from: { ja: '生', en: '生 “ki”' } },
  { d: glyphs.so, kana: 'そ', voiced: false, from: { ja: '楚', en: '楚 “so”' } },
  { d: glyphs.ha, kana: 'ば', voiced: true, from: { ja: '者＋゛', en: '者 with ゛ “ba”' } },
];

const words = {
  ja: {
    ask: 'このお店ののれん、読めますか？',
    hint: '布をさわると、読みが出ます。',
    done: '「きそば」。そば屋ののれんで、いまも使われている字です。',
    panel: (n: number, open: string | null) => (open ? `のれんの${n}文字め。読みは「${open}」` : `のれんの${n}文字め。読みを見る`),
    from: 'もとは',
  },
  en: {
    ask: 'Can you read this shop curtain?',
    hint: 'Touch a cloth to see how it reads.',
    done: 'It says “kisoba”: buckwheat noodles. Soba shops in Japan still use these letters.',
    panel: (n: number, open: string | null) => (open ? `Letter ${n} on the curtain. It reads “${open}”` : `Letter ${n} on the curtain. Show how it reads`),
    from: 'From',
  },
};

/** そば屋ののれん「生楚者゛」。布をさわると、くずし字がいまのひらがなに替わる。 */
export function Noren({ language }: { language: 'ja' | 'en' }) {
  const [open, setOpen] = useState([false, false, false]);
  const t = words[language];
  const all = open.every(Boolean);

  return (
    <div>
      <p className="mb-4 text-lg font-semibold md:text-xl">{t.ask}</p>
      <div className="relative overflow-hidden rounded-md" style={{ background: CREAM }}>
        <div className="relative z-10 h-4 md:h-6" style={{ background: WOOD }} />
        <div className="relative z-10 flex" style={{ perspective: 900 }}>
          {panels.map((p, i) => (
            <button
              key={p.kana}
              type="button"
              aria-label={t.panel(i + 1, open[i] ? p.kana : null)}
              aria-pressed={open[i]}
              onClick={() => setOpen((was) => was.map((v, n) => (n === i ? !v : v)))}
              className="group relative h-[200px] flex-1 origin-top text-white transition-transform duration-300 ease-out hover:[transform:rotateX(-7deg)] focus-visible:-outline-offset-8 focus-visible:outline-white active:[transform:rotateX(-14deg)] md:h-[290px]"
              style={{ background: CLOTH, borderRadius: '0 0 50% 50% / 0 0 14px 14px', boxShadow: i ? `inset 3px 0 0 ${SLIT}` : undefined }}
            >
              <span className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${open[i] ? 'opacity-0' : 'opacity-100'}`}>
                <svg viewBox="0 0 200 200" aria-hidden="true" className="w-[72%] max-w-[190px]">
                  <path d={p.d} fill="#FFFDF6" />
                  {p.voiced && <path d="M168 28q7 8 11 18M184 20q7 8 11 18" fill="none" stroke="#FFFDF6" strokeWidth="7" strokeLinecap="round" />}
                </svg>
              </span>
              <span aria-hidden="true" className={`absolute inset-0 flex flex-col items-center justify-center gap-3 transition-opacity duration-200 ${open[i] ? 'opacity-100' : 'opacity-0'}`}>
                <span className="text-[64px] font-semibold leading-none md:text-[96px]">{p.kana}</span>
                <span className="text-[13px] leading-snug md:text-sm">
                  {t.from} {p.from[language]}
                </span>
              </span>
            </button>
          ))}
        </div>
        {/* アプリの案内役「ジワ」。3文字とも読むと、のれんの下から出てくる */}
        <div className="relative h-[92px] md:h-[108px]">
          <svg
            viewBox="10 5 100 104"
            aria-hidden="true"
            className={`absolute left-1/2 top-0 w-[84px] -translate-x-1/2 transition-transform duration-500 ease-out md:w-[100px] ${all ? 'translate-y-0' : '-translate-y-[46%]'}`}
          >
            <path fill={INK} d="M58 13C70 8 79 16 88 21C99 26 101 36 100 45C99 53 106 60 102 69C98 78 90 77 85 83C80 89 79 98 69 97C63 96 62 90 57 90C52 90 52 101 47 104C42 107 38 102 39 95C40 89 35 85 28 82C18 78 15 69 19 60C22 53 17 45 21 36C25 27 36 28 42 23C47 18 51 16 58 13Z" />
            <circle cx="43" cy="52" r="12.5" fill="#fff" />
            <circle cx="77" cy="52" r="12.5" fill="#fff" />
            <circle cx="44.5" cy="52" r="6" fill={INK} />
            <circle cx="78.5" cy="52" r="6" fill={INK} />
            <path d="M53 69C57 75 63 75 67 69" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <p aria-live="polite" className="mt-3 min-h-[2lh] text-sm leading-[1.8] text-muted-foreground sm:min-h-[1lh]">
        {all ? t.done : t.hint}
      </p>
    </div>
  );
}
