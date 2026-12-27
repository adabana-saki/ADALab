import plugin from 'tailwindcss/plugin';
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // IBM Plex Sans JP（本文・見出し）+ IBM Plex Mono（ラベル・数字・キー）
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
        // 旧クラス名の互換（すべて Plex に寄せる）
        grotesk: ['var(--font-sans)'],
        jp: ['var(--font-sans)'],
      },
      // 読み込むのは 400/500/600 だけ。700 以上を指定しても 600 を使い、太字の合成を防ぐ
      fontWeight: {
        bold: '600',
        extrabold: '600',
        black: '600',
      },
      fontSize: {
        // 11 · 13 · 14 · 16 · 20 · 24 · 40 · 64
        '2xs': ['11px', { lineHeight: '1.5' }],
        caption: ['13px', { lineHeight: '1.6' }],
        body: ['14px', { lineHeight: '1.8' }],
        lead: ['16px', { lineHeight: '1.85' }],
        h4: ['20px', { lineHeight: '1.4' }],
        h3: ['24px', { lineHeight: '1.35' }],
        h2: ['40px', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
        h1: ['64px', { lineHeight: '1.15', letterSpacing: '-0.025em' }],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        surface: {
          DEFAULT: 'hsl(var(--card))',
          2: 'hsl(var(--surface-2))',
        },
        line: {
          DEFAULT: 'hsl(var(--border))',
          strong: 'hsl(var(--line-2))',
        },
        subtle: 'hsl(var(--subtle))',
        ok: 'hsl(var(--ok))',
        danger: 'hsl(var(--danger))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        chip: '5px',
        btn: '8px',
        panel: '12px',
        card: '14px',
      },
      boxShadow: {
        // 影はメニュー（浮いている面）だけ
        menu: '0 8px 24px rgba(0, 0, 0, 0.28), 0 0 0 1px hsl(var(--line-2))',
      },
      transitionTimingFunction: {
        DEFAULT: 'ease',
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease',
        'slide-up': 'slide-up 0.2s ease',
        'slide-down': 'slide-down 0.2s ease',
        'scale-in': 'scale-in 0.16s ease',
        'receive-attack': 'receive-attack 0.3s ease-in-out',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-down': {
          '0%': { transform: 'translateY(-8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.98)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'receive-attack': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '50%': { transform: 'translateX(5px)' },
          '75%': { transform: 'translateX(-3px)' },
        },
      },
    },
  },
  plugins: [
    // スマホ（縦・横）。対戦中の画面を1画面に収めるために使う（components/games/battle/useBattleStage.ts と同じ条件）
    plugin(({ addVariant }) => {
      addVariant('phone', '@media (max-width: 639px), (max-height: 500px)');
      addVariant('yoko', '@media (min-width: 500px) and (max-height: 500px)');
    }),
    ],
};

export default config;
