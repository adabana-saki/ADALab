'use client';

import Link from 'next/link';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { LabLines } from '@/components/lab/LabLines';
import { Logo } from '@/components/design/Logo';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <LabLines name="404" />
      <header className="relative border-b border-border">
        <div className="container mx-auto flex h-[60px] items-center px-4">
          <Link href="/" aria-label="ADA Lab ホーム" className="flex items-center">
            <Logo />
          </Link>
        </div>
      </header>

      <main className="container relative mx-auto flex flex-1 items-center px-4 py-16">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            404 / Not Found
          </p>
          <h1 className="mt-4 text-[64px] font-medium leading-none tracking-[-0.03em] tnum">404</h1>
          <h2 className="mt-6 text-2xl font-semibold">Page Not Found</h2>
          <p className="mt-3 text-base leading-[1.85] text-muted-foreground">
            お探しのページは存在しないか、移動した可能性があります。
            URLをご確認いただくか、ホームページからお探しください。
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary">
              <Home size={16} strokeWidth={1.6} />
              ホームに戻る
            </Link>
            <Link href="/#contact" className="btn">
              <Search size={16} strokeWidth={1.6} />
              お問い合わせ
            </Link>
          </div>

          <button
            onClick={() => window.history.back()}
            className="mt-10 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={1.6} />
            前のページに戻る
          </button>
        </div>
      </main>
    </div>
  );
}
