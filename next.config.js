// ナナシノコエの公開時刻（2026-12-18 19:00 JST）。これより前に始まったビルドでは、
// サイトに nanashinokoe.jp を出さず「開発中」のままにする。公開後のビルドで自動的に「公開中」になる。
// NANASHINOKOE_FORCE_LIVE=1 で公開後の表示を手元で確かめられる。
const NANASHINOKOE_LAUNCH_AT = Date.parse('2026-12-18T19:00:00+09:00');
const nanashinokoeLive =
  process.env.NANASHINOKOE_FORCE_LIVE === '1' || Date.now() >= NANASHINOKOE_LAUNCH_AT;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  env: {
    NEXT_PUBLIC_NANASHINOKOE_LIVE: nanashinokoeLive ? '1' : '0',
  },
  compress: true,
  poweredByHeader: false,
  output: 'export',

  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ghchart.rshah.org',
      },
      {
        protocol: 'https',
        hostname: 'wakatime.com',
      },
    ],
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  experimental: {
    optimizePackageImports: ['framer-motion', 'lucide-react', '@react-three/fiber', '@react-three/drei', 'react-icons', '@sentry/react', 'shiki'],
  },

  // セキュリティ/キャッシュヘッダーは output: 'export' では headers() が効かないため、
  // public/_headers (Cloudflare Pages) で一元管理している
};

module.exports = nextConfig;
// Build: 20251207032445
