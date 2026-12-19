import type { ArchColumn } from '@/lib/works';

/**
 * 制作事例の構成図。左から右へ、列ごとに箱を並べて矢印でつなぐ。
 * SVG ではなく HTML の格子で組む（日本語の折り返しと、スマホでの縦並びを CSS に任せるため）。
 */
export function ArchFigure({ columns, title }: { columns: ArchColumn[]; title: string }) {
  return (
    <figure aria-label={title} className="rounded-md border border-border bg-surface-2/40 p-4 md:p-6">
      <ol className="flex flex-col gap-3 md:flex-row md:items-stretch md:gap-0">
        {columns.map((col, i) => (
          <li key={col.title} className="flex flex-col md:flex-1 md:flex-row md:items-center">
            <div className="flex-1">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
                {String(i + 1).padStart(2, '0')} / {col.title}
              </p>
              <div className="space-y-2">
                {col.nodes.map((n) => (
                  <div
                    key={n.label}
                    className={`rounded border px-3 py-2 ${n.highlight ? 'border-accent bg-accent/[0.06]' : 'border-border bg-background'}`}
                  >
                    <p className="text-[14px] font-semibold leading-snug">{n.label}</p>
                    {n.sub ? <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{n.sub}</p> : null}
                  </div>
                ))}
              </div>
            </div>
            {i < columns.length - 1 ? (
              <span aria-hidden="true" className="select-none py-1 text-center font-mono text-muted-foreground md:px-3 md:py-0">
                <span className="md:hidden">↓</span>
                <span className="hidden md:inline">→</span>
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <figcaption className="sr-only">{title}</figcaption>
    </figure>
  );
}
