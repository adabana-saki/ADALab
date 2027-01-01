/**
 * 経歴ページの図。画像ではなく SVG で描く（文字が読める・拡大しても崩れない・テーマの色に追従する）。
 * 色はすべて currentColor と CSS 変数から取る。
 */

const mono = { fontFamily: 'var(--font-mono), ui-monospace, monospace' };

/** 大学で学んだ3つの軸 */
export function CampusFigure() {
  const axes = [
    { label: '情報', sub: 'Python・Java・C#・AI', x: 190, y: 110 },
    { label: 'EC・マーケティング', sub: 'ビジネスと売り方', x: 330, y: 110 },
    { label: '外国語', sub: '英語・中国語', x: 260, y: 215 },
  ];
  return (
    <figure className="mt-6 rounded-md border border-border bg-surface-2/40 p-4 md:p-6">
      <svg viewBox="0 0 520 320" role="img" aria-labelledby="campus-title" className="mx-auto w-full max-w-[520px] h-auto text-foreground">
        <title id="campus-title">大学で学んだ3つの軸：情報、EC・マーケティング、外国語</title>
        {axes.map((a, i) => (
          <circle
            key={a.label}
            cx={a.x}
            cy={a.y}
            r="105"
            fill={i === 0 ? 'hsl(var(--accent) / 0.08)' : 'hsl(var(--foreground) / 0.03)'}
            stroke={i === 0 ? 'hsl(var(--accent))' : 'hsl(var(--border))'}
            strokeWidth="1.5"
          />
        ))}
        {axes.map((a, i) => {
          const tx = i === 0 ? a.x - 60 : i === 1 ? a.x + 60 : a.x;
          const ty = i === 2 ? a.y + 55 : a.y - 30;
          return (
            <g key={`t-${a.label}`}>
              <text x={tx} y={ty} textAnchor="middle" fontSize="16" fontWeight="600" fill="currentColor">
                {a.label}
              </text>
              <text x={tx} y={ty + 20} textAnchor="middle" fontSize="12" fill="hsl(var(--muted-foreground))">
                {a.sub}
              </text>
            </g>
          );
        })}
        <text x="260" y="150" textAnchor="middle" fontSize="12" fill="hsl(var(--accent))" style={mono}>
          授業は英語と中国語
        </text>
      </svg>
    </figure>
  );
}
