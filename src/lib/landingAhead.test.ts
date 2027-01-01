import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLanding } from './landingAhead';

const PAGE = `<!DOCTYPE html><html><head><link rel="stylesheet" href="/_next/static/chunks/one.css" data-precedence="next"/>
<link rel="preload" as="script" href="/_next/static/chunks/two.js"/><link rel="icon" href="/icons/icon.svg"/><script src="/_next/static/chunks/two.js" async=""></script>
<script src="https://elsewhere.example/_next/static/chunks/three.js"></script></head><body><img src="/liveries/dhl.svg"/></body></html>`;
const { assign, catalog, code, check, left, router } = vi.hoisted(() => ({
  assign: vi.fn(), left: { inPlace: false, typed: '' as string | undefined }, catalog: vi.fn(), code: vi.fn(async () => undefined), check: vi.fn(), router: { prefetch: vi.fn(), push: vi.fn() },
}));
const fetched = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('./inPlace', () => ({ leaveInPlace: (typed?: string) => { Object.assign(left, { inPlace: true, typed }); }, leftInPlace: () => left.inPlace, loadLanding: assign, useReturn: vi.fn() }));
vi.mock('./catalogReaders', () => { catalog(); return {}; });
vi.mock('../peek/landingCode', () => ({ fetchLandingCode: code }));
vi.mock('../peek/lookup/verification', () => ({ verifyLookupAhead: check }));
const field = { current: document.createElement('textarea') };
const signIn = () => localStorage.setItem('sb-site-auth-token', '{}');

