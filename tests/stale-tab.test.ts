import { afterEach, describe, it, expect, vi } from 'vitest';
import { dropStaleTabError, isMissingModuleError, isStaleTab, readBuildId } from '@/lib/stale-tab';

const WEBPACK = 'https://adalabtech.com/_next/static/chunks/webpack-836fd1f407456b6c.js';
const PAGE = 'https://adalabtech.com/_next/static/chunks/app/products/page-5ca55aadac55e9c6.js';
const event = (value: string, top = WEBPACK, type = 'TypeError') => ({
  exception: { values: [{ type, value, stacktrace: { frames: [{ filename: PAGE }, { filename: top }] } }] },
});
// 2026-12-28 にテトリスのページから届いた文
const SAFARI = "undefined is not an object (evaluating 'e[c].call')";
const html = (id: string) => `self.__next_f.push([1,"0:{\\"P\\":null,\\"b\\":\\"${id}\\",\\"p\\":\\"\\"}"])`;
const txt = (id: string) => `1:"$Sreact.fragment"\n0:{"P":null,"b":"${id}","p":"","c":["",""]}`;

describe('isMissingModuleError', () => {
  it('3つのブラウザの文を見分ける', () => {
    expect(isMissingModuleError(event(SAFARI))).toBe(true);
    expect(isMissingModuleError(event("Cannot read properties of undefined (reading 'call')"))).toBe(true);
    expect(isMissingModuleError(event('e[c] is undefined'))).toBe(true);
  });

  it('ほかのエラーは対象にしない', () => {
    expect(isMissingModuleError(event("Cannot read properties of undefined (reading 'call')", PAGE))).toBe(false);
    expect(isMissingModuleError(event("Cannot read properties of undefined (reading 'x')"))).toBe(false);
    expect(isMissingModuleError(event(SAFARI, WEBPACK, 'Error'))).toBe(false);
    expect(isMissingModuleError({})).toBe(false);
  });
});

describe('isStaleTab', () => {
  it('HTML の中と .txt の両方からビルド ID を読む', () => {
    expect(readBuildId(html('dT_Bjw3xNUsvPB_1xn_W2'))).toBe('dT_Bjw3xNUsvPB_1xn_W2');
    expect(readBuildId(txt('COe4BCeEswjrttOoNznOh'))).toBe('COe4BCeEswjrttOoNznOh');
  });

  it('ビルド ID がちがうときだけ古いとみなす', async () => {
    expect(await isStaleTab(html('old'), async () => txt('new'))).toBe(true);
    expect(await isStaleTab(html('same'), async () => txt('same'))).toBe(false);
  });

  it('確かめられないときは古いとみなさない', async () => {
    expect(await isStaleTab('', async () => txt('new'))).toBe(false);
    expect(await isStaleTab(html('old'), async () => '')).toBe(false);
    expect(await isStaleTab(html('old'), () => Promise.reject(new Error('offline')))).toBe(false);
  });
});

describe('dropStaleTabError', () => {
  afterEach(() => vi.unstubAllGlobals());
  const setup = (mine: string, live: string) => {
    const fetchMock = vi.fn(async () => new Response(txt(live)));
    vi.stubGlobal('document', { scripts: [{ src: WEBPACK, textContent: '' }, { src: '', textContent: html(mine) }] });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  };

  it('入れかえの前から開いていたタブのエラーは送らない', async () => {
    setup('old', 'new');
    expect(await dropStaleTabError(event(SAFARI))).toBeNull();
  });

  it('いまの版で起きたら、本当の不具合なので送る', async () => {
    setup('same', 'same');
    const e = event(SAFARI);
    expect(await dropStaleTabError(e)).toBe(e);
  });

  it('ほかのエラーは、確かめに行かずにそのまま送る', async () => {
    const fetchMock = setup('old', 'new');
    const e = event('boom');
    expect(await dropStaleTabError(e)).toBe(e);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
