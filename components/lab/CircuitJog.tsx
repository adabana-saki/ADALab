/** 見出しの横に付ける短い配線（45度の折れと端子）。全ページ共通の印 */
export function CircuitJog({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 84 12" width="84" height="12" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M0 2.5h46l7 7h22" stroke="url(#lab-jog)" strokeWidth="1.2" />
      <circle cx="79" cy="9.5" r="2" stroke="hsl(var(--accent-2))" strokeWidth="1.2" />
      <defs>
        <linearGradient id="lab-jog" x1="0" y1="0" x2="84" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="hsl(var(--accent))" />
          <stop offset="1" stopColor="hsl(var(--accent-2))" />
        </linearGradient>
      </defs>
    </svg>
  );
}
