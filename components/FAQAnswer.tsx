import type { FAQBlock } from '@/lib/faq';

/** 「見出し: 説明」の見出し部分だけ太字にする */
function ListItem({ text, sep }: { text: string; sep: string }) {
  const i = text.indexOf(': ');
  if (i <= 0 || i > 30) return <li>{text}</li>;
  return (
    <li>
      <span className="font-semibold text-foreground">{text.slice(0, i)}</span>
      {sep}
      {text.slice(i + 2)}
    </li>
  );
}

export function FAQAnswer({
  answer,
  language,
}: {
  answer: FAQBlock[];
  language: 'ja' | 'en';
}) {
  const sep = language === 'ja' ? '：' : ': ';
  return (
    <div className="space-y-3 leading-relaxed text-muted-foreground">
      {answer.map((block, i) =>
        typeof block === 'string' ? (
          <p key={i}>{block}</p>
        ) : (
          <ul
            key={i}
            className="list-disc space-y-1.5 pl-5 marker:text-primary/60"
          >
            {block.map((item) => (
              <ListItem key={item} text={item} sep={sep} />
            ))}
          </ul>
        )
      )}
    </div>
  );
}
