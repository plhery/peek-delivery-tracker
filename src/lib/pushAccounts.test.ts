import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { accountsLeft, forgetLeft, leaveOtherAccounts, leftWithAlerts, noteRenewalCheck, noteSent, renewalCheckDue, sentEndpoint } from './pushAccounts';

const ENDPOINT = 'https://push.example/this-browser';
const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const requests = () => vi.mocked(fetch).mock.calls.map(([path, init]) => [init?.method, path, JSON.parse(String(init?.body))]);
/** The request that takes an account off, with whether another one is signed in here now. */
const leaving = (userId: string, endpoint = ENDPOINT, replaced = false) => ['DELETE', '/api/public/push/subscriptions', { userId, endpoint, replaced }];

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>(async () => answer({ had: true })));
  noteSent('user-1', { endpoint: ENDPOINT, locale: 'fr' });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); localStorage.clear(); });

it('takes an account that is no longer signed in here off the browser’s subscription, once, and remembers it had alerts', async () => {
  await leaveOtherAccounts(() => null);
  expect(requests()).toEqual([leaving('user-1')]);
  const init = vi.mocked(fetch).mock.calls[0][1]!;
  // It has no sign-in to show, and the page may be left at once.
  expect(new Headers(init.headers).has('Authorization')).toBe(false);
  expect(init.keepalive).toBe(true);
  expect(leftWithAlerts('user-1')).toBe(true);
  expect(sentEndpoint('user-1')).toBeNull();

  await leaveOtherAccounts(() => null);
  expect(fetch).toHaveBeenCalledOnce();
  forgetLeft('user-1');
  expect(leftWithAlerts('user-1')).toBe(false);
});

it('leaves the account that is signed in alone, and takes off the one it replaced', async () => {
  await leaveOtherAccounts(() => 'user-1');
  expect(fetch).not.toHaveBeenCalled();

  noteSent('user-2', { endpoint: 'https://push.example/older', locale: 'pt-br' });
  await leaveOtherAccounts(() => 'user-1');
  expect(requests()).toEqual([leaving('user-2', 'https://push.example/older', true)]);
  expect(sentEndpoint('user-1')).toBe(ENDPOINT);
});

it('has nothing to bring back for an account without notifications here, and tells the server once another signs in', async () => {
  vi.mocked(fetch).mockImplementation(async () => answer({ had: false }));
  await leaveOtherAccounts(() => null);
  expect(leftWithAlerts('user-1')).toBe(false);
  // The alerts it had turned on for single parcels go on until then.
  expect(sentEndpoint('user-1')).toBe(ENDPOINT);

  await leaveOtherAccounts(() => 'user-2');
  expect(requests()).toEqual([leaving('user-1'), leaving('user-1', ENDPOINT, true)]);
  expect(leftWithAlerts('user-1')).toBe(false);
  expect(sentEndpoint('user-1')).toBeNull();
});

it('says an account was replaced also once nobody is signed in any more, unless it was itself signed in since', async () => {
  const failed = async () => answer({ error: 'Unavailable' }, 503);
  vi.mocked(fetch).mockImplementationOnce(failed).mockImplementation(async () => answer({ had: false }));
  await leaveOtherAccounts(() => 'user-2');
  await leaveOtherAccounts(() => null);
  expect(requests()).toEqual([leaving('user-1', ENDPOINT, true), leaving('user-1', ENDPOINT, true)]);
  expect(sentEndpoint('user-1')).toBeNull();

  noteSent('user-1', { endpoint: ENDPOINT, locale: 'fr' });
  vi.mocked(fetch).mockClear().mockImplementationOnce(failed);
  await leaveOtherAccounts(() => 'user-2');
  await leaveOtherAccounts(() => 'user-1');
  await leaveOtherAccounts(() => null);
  expect(requests()).toEqual([leaving('user-1', ENDPOINT, true), leaving('user-1')]);

  // Back, and registered here again before this page looked at who else was: no longer replaced.
  noteSent('user-1', { endpoint: ENDPOINT, locale: 'fr' });
  vi.mocked(fetch).mockClear().mockImplementationOnce(failed);
  await leaveOtherAccounts(() => 'user-2');
  noteSent('user-1', { endpoint: ENDPOINT, locale: 'fr' });
  await leaveOtherAccounts(() => null);
  expect(requests()).toEqual([leaving('user-1', ENDPOINT, true), leaving('user-1')]);
});

it.each([
  ['the network is away', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['the server refuses', async () => answer({ error: 'Too many requests' }, 429)],
  ['the server fails', async () => answer({ error: 'Unavailable' }, 503)],
])('tries again the next time when %s', async (_case, refusal) => {
  noteSent('user-2', { endpoint: ENDPOINT, locale: 'fr' });
  const now = Date.now();
  noteRenewalCheck('user-1', now);
  vi.mocked(fetch).mockImplementationOnce(refusal);
  await leaveOtherAccounts(() => null);
  const [first, second] = requests().map(([, , body]) => (body as { userId: string }).userId);
  // One account's refusal leaves the next to be taken off.
  expect([leftWithAlerts(first), sentEndpoint(first)]).toEqual([false, ENDPOINT]);
  expect([leftWithAlerts(second), sentEndpoint(second)]).toEqual([true, null]);
  // The server may have taken it off all the same: the account asks at its next start here, not a day later.
  expect(renewalCheckDue('user-1', now + 1)).toBe(true);

  await leaveOtherAccounts(() => null);
  expect(requests()).toEqual([leaving(first), leaving(second), leaving(first)]);
  expect(leftWithAlerts(first)).toBe(true);
});

it('lets an account that comes back wait until it was taken off, and passes over one back before its turn', async () => {
  noteSent('user-2', { endpoint: ENDPOINT, locale: 'fr' });
  let signedIn: string | null = null;
  let settle: (response: Response) => void = () => undefined;
  vi.mocked(fetch).mockReturnValueOnce(new Promise((resolve) => { settle = resolve; }));
  void leaveOtherAccounts(() => signedIn);
  let left = false;
  const back = accountsLeft().then(() => { left = true; });
  await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
  expect(left).toBe(false);

  signedIn = 'user-2';
  settle(answer({ had: true }));
  await back;
  expect(requests()).toEqual([leaving('user-1')]);
  expect(sentEndpoint('user-2')).toBe(ENDPOINT);
});

it('asks nothing in a browser whose storage can’t be read', async () => {
  vi.stubGlobal('localStorage', undefined);
  await leaveOtherAccounts(() => null);
  expect(fetch).not.toHaveBeenCalled();
  expect(leftWithAlerts('user-1')).toBe(false);
});
