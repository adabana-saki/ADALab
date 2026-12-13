'use client';

import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div role="group" aria-label="テーマ" className="flex items-center gap-0.5 rounded-btn border border-border bg-card p-0.5">
      <button
        onClick={() => setTheme('light')}
        aria-pressed={theme === 'light'}
        className={`p-1.5 rounded-[6px] transition-colors ${
          theme === 'light' ? 'bg-surface-2 text-foreground ring-1 ring-inset ring-line-strong' : 'text-muted-foreground hover:text-foreground'
        }`}
        aria-label="ライトモード"
      >
        <Sun className="w-3.5 h-3.5" strokeWidth={1.6} />
      </button>
      <button
        onClick={() => setTheme('dark')}
        aria-pressed={theme === 'dark'}
        className={`p-1.5 rounded-[6px] transition-colors ${
          theme === 'dark' ? 'bg-surface-2 text-foreground ring-1 ring-inset ring-line-strong' : 'text-muted-foreground hover:text-foreground'
        }`}
        aria-label="ダークモード"
      >
        <Moon className="w-3.5 h-3.5" strokeWidth={1.6} />
      </button>
      <button
        onClick={() => setTheme('system')}
        aria-pressed={theme === 'system'}
        className={`p-1.5 rounded-[6px] transition-colors ${
          theme === 'system' ? 'bg-surface-2 text-foreground ring-1 ring-inset ring-line-strong' : 'text-muted-foreground hover:text-foreground'
        }`}
        aria-label="システム設定"
      >
        <Monitor className="w-3.5 h-3.5" strokeWidth={1.6} />
      </button>
    </div>
  );
}
