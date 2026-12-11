interface MarqueeProps {
  items: string[];
  className?: string;
}

/** 横に流れる文字の帯。動きを減らす設定の人には止まって表示される */
export function Marquee({ items, className = '' }: MarqueeProps) {
  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8 md:gap-12 md:pr-12">
      {items.map((t) => (
        <span key={t} className="flex items-center gap-8 md:gap-12 whitespace-nowrap">
          {t}
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
        </span>
      ))}
    </div>
  );
  return (
    <div
      className={`overflow-hidden border-y border-foreground/15 py-3 md:py-4 font-grotesk text-sm md:text-base font-medium uppercase tracking-[0.18em] ${className}`}
      aria-label={items.join(' / ')}
      role="marquee"
    >
      <div className="marquee-track flex w-max" aria-hidden="true">
        {row}
        {row}
      </div>
    </div>
  );
}
