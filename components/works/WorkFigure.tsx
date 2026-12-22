import Image from 'next/image';
import type { WorkShot } from '@/lib/works';

/** 画面の画像・解説図と、その下の短い説明 */
export function WorkFigure({
  shot,
  className = '',
  priority = false,
}: {
  shot: WorkShot;
  className?: string;
  priority?: boolean;
}) {
  return (
    <figure className={className}>
      <Image
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        priority={priority}
        className="h-auto w-full rounded-md border border-border"
      />
      <figcaption className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{shot.caption}</figcaption>
    </figure>
  );
}
