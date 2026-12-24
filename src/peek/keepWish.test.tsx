import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AuthChangeEvent, GoTrueClient, Session } from '@supabase/auth-js';
import { useMemo } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth, type AuthConfig } from '../auth/AuthContext';
import { SignInScreen } from '../components/SignInScreen';
import { carrierInfo } from '../lib/carriers';
import { signInsFor } from '../lib/signInWish';
import { LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { KeepPendingParcel } from './KeepPending';
import { ParcelLinkError } from './links';
import { BringAlongParcels } from './parcel/BringAlong';
import { markOffered } from './parcel/deviceParcels';
import { KeepSheet } from './parcel/Keep';
import { clearPendingKeep, pendingKeep } from './pending';
import { clearPendingAdd, rememberPendingAdd, stepWish, takePendingAdd } from './pendingAdd';
import { forgetAllRecents, recentFor, rememberParcel, renameParcel } from './recents';

/** One browser tab, used by one person after another: who gets the parcel the first asked to keep. */

const mocks = vi.hoisted(() => ({ claim: vi.fn(), retryLoad: vi.fn() }));
vi.mock('./links', async (original) => ({ ...await original<typeof import('./links')>(), claimParcelLinks: mocks.claim }));
vi.mock('../store/ParcelsContext', () => ({ useParcels: () => ({ retryLoad: mocks.retryLoad }) }));
vi.mock('../lib/pushNotifications', async (original) => ({
  ...await original<typeof import('../lib/pushNotifications')>(), getNotificationPreferences: vi.fn(), saveNotificationPreferences: vi.fn(),
}));

const CONFIG: AuthConfig = { url: 'https://project.supabase.example', publishableKey: 'public-key', googleEnabled: true, appleEnabled: false, emailOtpEnabled: true };
const session = (id: string) => ({ access_token: `token-${id}`, refresh_token: 'refresh', expires_in: 3600, token_type: 'bearer', user: { id, email: `${id}@example.test` } }) as unknown as Session;

let signedIn: Session | null = null;
let emit: (event: AuthChangeEvent, session: Session | null) => void = () => undefined;
const verifyOtp = vi.fn();
const client = {
  auth: {
    getSession: async () => ({ data: { session: signedIn }, error: null }),
    onAuthStateChange: (callback: typeof emit) => { emit = callback; return { data: { subscription: { unsubscribe: () => undefined } } }; },
    signInWithOAuth: async () => ({ data: {}, error: null }),
    signInWithOtp: async () => ({ error: null }),
    verifyOtp,
    updateUser: async () => ({ data: { user: null }, error: null }),
    signOut: async () => ({ error: null }),
    admin: { signOut: async () => ({ error: null }) },
  },
} as unknown as { auth: GoTrueClient };

/** What the tab shows: the parcel's sign-in sheet or the general sign-in for a visitor, the deliveries for an account. */
function Tab({ sheet }: { sheet: boolean }) {
  const auth = useAuth();
  const userId = auth.user?.id;
  const { getAccessToken } = auth;
  const account = useMemo(() => userId ? { userId, getAccessToken } : null, [userId, getAccessToken]);
  if (account) {
    return <>
      <p>Deliveries of {account.userId}</p>
      <button type="button" onClick={() => void auth.signOut()}>Sign out</button>
      <KeepPendingParcel auth={account} />
      <BringAlongParcels auth={account} />
    </>;
  }
  const methods = { configured: true, googleEnabled: true, emailOtpEnabled: true, signInWithGoogle: auth.signInWithGoogle, sendCode: auth.sendCode, verifyCode: auth.verifyCode };
  return sheet
    ? <KeepSheet linkId={LINK_ID} carrier={carrierInfo('dhl', 'en')} title="Coffee beans" summary="In transit" methods={methods} onClose={() => undefined} />
    : <SignInScreen {...signInsFor(methods, stepWish)} />;
}

/** A page load in the tab, at the parcel's sheet or the general sign-in; `from` a provider that signed someone in. */
async function load({ sheet = false, from }: { sheet?: boolean; from?: string } = {}) {
  cleanup();
  window.history.replaceState(null, '', from ? '/?code=from-the-provider' : '/');
  if (from) signedIn = session(from);
  render(<AuthProvider config={CONFIG} client={client}><Tab sheet={sheet} /></AuthProvider>);
  await act(async () => { await Promise.resolve(); });
}

const leaveForGoogle = () => userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));

async function enterCode(id: string, wrongFirst = false) {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Sign in with email' }));
  await user.type(screen.getByLabelText('Email address'), `${id}@example.test`);
  await user.click(screen.getByRole('button', { name: 'Email me a code' }));
  const code = await screen.findByLabelText('Sign-in code');
  if (wrongFirst) {
    verifyOtp.mockResolvedValueOnce({ data: { session: null }, error: new Error('Token has expired or is invalid') });
    await user.type(code, '000000');
    await user.click(screen.getByRole('button', { name: 'View my parcels' }));
    await screen.findByRole('alert');
    await user.clear(code);
  }
  // As the SDK does, the listener hears of the session before the call answers.
  verifyOtp.mockImplementationOnce(async () => {
    signedIn = session(id);
    emit('SIGNED_IN', signedIn);
    return { data: { session: signedIn }, error: null };
  });
  await user.type(code, '123456');
  await user.click(screen.getByRole('button', { name: 'View my parcels' }));
}

