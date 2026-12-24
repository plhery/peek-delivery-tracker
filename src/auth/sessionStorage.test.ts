import { afterEach, describe, expect, it, vi } from 'vitest';
import { SessionStorage, sessionStorageKey } from './sessionStorage';

const URL_NOW = 'https://auth.example.com';

afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

describe('sessionStorageKey', () => {
  it('names the key after the Supabase host when the browser holds no sign-in', () => {
    expect(sessionStorageKey(URL_NOW)).toBe('sb-auth-auth-token');
  });

  it('keeps a sign-in saved before Supabase moved to another host', () => {
    localStorage.setItem('sb-supabase-old-auth-token', '{"refresh_token":"saved"}');
    expect(sessionStorageKey(URL_NOW)).toBe('sb-supabase-old-auth-token');
  });

  it('keeps a sign-in under way, so its return finds the code verifier', () => {
    localStorage.setItem('sb-supabase-old-auth-token-code-verifier', 'verifier');
    expect(sessionStorageKey(URL_NOW)).toBe('sb-supabase-old-auth-token');
  });

  it('prefers a sign-in saved under the host key', () => {
    localStorage.setItem('sb-supabase-old-auth-token', '{"refresh_token":"older"}');
    localStorage.setItem('sb-auth-auth-token', '{"refresh_token":"newer"}');
    expect(sessionStorageKey(URL_NOW)).toBe('sb-auth-auth-token');
  });

  it('leaves a key that was signed out', () => {
    localStorage.setItem('sb-supabase-old-auth-token', '{"refresh_token":"saved"}');
    localStorage.setItem('sb-supabase-old-auth-token.signed-out', 'true');
    expect(sessionStorageKey(URL_NOW)).toBe('sb-auth-auth-token');
  });

  it('falls back to the host key without storage', () => {
    expect(sessionStorageKey(URL_NOW, null)).toBe('sb-auth-auth-token');
  });
});

describe('SessionStorage', () => {
  const KEY = 'sb-auth-auth-token';
  const tab = () => new SessionStorage(KEY);
  /** What the SDK saves: each refresh brings another token of the same session. */
  const session = (id: string, refresh = 0) => JSON.stringify({
    access_token: ['header', btoa(JSON.stringify({ session_id: id, refresh })).replace(/=+$/, ''), 'signature'].join('.'),
    refresh_token: `${id}-${refresh}`,
  });
  const ada = session('ada-1'), ben = session('ben-1');

  it('shares a sign-in between tabs, until one of them signs out', () => {
    const first = tab(), second = tab();
    first.setItem(KEY, ada);
    expect(second.getItem(KEY)).toBe(ada);
    second.setItem(KEY, session('ada-1', 1));
    expect(first.getItem(KEY)).toBe(session('ada-1', 1));
    second.signOut();
    expect(first.getItem(KEY)).toBeNull();
    expect(second.getItem(KEY)).toBeNull();
  });

  it('brings no signed-out account back from another tab once someone starts to sign in', () => {
    const first = tab(), second = tab();
    first.setItem(KEY, ada);
    second.signOut();
    second.allowSignIn();
    expect(first.getItem(KEY)).toBeNull();
    expect(second.getItem(KEY)).toBeNull();
    second.setItem(KEY, ben);
    expect(first.getItem(KEY)).toBe(ben);
    second.signOut();
    second.allowSignIn();
    expect(first.getItem(KEY)).toBeNull();
  });

  it('saves no refresh that another tab had under way when its session was signed out', () => {
    const first = tab(), second = tab();
    first.setItem(KEY, ada);
    second.signOut();
    second.allowSignIn();
    first.setItem(KEY, session('ada-1', 1));
    expect(second.getItem(KEY)).toBeNull();
    second.setItem(KEY, ben);
    first.setItem(KEY, session('ada-1', 1));
    expect(second.getItem(KEY)).toBe(ben);
  });

  it('lets the account that signed out sign in again', () => {
    const only = tab();
    only.setItem(KEY, ada);
    only.signOut();
    only.allowSignIn();
    only.setItem(KEY, session('ada-2'));
    expect(only.getItem(KEY)).toBe(session('ada-2'));
    expect(tab().getItem(KEY)).toBe(session('ada-2'));
  });

  it('signs no open page out when the browser clears what it saved', () => {
    const first = tab(), second = tab();
    first.setItem(KEY, session('older'));
    first.signOut();
    first.allowSignIn();
    first.setItem(KEY, ada);
    localStorage.clear();
    expect(first.getItem(KEY)).toBe(ada);
    first.setItem(KEY, session('ada-1', 1));
    expect(second.getItem(KEY)).toBe(session('ada-1', 1));
  });

  it.each([
    ['refuses to save anything', () => { vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); }); return tab(); }],
    ['has no storage', () => new SessionStorage(KEY, null)],
  ])('keeps the sign-in while the page lives in a browser that %s, until it signs out', (_, open) => {
    const only = open();
    only.setItem(KEY, ada);
    expect(only.getItem(KEY)).toBe(ada);
    only.signOut();
    expect(only.getItem(KEY)).toBeNull();
    only.allowSignIn();
    expect(only.getItem(KEY)).toBeNull();
    only.setItem(KEY, ben);
    expect(only.getItem(KEY)).toBe(ben);
  });

  it('takes a sign-in whose session it cannot read as before', () => {
    const only = tab();
    only.setItem(KEY, 'not a session');
    only.signOut();
    only.allowSignIn();
    only.setItem(KEY, 'not a session either');
    expect(only.getItem(KEY)).toBe('not a session either');
  });
});
