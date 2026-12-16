interface LogoProps {
  className?: string;
}

/**
 * ADA Lab のロゴ。サイトのアイコン（app/icon.png と同じ「A」）を小さく出し、横に名前を置く。
 * ヘッダー・フッター・読み込み画面・404 で共通。
 */
export function Logo({ className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-base font-semibold leading-none tracking-[-0.01em] text-foreground ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/adalab-icon.png"
        alt=""
        aria-hidden="true"
        width={24}
        height={24}
        className="block h-6 w-6 shrink-0 rounded-[6px]"
      />
      ADA Lab
    </span>
  );
}
