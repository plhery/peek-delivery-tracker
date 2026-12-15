import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('./analytics', () => ({ trackAction: mocks.track }));

const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0';
const LINUX = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const CHROMEOS = 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const STORE = '9NPEEKSTORE1';

let lib: { prompt: typeof import('./installPrompt'); app: typeof import('./computerApp') };
/** What lets go of the browser's events, for each page load that held them: an earlier load's listeners go with it. */
const releases: Array<() => void> = [];
const hold = () => { releases.push(lib.prompt.holdInstallPrompt()); };

/** A fresh page load in a browser that says it runs on `userAgent`, in a tab or as the installed app. */
async function load(userAgent: string, { standalone = false, platform = undefined as string | undefined } = {}) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  Object.defineProperty(navigator, 'userAgentData', { configurable: true, value: platform ? { platform } : undefined });
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: standalone && query === '(display-mode: standalone)' }));
  vi.resetModules();
  lib = { prompt: await import('./installPrompt'), app: await import('./computerApp') };
}

/** The browser's install prompt, which the reader answers with `outcome`. */
function browserPrompt(outcome: 'accepted' | 'dismissed') {
  return { prompt: vi.fn(async () => {}), userChoice: Promise.resolve({ outcome }) };
}

const offer = (microsoftStore?: string) => renderHook(() => lib.app.useComputerApp(microsoftStore));
const events = () => mocks.track.mock.calls.map(([name, outcome, spot]) => [name, outcome, spot]);

beforeEach(() => { mocks.track.mockReset(); });
afterEach(() => {
  for (const release of releases.splice(0)) release();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('the offer to install Peek on a computer', () => {
  it('installs it on Windows with the browser’s prompt where the site has no listing, counted, and then offers it no more', async () => {
    await load(WINDOWS);
    const { result } = offer();
    const prompt = browserPrompt('accepted');
    act(() => lib.prompt.holdPromptForTest(prompt));
    expect(result.current).toMatchObject({ system: 'windows', kind: 'prompt' });
    let accepted = false;
    await act(async () => { accepted = await (result.current as { install: (spot: 'landing') => Promise<boolean> }).install('landing'); });
    expect(accepted).toBe(true);
    expect(prompt.prompt).toHaveBeenCalledOnce();
    expect(events()).toEqual([['computer-app-install', 'started', 'landing'], ['computer-app-install', 'accepted', 'landing']]);
    expect(result.current).toBeNull();
    await load(WINDOWS);
    hold();
    expect(offer().result.current).toBeNull();
    expect(offer(STORE).result.current).toBeNull();
  });

  it('counts a dismissed prompt as started alone', async () => {
    await load(LINUX);
    const { result } = offer();
    act(() => lib.prompt.holdPromptForTest(browserPrompt('dismissed')));
    expect(result.current).toMatchObject({ system: 'linux', kind: 'prompt' });
    await act(async () => { await (result.current as { install: (spot: 'settings') => Promise<boolean> }).install('settings'); });
    expect(events()).toEqual([['computer-app-install', 'started', 'settings']]);
    expect(result.current).toBeNull();
  });

  it('sends Windows to the Microsoft Store where the site has a listing, even where the browser could install it', async () => {
    await load(WINDOWS);
    const { result } = offer(STORE);
    expect(result.current).toMatchObject({ system: 'windows', kind: 'store' });
    expect(offer().result.current).toBeNull();
    act(() => lib.prompt.holdPromptForTest(browserPrompt('accepted')));
    expect(result.current).toMatchObject({ system: 'windows', kind: 'store' });
    expect(offer().result.current).toMatchObject({ system: 'windows', kind: 'prompt' });
    expect((result.current as { href: (spot: 'settings') => string }).href('settings'))
      .toBe('https://apps.microsoft.com/detail/9NPEEKSTORE1?mode=direct&cid=web-settings');
    await load(LINUX);
    expect(offer(STORE).result.current).toBeNull();
  });

  it('offers nothing on a Mac, a phone, in the installed app, or once installed in this browser', async () => {
    for (const userAgent of [MAC, ANDROID]) {
      await load(userAgent);
      act(() => lib.prompt.holdPromptForTest(browserPrompt('accepted')));
      expect(offer(STORE).result.current).toBeNull();
    }
    // An Android tablet asking for desktop pages names Linux, but not as its platform.
    await load(LINUX, { platform: 'Android' });
    act(() => lib.prompt.holdPromptForTest(browserPrompt('accepted')));
    expect(offer(STORE).result.current).toBeNull();
    await load(CHROMEOS, { standalone: true });
    act(() => lib.prompt.holdPromptForTest(browserPrompt('accepted')));
    expect(offer(STORE).result.current).toBeNull();
    localStorage.setItem('peek.appInstalled', '1');
    await load(WINDOWS);
    hold();
    expect(offer(STORE).result.current).toBeNull();
  });

  it('holds the browser’s prompt from the start, and lets it go once the app is installed', async () => {
    await load(CHROMEOS);
    hold();
    const { result } = offer();
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), browserPrompt('accepted'));
    act(() => { window.dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(true);
    expect(result.current).toMatchObject({ system: 'linux', kind: 'prompt' });
    act(() => { window.dispatchEvent(new Event('appinstalled')); });
    expect(result.current).toBeNull();
    expect(localStorage.getItem('peek.appInstalled')).toBe('1');
  });

  it('offers it no more once another tab installed it, and forgets the Store once the browser installs it', async () => {
    localStorage.setItem('peek.installedFrom', 'microsoft');
    await load(WINDOWS);
    hold();
    const { result } = offer(STORE);
    expect(result.current).toMatchObject({ kind: 'store' });
    act(() => { window.dispatchEvent(new StorageEvent('storage', { key: 'peek.appInstalled', newValue: '1' })); });
    expect(result.current).toBeNull();
    act(() => { window.dispatchEvent(new Event('appinstalled')); });
    expect(localStorage.getItem('peek.installedFrom')).toBeNull();
  });
});
