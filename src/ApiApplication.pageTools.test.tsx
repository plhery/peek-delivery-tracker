import { act, render, screen, waitFor, within } from '@testing-library/react';
import type { GoTrueClient, Session } from '@supabase/auth-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import contractFixture from '../contracts/fixtures/delivery-api.json';
import { ApiApplication } from './ApiApplication';
import { AuthProvider } from './auth/AuthContext';
import './test/accountCode';
import './test/frontDoor';
import './test/parcelCode';
import { stubIntersections } from './test/intersections';
import { fakeModelContext } from './test/modelContext';

// Someone signed in, on the landing at its own address: an agent in the browser reads their deliveries there, and
// opens a parcel or Add among them.
const packageRow = contractFixture.packageList.packages[0];
const SESSION = {
  access_token: 'access-token', refresh_token: 'refresh-token', expires_in: 3600, token_type: 'bearer',
  user: { id: '10000000-0000-0000-0000-000000000001', email: 'alex@example.com' },
} as Session;
const CONFIG = { url: 'https://auth.example.test', publishableKey: 'publishable', googleEnabled: true, appleEnabled: false, emailOtpEnabled: true };

function signedIn() {
  const auth = {
    getSession: vi.fn().mockResolvedValue({ data: { session: SESSION }, error: null }),
    onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    refreshSession: vi.fn().mockResolvedValue({ data: { session: SESSION }, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    // A second after signing in, the account's language is saved: a slow run is still here then.
    updateUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
  };
  return { auth } as unknown as { auth: GoTrueClient };
}

async function landing() {
  window.history.replaceState(null, '', '/home');
  const context = fakeModelContext();
  render(<AuthProvider config={CONFIG} client={signedIn()}><ApiApplication /></AuthProvider>);
  await waitFor(() => expect(context.tools.size).toBe(4));
  return context;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  stubIntersections();
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>(async (path) => String(path).startsWith('/api/packages?')
    ? new Response(JSON.stringify({ packages: [packageRow] }))
    : new Response('{}', { status: 404 })));
});
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

describe('an account\'s deliveries for an assistant on the landing', () => {
  it('lists them, and opens a parcel among the deliveries', async () => {
    const { call } = await landing();
    await waitFor(async () => expect(await call('list_parcels', { status: 'all' })).toMatchObject({ parcels: [{ id: packageRow.id, name: 'Coffee beans' }] }));
    await act(() => call('open_parcel', { parcelId: packageRow.id }));
    expect(await screen.findByRole('dialog', { name: 'Coffee beans' })).toBeVisible();
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe(`?parcel=${packageRow.id}`);
  });

  it('opens Add among the deliveries with the number', async () => {
    const { call } = await landing();
    await act(() => call('add_parcel', { trackingNumber: 'LX123456789CN' }));
    const sheet = await screen.findByRole('dialog', { name: 'Add a parcel' });
    expect(within(sheet).getByLabelText(/tracking number or link/i)).toHaveValue('LX123456789CN');
    expect(window.location.pathname).toBe('/');
  });
});
