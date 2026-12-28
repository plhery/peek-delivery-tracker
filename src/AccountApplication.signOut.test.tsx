import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { GoTrueClient, Session } from '@supabase/auth-js';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApiApplication } from './ApiApplication';
import { AuthProvider } from './auth/AuthContext';
import { leftWithAlerts, noteSent } from './lib/pushAccounts';
import './test/accountCode';
import './test/frontDoor';

vi.mock('./App', () => ({
  default: ({ onSignOut, onExportAccount }: { onSignOut: () => Promise<void>; onExportAccount: () => Promise<void> }) => <>
    <button type="button" onClick={() => void onSignOut()}>Sign out</button>
    <button type="button" onClick={() => void onExportAccount().catch(() => undefined)}>Export</button>
  </>,
}));
vi.mock('./store/ParcelsContext', () => ({
  ParcelsProvider: ({ children }: { children: ReactNode }) => children,
  useParcels: () => ({ parcels: [], loading: false, retryLoad: vi.fn() }),
}));

const ENDPOINT = 'https://push.example/this-browser';
const SESSION = {
  access_token: 'access-token', refresh_token: 'refresh-token', expires_in: 3600, token_type: 'bearer',
  user: { id: '10000000-0000-0000-0000-000000000001', email: 'owner@example.test', user_metadata: { locale: 'en' } },
} as unknown as Session;

const EXPIRED = 'Your session has expired. Sign in again to continue.';

const unsubscribe = vi.fn().mockResolvedValue(true);
const asked = (address: string) => vi.mocked(fetch).mock.calls.filter(([path, init]) => path === address && init?.method === 'DELETE');
const removals = () => asked('/api/push/subscriptions');
/** Requests that take the account off this browser without its sign-in. */
const leaves = () => asked('/api/public/push/subscriptions');
/** How the server answers the removal of the browser's push registration. */
let removal: (init: RequestInit) => Promise<Response>;
/** How it answers the account's export, a request of the session. */
let exportStatus = 404;

beforeEach(() => {
  unsubscribe.mockClear();
  removal = async () => new Response('{"ok":true}');
  exportStatus = 404;
  vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>(async (path, init) => path === '/api/push/subscriptions' && init?.method === 'DELETE'
    ? removal(init)
    : path === '/api/public/push/subscriptions' ? new Response('{"had":true}')
      : new Response('{}', { status: path === '/api/account/export' ? exportStatus : 404 })));
  vi.stubGlobal('Notification', { permission: 'default' });
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: {
    getRegistration: async () => ({ pushManager: { getSubscription: async () => ({ endpoint: ENDPOINT, unsubscribe }) } }),
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
  } });
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

async function signedIn() {
  const auth = {
    getSession: vi.fn().mockResolvedValue({ data: { session: SESSION }, error: null }),
    refreshSession: vi.fn().mockResolvedValue({ data: { session: SESSION }, error: null }),
    onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
  };
  render(<AuthProvider config={null} client={{ auth } as unknown as { auth: GoTrueClient }}><ApiApplication /></AuthProvider>);
  await screen.findByRole('button', { name: 'Sign out' });
  return auth;
}

it('removes the browser’s push registration from the account when signing out, though the session has ended', async () => {
  noteSent(SESSION.user.id, { endpoint: ENDPOINT, locale: 'en' });
  await signedIn();
  await userEvent.setup().click(screen.getByRole('button', { name: 'Sign out' }));
  await waitFor(() => expect(removals()).toHaveLength(1));
  const [, init] = removals()[0];
  expect(init!.body).toBe(JSON.stringify({ endpoint: ENDPOINT }));
  expect(new Headers(init!.headers).get('Authorization')).toBe('Bearer access-token');
  expect(init!.signal!.aborted).toBe(false);
  await waitFor(() => expect(unsubscribe).toHaveBeenCalledOnce());
  expect(screen.queryByText(EXPIRED)).not.toBeInTheDocument();
  // The reader's own choice: nothing is noted to bring the alerts back.
  expect(leaves()).toHaveLength(0);
  expect(leftWithAlerts(SESSION.user.id)).toBe(false);
});

it('says why and stops the account’s alerts here when the server refuses its session, and notes them for its return', async () => {
  noteSent(SESSION.user.id, { endpoint: ENDPOINT, locale: 'en' });
  exportStatus = 401;
  await signedIn();
  await userEvent.setup().click(screen.getByRole('button', { name: 'Export' }));
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull());
  expect(await screen.findByText(EXPIRED)).toBeInTheDocument();
  await waitFor(() => expect(leftWithAlerts(SESSION.user.id)).toBe(true));
  expect(leaves()).toHaveLength(1);
  const [, init] = leaves()[0];
  expect(JSON.parse(String(init!.body))).toEqual({ userId: SESSION.user.id, endpoint: ENDPOINT, replaced: false });
  expect(removals()).toHaveLength(0);
  // The browser's subscription also carries the alerts it turned on for parcel links.
  expect(unsubscribe).not.toHaveBeenCalled();
});

it.each([
  ['ends the account when its session can’t be renewed either, as one deleted on another device', { code: 'refresh_token_not_found', status: 400 }, true],
  ['keeps the account when the renewal fails on the way', { status: 0 }, false],
  ['keeps the account when another tab has renewed the session', { code: 'refresh_token_already_used', status: 400 }, false],
])('%s', async (_case, error, ends) => {
  exportStatus = 401;
  const { refreshSession } = await signedIn();
  refreshSession.mockResolvedValue({ data: { session: null }, error: Object.assign(new Error('Invalid Refresh Token'), error) });
  await userEvent.setup().click(screen.getByRole('button', { name: 'Export' }));
  await waitFor(() => expect(refreshSession).toHaveBeenCalledOnce());
  await act(async () => { await new Promise((resolve) => { setTimeout(resolve, 20); }); });
  expect(screen.queryByRole('button', { name: 'Sign out' }) === null).toBe(ends);
});

it.each([['a refusal of another kind', 403], ['too many requests', 429], ['a fault of the server', 503]])('keeps the account and its alerts after %s', async (_case, status) => {
  noteSent(SESSION.user.id, { endpoint: ENDPOINT, locale: 'en' });
  exportStatus = status;
  await signedIn();
  await userEvent.setup().click(screen.getByRole('button', { name: 'Export' }));
  await waitFor(() => expect(vi.mocked(fetch).mock.calls.some(([path]) => path === '/api/account/export')).toBe(true));
  await act(async () => { await new Promise((resolve) => { setTimeout(resolve, 20); }); });
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  expect([...leaves(), ...removals()]).toHaveLength(0);
});

it.each(['away', 'silent'])('leaves the account at once with the network %s', async (network) => {
  removal = () => network === 'away' ? Promise.reject(new TypeError('Failed to fetch')) : new Promise(() => undefined);
  await signedIn();
  await act(async () => { screen.getByRole('button', { name: 'Sign out' }).click(); });
  expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
  // The account's alerts stop here all the same.
  if (network === 'away') await waitFor(() => expect(unsubscribe).toHaveBeenCalledOnce());
});
