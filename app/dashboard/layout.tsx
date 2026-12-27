import type { Metadata } from 'next';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';

// ログインした本人の画面なので、検索には出さない
export const metadata: Metadata = {
  title: 'ダッシュボード',
  robots: { index: false, follow: true },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navigation />
      <div className="pt-20">
        {children}
      </div>
      <Footer />
    </>
  );
}
