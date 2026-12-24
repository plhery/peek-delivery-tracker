import { afterEach, describe, expect, it } from 'vitest';
import { signedInAs, signInBegins, signInCompletes, signInFor } from '../lib/signInWish';
import { clearPendingAdd, PENDING_ADD_STORAGE_KEY, rememberPendingAdd, stepWish, takePendingAdd } from './pendingAdd';

const now = Date.parse('2026-11-18T22:00:00.000Z');

afterEach(() => { clearPendingAdd(); signedInAs(null); sessionStorage.clear(); });

describe('pendingAdd', () => {
  it('hands what was typed to the deliveries once, for an hour', () => {
    rememberPendingAdd('  1ZDEMO202600000001\n1ZDEMO202600000029 ', { now });
    expect(window.sessionStorage.getItem(PENDING_ADD_STORAGE_KEY)).not.toBeNull();
    expect(takePendingAdd(undefined, now + 59 * 60_000)).toBe('1ZDEMO202600000001\n1ZDEMO202600000029');
    expect(takePendingAdd(undefined, now + 59 * 60_000)).toBeNull();

    rememberPendingAdd('1ZDEMO202600000001', { now });
    expect(takePendingAdd(undefined, now + 60 * 60_000)).toBeNull();
  });

  it('notes nothing for an empty field, and forgets what the visitor took back', () => {
    expect(rememberPendingAdd('   ', { now })).toBeNull();
    expect(takePendingAdd(undefined, now)).toBeNull();
    rememberPendingAdd('1ZDEMO202600000001', { now });
    clearPendingAdd();
    expect(takePendingAdd(undefined, now)).toBeNull();
  });

  it('goes to the account of the sign-in begun for it, and to no other', () => {
    for (const [asks, given] of [['user-1', '1ZDEMO202600000001'], ['user-2', null]] as const) {
      signInFor(rememberPendingAdd('1ZDEMO202600000001', { now }), () => signInBegins(now));
      signInCompletes('user-1', now);
      expect(takePendingAdd(asks, now)).toBe(given);
      // Read once, whoever asked.
      expect(sessionStorage.getItem(PENDING_ADD_STORAGE_KEY)).toBeNull();
    }
  });

  it('is the signed-in account’s that wrote it, on its way to its own deliveries', () => {
    signedInAs('user-1');
    rememberPendingAdd('1ZDEMO202600000001', { now });
    expect(takePendingAdd('user-1', now)).toBe('1ZDEMO202600000001');
    rememberPendingAdd('1ZDEMO202600000001', { now });
    expect(takePendingAdd('user-2', now)).toBeNull();
  });

  it('names its wish to the sign-in step only when that opened for it', () => {
    rememberPendingAdd('1ZDEMO202600000001', { now });
    expect(stepWish(now)).toBeNull();
    const wish = rememberPendingAdd('1ZDEMO202600000001', { step: true, now });
    expect(stepWish(now)).toBe(wish);
    expect(stepWish(now + 60 * 60_000)).toBeNull();
  });
});
