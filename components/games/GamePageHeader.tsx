import Link from 'next/link';
import { ArrowLeft, Swords } from 'lucide-react';
import { OnlineIndicator } from '@/components/OnlineIndicator';

interface GamePageHeaderProps {
  /** ページ見出し（h1）。ゲーム本体側では見出しを出さない */
  title: string;
  /** 一言説明。スマホでは盤面を 1 画面に収めるため隠す */
  description: string;
  /** オンライン人数の集計キー */
  page: string;
  /** オンライン対戦ページへのパス */
  battleHref: string;
  /** CPU とも対戦できるか */
  cpu?: boolean;
}

/**
 * ゲームページ共通の見出し。
 * 盤面がなるべく 1 画面に収まるよう、戻るリンク・人数を 1 行、
 * タイトル・説明・オンライン対戦を 1 行にまとめる。
 */
export function GamePageHeader({ title, description, page, battleHref, cpu }: GamePageHeaderProps) {
  return (
    <div className="mb-3 sm:mb-5">
      <div className="mb-2 flex min-h-[1.75rem] items-center justify-between gap-4">
        <Link
          href="/games"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          ゲーム一覧に戻る
        </Link>
        <OnlineIndicator page={page} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        <p className="hidden text-sm text-muted-foreground sm:block">{description}</p>
        <Link
          href={battleHref}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:px-4 sm:py-2"
        >
          <Swords className="h-4 w-4" aria-hidden="true" />
          {cpu ? '対戦（CPU・オンライン）' : 'オンライン対戦'}
        </Link>
      </div>
    </div>
  );
}
