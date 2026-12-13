interface LogoProps {
  className?: string;
}

/**
 * ADA Lab のロゴ。文字色の小さな角丸の四角に、琥珀の点をひとつ（「いま動いている」印）。
 */
export function Logo({ className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-base font-semibold leading-none tracking-[-0.01em] text-foreground ${className}`}>
      <span aria-hidden="true" className="relative block h-[18px] w-[18px] rounded-[5px] bg-foreground">
        <span className="absolute bottom-1 right-1 block h-[5px] w-[5px] rounded-[1px] bg-accent" />
      </span>
      ADA Lab
    </span>
  );
}