async function signOut() {
  signedIn = null;
  await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
}

const claimers = () => mocks.claim.mock.calls.map(([, auth]) => (auth as { userId: string }).userId);
const question = () => screen.findByRole('dialog', { name: 'Bring these parcels too?' }, { timeout: 3_000 });

beforeEach(() => {
  signedIn = null;
  verifyOtp.mockReset();
  mocks.claim.mockReset().mockImplementation(async (links: { id: string }[]) => links.map(({ id }) => ({ id, outcome: 'kept', packageId: 'p1' })));
  rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView() });
  renameParcel(LINK_ID, 'Coffee beans');
});
afterEach(() => {
  cleanup();
  clearPendingKeep();
  clearPendingAdd();
  forgetAllRecents();
  sessionStorage.clear();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('a parcel to keep after signing in', () => {
  it('joins the account of whoever asked, back from the provider', async () => {
    await load({ sheet: true });
    await leaveForGoogle();
    await load({ from: 'ada' });
    await waitFor(() => expect(recentFor(LINK_ID)).toBeNull());
    expect(claimers()).toEqual(['ada']);
    expect(pendingKeep()).toBeNull();
  });

  it('joins it with an emailed code, a wrong one first', async () => {
    await load({ sheet: true });
    await enterCode('ada', true);
    await waitFor(() => expect(recentFor(LINK_ID)).toBeNull());
    expect(claimers()).toEqual(['ada']);
  });

  it('joins it after a page loaded again, and a provider left once', async () => {
    await load({ sheet: true });
    await leaveForGoogle();
    await load({ sheet: true });
    await enterCode('ada');
    await waitFor(() => expect(recentFor(LINK_ID)).toBeNull());
    expect(claimers()).toEqual(['ada']);
  });

  it('is tried again for the same account when no answer came, and stays on the device until one does', async () => {
    mocks.claim.mockRejectedValueOnce(new ParcelLinkError('offline'));
    await load({ sheet: true });
    await leaveForGoogle();
    await load({ from: 'ada' });
    await waitFor(() => expect(mocks.claim).toHaveBeenCalledOnce());
    expect(recentFor(LINK_ID)).not.toBeNull();
    await load();
    await waitFor(() => expect(recentFor(LINK_ID)).toBeNull());
    expect(claimers()).toEqual(['ada', 'ada']);
  });

  it('is asked about, not taken, when the one who asked gave up and someone else signed in', async () => {
    await load({ sheet: true });
    await leaveForGoogle();
    await load();
    await enterCode('ben');
    const asked = await question();
    expect(within(asked).getByText('Coffee beans')).toBeVisible();
    expect(mocks.claim).not.toHaveBeenCalled();
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY });
    expect(pendingKeep()).toBeNull();
  });

  it('is asked about though the device had asked before, so the one who comes back another way still gets it', async () => {
    markOffered([LINK_ID]);
    await load({ sheet: true });
    await leaveForGoogle();
    await load();
    await enterCode('ada');
    await userEvent.click(within(await question()).getByRole('button', { name: 'Add 1 parcel' }));
    await waitFor(() => expect(recentFor(LINK_ID)).toBeNull());
    expect(claimers()).toEqual(['ada']);
  });

  it('is asked about when an hour went by at the provider', async () => {
    await load({ sheet: true });
    await leaveForGoogle();
    const later = Date.now() + 61 * 60_000;
    const clock = vi.spyOn(Date, 'now').mockReturnValue(later);
    await load({ from: 'ada' });
    await question();
    expect(mocks.claim).not.toHaveBeenCalled();
    clock.mockRestore();
  });

  it('is asked about when no answer came for the first account and another signs in', async () => {
    mocks.claim.mockRejectedValueOnce(new ParcelLinkError('offline'));
    await load({ sheet: true });
    await leaveForGoogle();
    await load({ from: 'ada' });
    await waitFor(() => expect(mocks.claim).toHaveBeenCalledOnce());
    await signOut();
    await enterCode('ben');
    await question();
    expect(claimers()).toEqual(['ada']);
    expect(recentFor(LINK_ID)).not.toBeNull();
  });

  it('is asked about when someone signs in in another tab', async () => {
    await load({ sheet: true });
    await leaveForGoogle();
    await load();
    signedIn = session('ben');
    act(() => emit('SIGNED_IN', signedIn));
    await question();
    expect(mocks.claim).not.toHaveBeenCalled();
  });
});

describe('a text to add after signing in', () => {
  it('is for the account the sign-in step was opened for, a page loaded again included', async () => {
    rememberPendingAdd('1ZDEMO202600000001', { step: true });
    await load();
    await load();
    await enterCode('ada');
    await screen.findByText('Deliveries of ada');
    expect(takePendingAdd('ada')).toBe('1ZDEMO202600000001');
  });

  it('is not shown to someone who signed in another way', async () => {
    rememberPendingAdd('1ZDEMO202600000001');
    await load();
    await enterCode('ben');
    await screen.findByText('Deliveries of ben');
    expect(takePendingAdd('ben')).toBeNull();
  });
});
