'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const shortcutsData = {
  ja: [
    { keys: ['H'], description: 'ホームへ移動' },
    { keys: ['A'], description: 'About セクションへ移動' },
    { keys: ['P'], description: 'Projects セクションへ移動' },
    { keys: ['W'], description: '制作事例へ移動' },
    { keys: ['N'], description: 'お知らせのページを開く' },
    { keys: ['F'], description: 'よくある質問のページを開く' },
    { keys: ['C'], description: 'Contact セクションへ移動' },
    { keys: ['Ctrl', '↑'], description: 'ページトップへスクロール' },
    { keys: ['?'], description: 'このヘルプを表示' },
    { keys: ['Esc'], description: 'モーダル/ヘルプを閉じる' },
  ],
  en: [
    { keys: ['H'], description: 'Go to Home' },
    { keys: ['A'], description: 'Go to About section' },
    { keys: ['P'], description: 'Go to Projects section' },
    { keys: ['W'], description: 'Go to case studies' },
    { keys: ['N'], description: 'Open the News page' },
    { keys: ['F'], description: 'Open the FAQ page' },
    { keys: ['C'], description: 'Go to Contact section' },
    { keys: ['Ctrl', '↑'], description: 'Scroll to top' },
    { keys: ['?'], description: 'Show this help' },
    { keys: ['Esc'], description: 'Close modal/help' },
  ],
};

const uiContent = {
  ja: {
    title: 'キーボードショートカット',
    ariaLabel: 'キーボードショートカットヘルプ',
    tooltip: '? でヘルプ',
    close: '閉じる',
    footer: 'このヘルプを切り替え',
  },
  en: {
    title: 'Keyboard Shortcuts',
    ariaLabel: 'Keyboard shortcuts help',
    tooltip: '? for help',
    close: 'Close',
    footer: 'to toggle this help',
  },
};

export function KeyboardShortcutsHelper() {
  const [isOpen, setIsOpen] = useState(false);
  const { language } = useLanguage();
  const shortcuts = shortcutsData[language];
  const content = uiContent[language];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      {/* Floating help button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-[100] w-9 h-9 rounded-btn bg-card border border-line-strong hover:bg-surface-2 transition-colors hidden md:flex items-center justify-center group"
        aria-label={content.ariaLabel}
      >
        <Keyboard
          size={16}
          className="text-muted-foreground group-hover:text-foreground transition-colors"
        />

        {/* Tooltip */}
        <div className="absolute bottom-full mb-2 left-0 px-2 py-1 bg-popover border border-border rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap ">
          <span className="text-xs text-muted-foreground">
            {content.tooltip}
          </span>
        </div>
      </button>

      {/* Help modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[200]"
            />

            {/* Modal content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              className="fixed bottom-20 left-6 z-[201] w-full max-w-sm"
            >
              <div className="bg-popover border border-border rounded-panel p-5 shadow-menu">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Keyboard className="text-muted-foreground" size={18} strokeWidth={1.6} />
                    <h2 className="text-base font-semibold">
                      {content.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                    aria-label={content.close}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Shortcuts list */}
                <div className="space-y-3">
                  {shortcuts.map((shortcut, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center justify-between px-2 py-1.5 rounded-btn text-sm"
                    >
                      <span className="text-muted-foreground">
                        {shortcut.description}
                      </span>
                      <div className="flex gap-2">
                        {shortcut.keys.map((key, i) => (
                          <kbd
                            key={i}
                            className="kbd"
                          >
                            {key}
                          </kbd>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Footer */}
                <div className="mt-6 pt-4 border-t border-border text-center text-sm text-muted-foreground">
                  Press <kbd className="kbd">?</kbd>{' '}
                  {content.footer}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
