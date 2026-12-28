import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { accountsLeft, forgetLeft, leaveOtherAccounts, leftWithAlerts, noteSent, sentEndpoint } from './pushAccounts';

const ENDPOINT = 'https://push.example/this-browser';
const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const requests = () => vi.mocked(fetch).mock.calls.map(([path, init]) => [init?.method, path, JSON.parse(String(init?.body))]);
const leaving = (userId: string, endpoint = ENDPOINT) => ['DELETE', '/api/public/push/subscriptions', { userId, endpoint }];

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
  expect(requests()).toEqual([leaving('user-2', 'https://push.example/older')]);
  expect(sentEndpoint('user-1')).toBe(ENDPOINT);
});

it('has nothing to bring back for an account whose alerts were already off here', async () => {
  vi.mocked(fetch).mockResolvedValueOnce(answer({ had: false }));
  await leaveOtherAccounts(() => null);
  expect(leftWithAlerts('user-1')).toBe(false);
  expect(sentEndpoint('user-1')).toBeNull();
});

it.each([
  ['the network is away', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['the server refuses', async () => answer({ error: 'Too many requests' }, 429)],
  ['the server fails', async () => answer({ error: 'Unavailable' }, 503)],
])('tries again the next time when %s', async (_case, refusal) => {
  vi.mocked(fetch).mockImplementationOnce(refusal);
  await leaveOtherAccounts(() => null);
  expect(leftWithAlerts('user-1')).toBe(false);
  expect(sentEndpoint('user-1')).toBe(ENDPOINT);

  await leaveOtherAccounts(() => null);
  expect(requests()).toEqual([leaving('user-1'), leaving('user-1')]);
  expect(leftWithAlerts('user-1')).toBe(true);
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
