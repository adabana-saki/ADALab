import { FAQStructuredData } from '@/components/FAQStructuredData';

/** ゲームの下に置く説明。コツ・対戦・ランクの目安・よくある質問（読む人と検索・AI の両方に向けて、本文として書く） */

export interface ArcadeGuideData {
  intro: string;
  tipsTitle?: string;
  tips: { title: string; body: string }[];
  battle: string[];
  ranks?: [string, number][];
  faqs: { question: string; answer: string }[];
}

export function ArcadeGuide({
  name,
  guide,
}: {
  name: string;
  guide: ArcadeGuideData;
}) {
  return (
    <section className="mx-auto mt-16 max-w-3xl space-y-12 border-t border-border pt-12 text-sm leading-[1.9] text-muted-foreground">
      <FAQStructuredData faqs={guide.faqs} />
      <div>
        <h2 className="text-xl font-semibold text-foreground">{name}とは</h2>
        <p className="mt-4">{guide.intro}</p>
      </div>
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          {guide.tipsTitle ?? '点数を伸ばすコツ'}
        </h2>
        <dl className="mt-4 border-b border-border">
          {guide.tips.map((t) => (
            <div
              key={t.title}
              className="grid gap-1 border-t border-border py-4 sm:grid-cols-[12rem_1fr] sm:gap-4"
            >
              <dt className="font-semibold text-foreground">{t.title}</dt>
              <dd>{t.body}</dd>
            </div>
          ))}
        </dl>
      </div>
      {guide.ranks && (
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            ランクの目安（2分チャレンジ）
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {guide.ranks.map(([rank, min]) => (
              <li key={rank}>
                <span className="font-mono text-lg font-bold text-accent">
                  {rank}
                </span>{' '}
                {min ? `${min.toLocaleString()} 点から` : 'それより下'}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <h2 className="text-xl font-semibold text-foreground">対戦のしかた</h2>
        {guide.battle.map((p) => (
          <p key={p} className="mt-4">
            {p}
          </p>
        ))}
      </div>
      <div>
        <h2 className="text-xl font-semibold text-foreground">よくある質問</h2>
        <dl className="mt-4 space-y-5">
          {guide.faqs.map((f) => (
            <div key={f.question}>
              <dt className="font-semibold text-foreground">{f.question}</dt>
              <dd className="mt-1">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
