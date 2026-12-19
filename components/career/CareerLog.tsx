'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { commits, careerTags, laneMeta, type CareerCommit, type Lane } from '@/lib/career';
import { ProvisioningFigure, CampusFigure } from './CareerFigures';

const LANE_X = [10, 30, 50];
const laneColor: Record<Lane, string> = {
  0: 'hsl(var(--foreground))',
  1: 'hsl(var(--accent))',
  2: 'hsl(var(--muted-foreground))',
};

/** 見出しから決まる7桁の短いハッシュ（git log の見た目のため。意味はない） */
function shortHash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

// 枝ごとに、最初と最後のコミットの位置（その間は線を引く）
const laneRange = ([0, 1, 2] as Lane[]).map((lane) => {
  const idx = commits.map((c, i) => (c.lane === lane ? i : -1)).filter((i) => i >= 0);
  return { min: Math.min(...idx), max: Math.max(...idx) };
});

function Graph({ index, lane, active }: { index: number; lane: Lane; active: boolean }) {
  return (
    <svg width="60" className="absolute left-0 top-0 h-full" aria-hidden="true" preserveAspectRatio="none">
      {([0, 1, 2] as Lane[]).map((l) => {
        const r = laneRange[l];
        if (index < r.min || index > r.max) return null;
        const top = index === r.min ? '22' : '0';
        const bottom = index === r.max ? '22' : '100%';
        return (
          <line key={l} x1={LANE_X[l]} x2={LANE_X[l]} y1={top} y2={bottom} stroke={laneColor[l]} strokeOpacity={l === lane ? 0.55 : 0.25} strokeWidth="1.5" />
        );
      })}
      <circle cx={LANE_X[lane]} cy="22" r={active ? 6 : 5} fill="hsl(var(--background))" stroke={laneColor[lane]} strokeWidth="2" />
      {active ? <circle cx={LANE_X[lane]} cy="22" r="2.5" fill={laneColor[lane]} /> : null}
    </svg>
  );
}

function Commit({ c, index, dim }: { c: CareerCommit; index: number; dim: boolean }) {
  const expandable = Boolean(c.details?.length || c.added?.length || c.figure || c.link);
  const [open, setOpen] = useState(c.figure === 'provisioning');
  const id = `commit-${shortHash(c.title)}`;

  return (
    <li className={`relative pl-[76px] transition-opacity duration-200 motion-reduce:transition-none ${dim ? 'opacity-30' : 'opacity-100'}`}>
      <Graph index={index} lane={c.lane} active={open} />
      <div className="border-b border-border py-3.5">
        <button
          type="button"
          onClick={() => expandable && setOpen((v) => !v)}
          aria-expanded={expandable ? open : undefined}
          aria-controls={expandable ? id : undefined}
          disabled={!expandable}
          className="group flex w-full items-start gap-3 text-left disabled:cursor-default"
        >
          <span className="mt-[3px] w-4 shrink-0 text-muted-foreground">
            {expandable ? (
              <ChevronRight className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-90' : ''}`} />
            ) : null}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-[12px] text-muted-foreground">
              <span className="text-accent">{shortHash(c.title)}</span>
              <span>{c.date}</span>
              <span className="rounded border border-border px-1.5 py-px">{laneMeta[c.lane].branch}</span>
            </span>
            <span className="mt-1 block text-[17px] font-semibold leading-snug group-hover:underline group-hover:underline-offset-4 group-disabled:no-underline">
              {c.title}
            </span>
            <span className="mt-1 block text-[15px] leading-relaxed text-muted-foreground">{c.summary}</span>
          </span>
        </button>

        {expandable && open ? (
          <div id={id} className="ml-7 mt-4 space-y-4 pb-2">
            {c.details?.length ? (
              <ul className="space-y-2 text-[15px] leading-relaxed">
                {c.details.map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="font-mono text-muted-foreground">-</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {c.added?.length ? (
              <pre className="overflow-x-auto rounded-md border border-border bg-surface-2/40 px-4 py-3 font-mono text-[13px] leading-6">
                <span className="text-muted-foreground">{`@@ skills @@\n`}</span>
                {c.added.map((a) => (
                  <span key={a} className="block text-[hsl(142_45%_55%)]">{`+ ${a}`}</span>
                ))}
              </pre>
            ) : null}
            {c.figure === 'provisioning' ? <ProvisioningFigure /> : null}
            {c.figure === 'campus' ? <CampusFigure /> : null}
            {c.link ? (
              <Link href={c.link.href} className="inline-flex items-center gap-1 font-mono text-sm text-accent underline-offset-4 hover:underline">
                → {c.link.label}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

export function CareerLog() {
  const [tag, setTag] = useState<string | null>(null);
  const matches = useMemo(() => new Set(commits.filter((c) => !tag || c.tags.includes(tag)).map((c) => c.title)), [tag]);

  return (
    <div>
      {/* 絞り込み */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="スキルで絞り込む">
        <span className="mr-1 font-mono text-[12px] text-muted-foreground">$ git log --grep=</span>
        {[null, ...careerTags].map((t) => {
          const on = tag === t;
          return (
            <button
              key={t ?? 'all'}
              type="button"
              aria-pressed={on}
              onClick={() => setTag(t)}
              className={`rounded border px-2.5 py-1 font-mono text-[12px] transition-colors motion-reduce:transition-none ${
                on ? 'border-accent bg-accent/10 text-foreground' : 'border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {t ?? 'all'}
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {tag ? `${tag} に関わる経歴が ${matches.size} 件あります` : ''}
      </p>

      {/* 凡例 */}
      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[12px] text-muted-foreground">
        {([0, 1, 2] as Lane[]).map((l) => (
          <span key={l} className="inline-flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: laneColor[l] }} />
            {laneMeta[l].branch} — {laneMeta[l].name}
          </span>
        ))}
      </div>

      <ol className="mt-4 border-t border-border">
        {commits.map((c, i) => (
          <Commit key={c.title} c={c} index={i} dim={!matches.has(c.title)} />
        ))}
      </ol>
    </div>
  );
}
