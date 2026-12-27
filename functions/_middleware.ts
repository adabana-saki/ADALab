import type { PagesFunction } from '@cloudflare/workers-types';

// なくしたページから、今ある一番近いページへ送る（検索や外部のリンクから来た人を 404 にしない）
const MOVED: Record<string, string> = {
  '/sm.xml': '/sitemap.xml',
  '/about': '/company',
  '/changelog': '/news',
  '/roadmap': '/news',
  '/products/shortshield': '/products/adalab-shield',
};

// Redirect pages.dev to custom domain
export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);

  // Check if accessing via pages.dev
  if (url.hostname.endsWith('.pages.dev')) {
    // Redirect to custom domain
    const newUrl = new URL(url.pathname + url.search, 'https://adalabtech.com');
    return Response.redirect(newUrl.toString(), 301);
  }

  const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : url.pathname;
  if (Object.hasOwn(MOVED, path)) {
    return Response.redirect(new URL(MOVED[path], url).toString(), 301);
  }

  // Continue with the request
  return context.next();
};
