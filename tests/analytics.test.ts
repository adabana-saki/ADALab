// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';

const isArguments = (v: unknown) => Object.prototype.toString.call(v) === '[object Arguments]';

describe('GoogleAnalytics helpers', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-TEST123');
    // Simulate the state before gtag.js / ga-init have run
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (window as any).gtag;
    window.dataLayer = [];
  });

  it('queues page_view as an Arguments object (gtag.js ignores plain arrays)', async () => {
    const { trackPageView } = await import('@/components/analytics/GoogleAnalytics');
    trackPageView('/games');

    expect(window.dataLayer).toHaveLength(1);
    const entry = window.dataLayer[0] as IArguments;
    expect(isArguments(entry)).toBe(true);
    expect(entry[0]).toBe('event');
    expect(entry[1]).toBe('page_view');
    expect(entry[2]).toMatchObject({ page_path: '/games', send_to: 'G-TEST123' });
  });

  it('sends key events with params', async () => {
    const { trackKeyEvent } = await import('@/components/analytics/GoogleAnalytics');
    trackKeyEvent('product_cta_click', { product: 'focus', placement: 'games' });

    const entry = window.dataLayer[0] as IArguments;
    expect(isArguments(entry)).toBe(true);
    expect(entry[1]).toBe('product_cta_click');
    expect(entry[2]).toMatchObject({ product: 'focus', placement: 'games' });
  });
});
