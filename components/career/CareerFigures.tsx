/**
 * 経歴ページの図。画像ではなく SVG で描く（文字が読める・拡大しても崩れない・テーマの色に追従する）。
 * 色はすべて currentColor と CSS 変数から取る。
 */

const mono = { fontFamily: 'var(--font-mono), ui-monospace, monospace' };

/** 入社・異動・退職 → SaaS 管理 → 各 SaaS へのアカウント操作の流れ */
export function ProvisioningFigure() {
  const saas = ['SaaS A', 'SaaS B', 'SaaS C', '…十数種類'];
  return (
    <figure className="mt-6 rounded-md border border-border bg-surface-2/40 p-4 md:p-6">
      <svg viewBox="0 0 760 300" role="img" aria-labelledby="prov-title prov-desc" className="w-full h-auto text-foreground">
        <title id="prov-title">アカウントの自動作成・削除の流れ</title>
        <desc id="prov-desc">
          人事情報の入社・異動・退職をきっかけに、SaaS 管理サービスが各 SaaS の API を呼び、アカウントを作成・権限変更・停止・削除する。API の呼び出しには OAuth 2.0 / PKCE や AWS AssumeRole の認証を使う。
        </desc>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="hsl(var(--muted-foreground))" />
          </marker>
        </defs>

        {/* 1. 人事情報 */}
        <g>
          <rect x="10" y="90" width="170" height="120" rx="6" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
          <text x="26" y="116" fontSize="12" fill="hsl(var(--muted-foreground))" style={mono}>01 / TRIGGER</text>
          <text x="26" y="142" fontSize="17" fontWeight="600" fill="currentColor">人事情報</text>
          {['+ 入社', '~ 異動', '− 退職'].map((t, i) => (
            <text key={t} x="26" y={168 + i * 16} fontSize="13" fill={i === 2 ? 'hsl(var(--accent))' : 'hsl(var(--muted-foreground))'} style={mono}>
              {t}
            </text>
          ))}
        </g>

        <line x1="184" y1="150" x2="262" y2="150" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" markerEnd="url(#arrow)" />

        {/* 2. SaaS 管理サービス */}
        <g>
          <rect x="266" y="70" width="220" height="160" rx="6" fill="hsl(var(--accent) / 0.06)" stroke="hsl(var(--accent))" strokeWidth="1.5" />
          <text x="282" y="96" fontSize="12" fill="hsl(var(--accent))" style={mono}>02 / ここを担当</text>
          <text x="282" y="122" fontSize="17" fontWeight="600" fill="currentColor">SaaS 管理サービス</text>
          <text x="282" y="148" fontSize="13" fill="hsl(var(--muted-foreground))">連携の実装・テスト</text>
          <rect x="282" y="164" width="188" height="48" rx="4" fill="none" stroke="hsl(var(--border))" strokeDasharray="4 3" />
          <text x="292" y="184" fontSize="12" fill="hsl(var(--muted-foreground))" style={mono}>auth: OAuth 2.0 / PKCE</text>
          <text x="292" y="202" fontSize="12" fill="hsl(var(--muted-foreground))" style={mono}>auth: AWS AssumeRole</text>
        </g>

        {/* 3. 各 SaaS */}
        {saas.map((name, i) => {
          const y = 40 + i * 62;
          return (
            <g key={name}>
              <line x1="490" y1="150" x2="582" y2={y + 22} stroke="hsl(var(--muted-foreground))" strokeWidth="1.2" markerEnd="url(#arrow)" />
              <rect x="586" y={y} width="164" height="44" rx="6" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
              <text x="600" y={y + 27} fontSize="14" fontWeight={i === 3 ? 400 : 600} fill={i === 3 ? 'hsl(var(--muted-foreground))' : 'currentColor'}>
                {name}
              </text>
            </g>
          );
        })}
        <text x="586" y="296" fontSize="12" fill="hsl(var(--muted-foreground))" style={mono}>03 / 作成・権限変更・停止・削除</text>
      </svg>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">
        退職した人のアカウントが残ったままになると、情報漏えいや無駄なライセンス費用につながります。人事情報をきっかけに、各 SaaS のアカウントを自動で作成・停止・削除する連携を作っていました（図は一般的な形で、実際の連携先の名前は伏せています）。
      </figcaption>
    </figure>
  );
}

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
