'use client';

import { useState } from 'react';

const questions = [
  {
    photo: 'b305716',
    others: ['a305703', 'd305733', 'e305746'],
    choices: ['え', 'し', 'ん', 'ち'],
    answer: 'し',
    why: { ja: '「志す」の志。下の心が波になった形です。', en: 'It comes from 志 (will). The 心 at the bottom has turned into a wave.' },
  },
  {
    photo: 'c306e20',
    others: ['b306e11', 'd306e35', 'f306e56'],
    choices: ['け', 'ひ', 'は', 'の'],
    answer: 'の',
    why: { ja: '「能力」の能。右が上へはねた形です。', en: 'It comes from 能 (ability), with its right side flicked upward.' },
  },
  {
    photo: 'f307553',
    others: ['e307543', 'e307544', 'f307556'],
    choices: ['ふ', 'ぬ', 'ね', 'め'],
    answer: 'ふ',
    why: { ja: '「婦人」の婦。天ぷら屋の看板の「ぷ」もこの字です。', en: 'It comes from 婦 (woman). Tempura shops still write their “pu” with it.' },
  },
];

const words = {
  ja: {
    count: (n: number) => `${n} / ${questions.length}問め`,
    ask: 'なんて読む？',
    alt: '江戸時代の本から切り抜いた、くずし字の写真',
    right: (a: string) => `正解。「${a}」です。`,
    wrong: (a: string) => `これは「${a}」です。`,
    others: 'ほかの場所では、こう書かれています。',
    next: '次の字へ',
    again: 'もう一度',
  },
  en: {
    count: (n: number) => `${n} of ${questions.length}`,
    ask: 'Which kana is this?',
    alt: 'Photo of an old letter cut from an Edo-period book',
    right: (a: string) => `Right, it is ${a}.`,
    wrong: (a: string) => `This one is ${a}.`,
    others: 'The same letter written elsewhere:',
    next: 'Next letter',
    again: 'Start over',
  },
};

const src = (name: string) => `/images/works/kuzushiji/old-${name}.webp`;

/** アプリの「本物の字」と同じ、写真を見て読みを選ぶ問題を3問だけ。 */
export function OldLetters({ language }: { language: 'ja' | 'en' }) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const t = words[language];
  const q = questions[at];

  return (
    <div className="card-i grid gap-6 p-6 md:grid-cols-[220px_1fr] md:gap-8">
      <div className="flex h-[220px] items-center justify-center rounded-md bg-[#F6E7CA]">
        {/* 小さい写真なので、最適化を通さずそのまま出す */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(q.photo)} alt={t.alt} className="!h-[150px] w-auto rounded-[4px]" />
      </div>
      <div>
        <p className="text-[13px] text-muted-foreground tnum">{t.count(at + 1)}</p>
        <h3 className="mb-4 text-lg font-semibold">{t.ask}</h3>
        <div className="grid grid-cols-4 gap-2">
          {q.choices.map((c) => {
            const mark = picked && c === q.answer ? 'border-ok text-ok' : picked === c ? 'border-danger text-danger' : 'border-line-strong';
            return (
              <button
                key={c}
                type="button"
                lang="ja"
                disabled={picked !== null}
                onClick={() => setPicked(c)}
                className={`h-14 rounded-btn border text-xl font-semibold transition-colors enabled:hover:bg-surface-2 ${mark}`}
              >
                {c}
              </button>
            );
          })}
        </div>
        <div aria-live="polite" className="mt-5 min-h-[190px] sm:min-h-[150px]">
          {picked && (
            <>
              <p className="text-sm leading-[1.8]">
                <span className="font-semibold">{picked === q.answer ? t.right(q.answer) : t.wrong(q.answer)}</span> {q.why[language]}
              </p>
              <p className="mt-2 text-[13px] text-muted-foreground">{t.others}</p>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                <div className="flex gap-2">
                  {q.others.map((o) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={o} src={src(o)} alt="" className="!h-14 w-auto rounded-[4px]" />
                  ))}
                </div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setPicked(null);
                    setAt((at + 1) % questions.length);
                  }}
                >
                  {at + 1 < questions.length ? t.next : t.again}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
