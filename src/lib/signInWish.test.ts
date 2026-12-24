import { afterEach, describe, expect, it, vi } from 'vitest';
import { isWishOf, newWish, SIGN_IN_WISH_STORAGE_KEY, signedInAs, signInBegins, signInCompletes, signInFor, signInsFor } from './signInWish';

const now = Date.parse('2026-12-24T09:00:00Z');
const begin = (wish: string | null, at = now) => signInFor(wish, () => signInBegins(at));

afterEach(() => { signedInAs(null); sessionStorage.clear(); vi.restoreAllMocks(); });

describe('what a visitor asked for before signing in', () => {
  it('is the account’s that came of the sign-in begun for it, and nobody else’s', () => {
    const wish = newWish();
    expect(isWishOf(wish, 'user-1')).toBe(false);
    begin(wish);
    expect(isWishOf(wish, 'user-1')).toBe(false);
    signInCompletes('user-1', now + 1_000);
    signedInAs('user-1');
    expect(isWishOf(wish, 'user-1')).toBe(true);
    expect(isWishOf(wish, 'user-2')).toBe(false);
    expect(isWishOf(undefined, 'user-1')).toBe(false);
    // A page loaded again finds the same account.
    signedInAs('user-1');
    expect(isWishOf(wish, 'user-1')).toBe(true);
  });

  it('is nobody’s once another sign-in began in the tab, or an account came without one', () => {
    const wish = newWish();
    begin(wish);
    begin(null);
    signInCompletes('user-2', now);
    expect(isWishOf(wish, 'user-2')).toBe(false);

    begin(wish);
    // Signed in in another tab.
    signedInAs('user-2');
    expect(isWishOf(wish, 'user-2')).toBe(false);
  });

  it('ends when its account leaves the page', () => {
    const wish = newWish();
    begin(wish);
    signInCompletes('user-1', now);
    signedInAs('user-1');
    signedInAs(null);
    expect(isWishOf(wish, 'user-1')).toBe(false);
    signInCompletes('user-2', now);
    expect(isWishOf(wish, 'user-2')).toBe(false);
  });

  it('waits an hour at a provider’s page', () => {
    const wish = newWish();
    begin(wish);
    signInCompletes('user-1', now + 60 * 60_000 - 1);
    expect(isWishOf(wish, 'user-1')).toBe(true);
    begin(wish);
    signInCompletes('user-1', now + 60 * 60_000);
    expect(isWishOf(wish, 'user-1')).toBe(false);
  });

  it('is the signed-in account’s own when it asks', () => {
    signedInAs('user-1');
    const wish = newWish();
    expect(isWishOf(wish, 'user-1')).toBe(true);
    expect(isWishOf(wish, 'user-2')).toBe(false);
  });

  it('lasts as long as the page without usable storage', () => {
    const denied = () => { throw new DOMException('denied', 'SecurityError'); };
    vi.spyOn(window.sessionStorage, 'getItem').mockImplementation(denied);
    vi.spyOn(window.sessionStorage, 'setItem').mockImplementation(denied);
    vi.spyOn(window.sessionStorage, 'removeItem').mockImplementation(denied);
    const wish = newWish();
    begin(wish);
    signInCompletes('user-1', now);
    expect(isWishOf(wish, 'user-1')).toBe(true);
    signedInAs(null);
    expect(isWishOf(wish, 'user-1')).toBe(false);
  });

  it('holds no text or parcel in the tab', () => {
    begin('a-wish');
    expect(JSON.parse(sessionStorage.getItem(SIGN_IN_WISH_STORAGE_KEY)!)).toEqual({ wish: 'a-wish', at: now });
    begin(null);
    expect(sessionStorage.getItem(SIGN_IN_WISH_STORAGE_KEY)).toBeNull();
  });
});

it('notes the wish just before each way to sign in starts', async () => {
  const wish = newWish();
  const noted = vi.fn(() => wish);
  const start = vi.fn(async () => signInBegins());
  const verify = vi.fn(async (...values: [email: string, code: string]) => { void values; signInBegins(); });
  const methods = signInsFor({ configured: true, signInWithGoogle: start, signInWithApple: start, signInWithOidc: undefined, verifyCode: verify }, noted);
  expect(methods.signInWithOidc).toBeUndefined();
  expect(methods.configured).toBe(true);
  for (const go of [() => methods.signInWithGoogle!(), () => methods.signInWithApple!(), () => methods.verifyCode('reader@example.test', '123456')]) {
    noted.mockClear();
    await go();
    expect(noted).toHaveBeenCalledOnce();
    signInCompletes('user-1');
    expect(isWishOf(wish, 'user-1')).toBe(true);
  }
  expect(verify).toHaveBeenCalledWith('reader@example.test', '123456');
});