beforeEach(() => {
  left.inPlace = false;
  for (const mock of [fetched, code, check, assign, router.prefetch, router.push]) mock.mockClear();
  fetched.mockRejectedValue(new TypeError('Failed to fetch'));
  vi.stubGlobal('fetch', fetched);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('someone writes in a field that opens the landing', () => {
  it('fetches the landing for the page\'s place and what reads a number there, and checks the browser, once', async () => {
    const page = renderHook(() => useLanding('de', field));
    expect(router.prefetch).not.toHaveBeenCalled();
    page.result.current.ahead();
    page.result.current.ahead();
    // The browser's check doesn't wait for any of it.
    expect(check).toHaveBeenCalledExactlyOnceWith('de');
    expect(router.prefetch).toHaveBeenCalledExactlyOnceWith('/de', { kind: 'full' });
    await vi.waitFor(() => expect(code).toHaveBeenCalledExactlyOnceWith('de'));
    // The router names the landing's files: they are not fetched a second time.
    expect(fetched).not.toHaveBeenCalled();
    page.unmount();
  });

  it('fetches it again for the page the browser\'s Back brings in the same document', () => {
    const page = renderHook(() => useLanding('en', field));
    page.result.current.ahead();
    page.unmount();
    const back = renderHook(() => useLanding('en', field));
    back.result.current.ahead();
    expect(check).toHaveBeenCalledTimes(2);
    back.unmount();
  });

  it('fetches nothing for a page that is gone: a guide asks once it can read a number, which may be after Track', () => {
    const page = renderHook(() => useLanding('en', field));
    const { ahead } = page.result.current;
    page.unmount();
    ahead();
    expect(check).not.toHaveBeenCalled();
    expect(router.prefetch).not.toHaveBeenCalled();
  });

  it('fetches what the document of the landing starts with where a sign-in is saved, then the catalog', async () => {
    signIn();
    const kept: string[] = [];
    fetched.mockImplementation(async (address: string) => ({
      text: async () => PAGE,
      arrayBuffer: async () => { expect(catalog).not.toHaveBeenCalled(); kept.push(address); return new ArrayBuffer(0); },
    }));
    const page = renderHook(() => useLanding('de', field));
    page.result.current.ahead();
    expect(check).toHaveBeenCalledExactlyOnceWith('de');
    await vi.waitFor(() => expect(catalog).toHaveBeenCalledOnce());
    expect(fetched.mock.calls.map(([address]) => address)).toEqual(['/de', '/_next/static/chunks/one.css', '/_next/static/chunks/two.js']);
    expect(kept).toEqual(['/_next/static/chunks/one.css', '/_next/static/chunks/two.js']);
    expect(router.prefetch).not.toHaveBeenCalled();
    page.unmount();
  });
});

describe('Track opens the landing', () => {
  it('in the page\'s place, so the check that runs goes on, and keeps what was typed for Back', () => {
    vi.useFakeTimers();
    field.current.value = '1Z999AA10123456784';
    const page = renderHook(() => useLanding('en', field));
    act(() => page.result.current.open());
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/home', { scroll: false });
    expect(left).toEqual({ inPlace: true, typed: '1Z999AA10123456784' });
    // The landing took the page's place.
    page.unmount();
    vi.advanceTimersByTime(60_000);
    expect(assign).not.toHaveBeenCalled();
  });

  it('as a new document when it isn\'t there soon, once however often Track is pressed', () => {
    vi.useFakeTimers();
    const page = renderHook(() => useLanding('fr', field));
    act(() => page.result.current.open());
    act(() => page.result.current.open());
    expect(router.push).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(3_999);
    expect(assign).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(assign).toHaveBeenCalledExactlyOnceWith('/fr');
    page.unmount();
  });

  it('and says so until it is there, or the browser loads it', () => {
    vi.useFakeTimers();
    const page = renderHook(() => useLanding('en', field));
    expect(page.result.current.opening).toBe(false);
    act(() => page.result.current.open());
    expect(page.result.current.opening).toBe(true);
    act(() => { vi.advanceTimersByTime(4_000); });
    expect(assign).toHaveBeenCalledOnce();
    // The browser shows its own sign of a load. One that fails leaves the page as it was, and Track loads it again.
    expect(page.result.current.opening).toBe(false);
    act(() => page.result.current.open());
    expect(assign).toHaveBeenCalledTimes(2);
    page.unmount();
  });

  it('and lets Track be pressed again on a page the browser kept while the reader was elsewhere', () => {
    vi.useFakeTimers();
    const page = renderHook(() => useLanding('en', field));
    act(() => page.result.current.open());
    // The page's own files have only just come.
    act(() => { window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false })); });
    expect(page.result.current.opening).toBe(true);
    act(() => { window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
    expect(page.result.current.opening).toBe(false);
    page.unmount();
  });

  it('and has the router drop it once the browser loads it', () => {
    vi.useFakeTimers();
    const replaced = vi.spyOn(window.history, 'replaceState');
    const page = renderHook(() => useLanding('en', field));
    act(() => page.result.current.open());
    expect(replaced).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(4_000); });
    expect(replaced).toHaveBeenCalledExactlyOnceWith(null, '', window.location.href);
    replaced.mockRestore();
    page.unmount();
  });

  it('and leaves the browser to a link the reader taps meanwhile', () => {
    vi.useFakeTimers();
    const page = renderHook(() => useLanding('en', field));
    act(() => page.result.current.open());
    const link = document.body.appendChild(Object.assign(document.createElement('a'), { href: '#elsewhere' }));
    link.appendChild(document.createElement('b')).click();
    vi.advanceTimersByTime(60_000);
    expect(assign).not.toHaveBeenCalled();
    link.remove();
    page.unmount();
  });

  it('and leaves the reader on the page after a Back to another part of it', () => {
    vi.useFakeTimers();
    const page = renderHook(() => useLanding('en', field));
    act(() => page.result.current.open());
    act(() => { window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(page.result.current.opening).toBe(false);
    vi.advanceTimersByTime(60_000);
    expect(assign).not.toHaveBeenCalled();
    // Track opens it again, as a new document: the page was left in its place once.
    act(() => page.result.current.open());
    expect(assign).toHaveBeenCalledOnce();
    page.unmount();
  });

  it.each(['beforeunload', 'pagehide'])('and leaves a load the browser has begun meanwhile alone (%s)', (leaving) => {
    vi.useFakeTimers();
    const page = renderHook(() => useLanding('en', field));
    act(() => page.result.current.open());
    // The router found a newer build and loads the landing itself, or the reader tapped a link.
    window.dispatchEvent(new Event(leaving));
    vi.advanceTimersByTime(60_000);
    expect(assign).not.toHaveBeenCalled();
    page.unmount();
  });

  it.each([
    ['a sign-in is saved', signIn],
    ['the reader came back to the page from the landing', () => { left.inPlace = true; }],
  ])('as a new document at once where %s', (_, given) => {
    given();
    const page = renderHook(() => useLanding('en', field));
    act(() => page.result.current.open());
    expect(assign).toHaveBeenCalledExactlyOnceWith('/home');
    expect(router.push).not.toHaveBeenCalled();
    // The browser shows that it loads something.
    expect(page.result.current.opening).toBe(false);
    page.unmount();
  });
});
