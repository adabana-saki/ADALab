import { ArrowLeft } from 'lucide-react';

/** 対戦中の左上に置く「退出」 */
export function LeaveButton({ onLeave }: { onLeave: () => void }) {
  return (
    <button type="button" onClick={onLeave} className="flex items-center gap-1.5 py-1 pr-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
      <ArrowLeft className="h-4 w-4" aria-hidden />
      退出
    </button>
  );
}
