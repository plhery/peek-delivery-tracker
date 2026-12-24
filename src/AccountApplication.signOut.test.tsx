import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { GoTrueClient, Session } from '@supabase/auth-js';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApiApplication } from './ApiApplication';
import { AuthProvider } from './auth/AuthContext';
import './test/accountCode';
import './test/frontDoor';

vi.mock('./App', () => ({
  default: ({ onSignOut }: { onSignOut: () => Promise<void> }) => <button type="button" onClick={() => void onSignOut()}>Sign out</button>,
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

const unsubscribe = vi.fn().mockResolvedValue(true);
const removals = () => vi.mocked(fetch).mock.calls.filter(([path, init]) => path === '/api/push/subscriptions' && init?.method === 'DELETE');
/** How the server answers the removal of the browser's push registration. */
let removal: (init: RequestInit) => Promise<Response>;

beforeEach(() => {
  unsubscribe.mockClear();
  removal = async () => new Response('{"ok":true}');
  vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>(async (path, init) => path === '/api/push/subscriptions' && init?.method === 'DELETE'
    ? removal(init) : new Response('{}', { status: 404 })));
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
    onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
  };
  render(<AuthProvider config={null} client={{ auth } as unknown as { auth: GoTrueClient }}><ApiApplication /></AuthProvider>);
  await screen.findByRole('button', { name: 'Sign out' });
}

it('removes the browser’s push registration from the account when signing out, though the session has ended', async () => {
  await signedIn();
  await userEvent.setup().click(screen.getByRole('button', { name: 'Sign out' }));
  await waitFor(() => expect(removals()).toHaveLength(1));
  const [, init] = removals()[0];
  expect(init!.body).toBe(JSON.stringify({ endpoint: ENDPOINT }));
  expect(new Headers(init!.headers).get('Authorization')).toBe('Bearer access-token');
  expect(init!.signal!.aborted).toBe(false);
  await waitFor(() => expect(unsubscribe).toHaveBeenCalledOnce());
});

it.each(['away', 'silent'])('leaves the account at once with the network %s', async (network) => {
  removal = () => network === 'away' ? Promise.reject(new TypeError('Failed to fetch')) : new Promise(() => undefined);
  await signedIn();
  await act(async () => { screen.getByRole('button', { name: 'Sign out' }).click(); });
  expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();
  // The account's alerts stop here all the same.
  if (network === 'away') await waitFor(() => expect(unsubscribe).toHaveBeenCalledOnce());
});
