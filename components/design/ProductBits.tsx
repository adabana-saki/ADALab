import Image from 'next/image';
import type { ProductStatus } from '@/lib/products';

const chipTone: Record<ProductStatus, string> = {
  live: 'chip-live',
  beta: '',
  soon: 'chip-now',
  review: 'chip-now',
  dev: '',
};

/** 状態ラベル（ラベル + 小さな点）。琥珀は「いま審査中」のような進行中の状態だけ */
export function StatusChip({ status, children }: { status: ProductStatus; children: React.ReactNode }) {
  return <span className={`chip chip-dot ${chipTone[status]}`}>{children}</span>;
}

/** タグ用の点なしチップ */
export function Chip({ children }: { children: React.ReactNode }) {
  return <span className="chip">{children}</span>;
}

/**
 * 製品アイコンの枠。いまの製品画像は色や余白がばらばらなので、
 * 同じ大きさ・角丸・線の枠に入れてそろえる（新しいアイコンに差し替えるまでの措置）。
 */
export function ProductIcon({ src, size = 40, className = '' }: { src: string; size?: number; className?: string }) {
  return (
    <span
      className={`icon-frame ${className}`}
      style={{ width: size, height: size, borderRadius: size >= 44 ? 10 : 9 }}
    >
      <Image src={src} alt="" fill sizes={`${size * 2}px`} className="object-cover" />
    </span>
  );
}
