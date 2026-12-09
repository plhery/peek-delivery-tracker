import { afterEach, describe, expect, it, vi } from 'vitest';
import { rememberStoreLaunch, webStore } from './webStore';

/** Peek opened as the installed app, or in a browser tab. */
function installed(standalone: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: standalone && query === '(display-mode: standalone)' }));
}

afterEach(() => { vi.unstubAllGlobals(); });

describe('the store the installed web app came from', () => {
  it('is the Microsoft Store once Edge opened Peek as its app, on every later launch', () => {
    installed(true);
    expect(webStore()).toBeUndefined();
    rememberStoreLaunch('app-info://platform/microsoft-store');
    expect(webStore()).toBe('microsoft');
    rememberStoreLaunch('');
    expect(webStore()).toBe('microsoft');
  });

  it('is none in a browser tab, or for an app the browser installed', () => {
    rememberStoreLaunch('https://www.bing.com/');
    installed(true);
    expect(webStore()).toBeUndefined();
    rememberStoreLaunch('app-info://platform/microsoft-store');
    installed(false);
    expect(webStore()).toBeUndefined();
  });
});
