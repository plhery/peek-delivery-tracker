// The account's sign-in with the real auth SDK, against a stand-in for its server. Two tabs are two applications in one
// window: they share localStorage and the SDK's messages between tabs.
import { act, cleanup, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import '@supabase/auth-js';
import { ApiApplication } from './ApiApplication';
import { AuthProvider } from './auth/AuthContext';
import './test/accountCode';
import './test/frontDoor';

vi.mock('./App', () => ({
  default: ({ onSignOut, onExportAccount, signIn }: {
    onSignOut: () => Promise<void>; onExportAccount: () => Promise<void>; signIn: { verifyCode: (email: string, code: string) => Promise<void> };
  }) => <>
    <button type="button" onClick={() => void signIn.verifyCode('owner@example.test', '123456')}>Sign in again</button>
    <button type="button" onClick={() => void onSignOut()}>Sign out</button>
    <button type="button" onClick={() => void onExportAccount().catch(() => undefined)}>Ask</button>
  </>,
}));
vi.mock('./store/ParcelsContext', () => ({
  ParcelsProvider: ({ children }: { children: ReactNode }) => children,
  useParcels: () => ({ parcels: [], loading: false, retryLoad: vi.fn() }),
}));

const USER = { id: '10000000-0000-0000-0000-000000000001', email: 'owner@example.test', user_metadata: { locale: 'en' } };
const EXPIRED = 'Your session has expired. Sign in again to continue.';
const HOUR = 3600;
const now = () => Math.floor(Date.now() / 1000);
const part = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const nextTurn = globalThis.setImmediate;

/** The session each live refresh token belongs to. */
let sessions: Map<string, string>;
let issued = 0;
let file = 0;
let key = '';
/** What stands between the page and the auth server. */
let wayToAuth: (answer: () => Response, signal?: AbortSignal | null) => Response | Promise<Response>;
/** The next requests to Peek refused though their token is good, as after a server lost what it knew. */
let refusals = 0;

function issue(session: string, life = HOUR) {
  const refresh = `refresh-${++issued}`;
  sessions.set(refresh, session);
  const expires = now() + life;
  return {
    access_token: `${part({ alg: 'HS256' })}.${part({ sub: USER.id, session_id: session, exp: expires })}.sig`,
    refresh_token: refresh, expires_in: life, expires_at: expires, token_type: 'bearer', user: USER,
  };
}
/** A refusal of Auth's own. */
const refuse = (status: number, code: string) => () => Response.json({ code, message: code }, { status, headers: { 'x-supabase-api-version': '2024-01-01' } });
function renew(refresh: string) {
  const session = sessions.get(refresh);
  return session ? Response.json(issue(session)) : refuse(400, 'refresh_token_not_found')();
}
function known(authorization: string | null) {
  const { session_id: session, exp } = JSON.parse(atob(authorization!.split('.')[1])) as { session_id: string; exp: number };
  return exp > now() && [...sessions.values()].includes(session);
}
const after = (ms: number, then: typeof wayToAuth = (answer) => answer()): typeof wayToAuth => async (answer, signal) => {
  await new Promise<void>((resolve, reject) => {
    setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => reject(signal.reason));
  });
  return then(answer, signal);
};
const down: typeof wayToAuth = () => { throw new TypeError('Failed to fetch'); };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
  vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(new DOMException('Timed out', 'TimeoutError')), ms);
    return controller.signal;
  });
  // The SDK of the test before listens on: each test has a saved sign-in of its own.
  key = `sb-auth${++file}-auth-token`;
  sessions = new Map();
  wayToAuth = (answer) => answer();
  refusals = 0;
  vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>(async (input, init) => {
    const { pathname } = new URL(String(input), 'https://peek.example');
    if (pathname === '/auth/v1/token') return wayToAuth(() => renew((JSON.parse(String(init?.body)) as { refresh_token: string }).refresh_token), init?.signal);
    if (pathname === '/auth/v1/verify') return Response.json(issue('again'));
    if (pathname === '/auth/v1/user') return Response.json(USER);
    if (pathname !== '/api/account/export') return Response.json({}, { status: pathname.startsWith('/auth/') ? 200 : 404 });
    if (refusals > 0) refusals -= 1;
    else if (known(new Headers(init?.headers).get('Authorization'))) return Response.json({}, { status: 404 });
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }));
  vi.stubGlobal('Notification', { permission: 'default' });
});
afterEach(async () => {
  cleanup();
  await pass(1);
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** Time goes by, with the messages between tabs it brings. */
async function pass(seconds: number) {
  await act(async () => {
    for (let step = 0; step < seconds * 2; step++) {
      await vi.advanceTimersByTimeAsync(500);
      for (let turn = 0; turn < 4; turn++) await new Promise((resolve) => { nextTurn(resolve); });
    }
  });
}
function saveSignIn(life = HOUR - 60) {
  localStorage.setItem(key, JSON.stringify(issue('first', life)));
}
async function openTab() {
  const config = { url: `https://auth${file}.example`, publishableKey: 'public', googleEnabled: true, appleEnabled: false, emailOtpEnabled: true };
  const { container } = render(<AuthProvider config={config}><ApiApplication /></AuthProvider>, { container: document.body.appendChild(document.createElement('div')) });
  await pass(1);
  const page = within(container);
  const press = (name: string) => { act(() => { page.getByRole('button', { name }).click(); }); return pass(1); };
  return { press, signedIn: () => page.queryByRole('button', { name: 'Sign out' }) !== null };
}

it.each([['whose token still seems good', HOUR - 60], ['out of date as the page opens', -60]])('leaves, and says why, once the session is gone for good: one %s', async (_, life) => {
  saveSignIn(life);
  sessions.clear();
  const tab = await openTab();
  if (life > 0) await tab.press('Ask');
  expect(tab.signedIn()).toBe(false);
  expect(screen.getByText(EXPIRED)).toBeInTheDocument();
});

it.each([
  ['the network is down', down],
  ['its gateway answers 502', () => new Response('<html></html>', { status: 502 })],
  ['its answer takes too long', after(12_000)],
  ['its answer is lost', (answer) => { answer(); throw new TypeError('Failed to fetch'); }],
] satisfies [string, typeof wayToAuth][])('stays signed in while the auth server can’t renew the token: %s', async (_, way) => {
  saveSignIn();
  const tab = await openTab();
  wayToAuth = way;
  refusals = 1;
  await tab.press('Ask');
  await pass(60);
  wayToAuth = (answer) => answer();
  await tab.press('Ask');
  expect(tab.signedIn()).toBe(true);
  expect(screen.queryByText(EXPIRED)).not.toBeInTheDocument();
});

it.each([
  ['a limit reached', refuse(429, 'over_request_rate_limit')],
  ['too many renewals at once', refuse(409, 'conflict')],
  ['a gateway’s 403', () => Response.json({ message: 'Access is forbidden.' }, { status: 403 })],
  ['a proxy’s 404', () => new Response('404 page not found', { status: 404 })],
] satisfies [string, typeof wayToAuth][])('stays signed in when a token out of date is refused for no fault of the session: %s', async (_, way) => {
  saveSignIn(-60);
  const before = issued;
  wayToAuth = way;
  const tab = await openTab();
  await pass(100);
  expect(tab.signedIn()).toBe(true);
  wayToAuth = (answer) => answer();
  await pass(90);
  expect(sessions.get((JSON.parse(localStorage.getItem(key)!) as { refresh_token: string }).refresh_token)).toBe('first');
  expect(issued).toBeGreaterThan(before);
  expect(screen.queryByText(EXPIRED)).not.toBeInTheDocument();
});

it.each([[403, 'user_banned'], [400, 'session_expired'], [400, 'refresh_token_already_used']])('leaves when Auth itself refuses the session: %s %s', async (status, code) => {
  saveSignIn(-60);
  wayToAuth = refuse(status, code);
  const tab = await openTab();
  expect(tab.signedIn()).toBe(false);
  expect(screen.getByText(EXPIRED)).toBeInTheDocument();
});

it('keeps the new sign-in when a tab hears only then that the old session is gone', async () => {
  saveSignIn();
  const [asking, other] = [await openTab(), await openTab()];
  sessions.clear();
  wayToAuth = after(4_000);
  await asking.press('Ask');
  await other.press('Sign in again');
  await pass(6);
  expect([asking.signedIn(), other.signedIn()]).toEqual([true, true]);
  expect(sessions.get((JSON.parse(localStorage.getItem(key)!) as { refresh_token: string }).refresh_token)).toBe('again');
  expect(screen.queryByText(EXPIRED)).not.toBeInTheDocument();
});

it('leaves without a word in the tab beside one signed out on purpose', async () => {
  saveSignIn();
  const [one, other] = [await openTab(), await openTab()];
  await one.press('Sign out');
  expect([one.signedIn(), other.signedIn()]).toEqual([false, false]);
  expect(screen.queryByText(EXPIRED)).not.toBeInTheDocument();
});
