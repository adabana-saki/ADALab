import { ReactNode } from 'react';

// ページ切り替えのフェード。CSS だけで動かし、JavaScript の読み込みを待たずに本文を出す
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
