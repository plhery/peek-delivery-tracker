import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';
import type { AuthChangeEvent, Session } from '@supabase/auth-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { accountsLeft, leftWithAlerts, noteSent } from '../lib/pushAccounts';
import { announceNotice, NoticeToast } from '../peek/parcel/Toast';
import { AuthProvider, useAuth } from './AuthContext';
import { SessionStorage } from './sessionStorage';

const client = vi.hoisted(() => ({
  options: [] as unknown[],
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    signInWithOtp: vi.fn(),
    updateUser: vi.fn(),
    signOut: vi.fn(),
    admin: { signOut: vi.fn() },
  },
}));
vi.mock('@supabase/auth-js', () => ({
  AuthClient: class {
    constructor(options: unknown) {
      client.options.push(options);
      return client.auth;
    }
  },
}));

vi.mock('../peek/parcel/Toast', async (load) => {
  const toast = await load<typeof import('../peek/parcel/Toast')>();
  return { ...toast, announceNotice: vi.fn(toast.announceNotice) };
});

const CONFIG = {
  url: 'https://project.supabase.example',
  publishableKey: 'public-key',
  googleEnabled: false,
  appleEnabled: false,
  emailOtpEnabled: true,
};
const STORAGE_KEY = 'sb-project-auth-token';
const SAVED = {
  access_token: 'expired-access-token',
  refresh_token: 'refresh-token',
  expires_at: 1,
  token_type: 'bearer',
  user: { id: 'user-1', email: 'owner@example.test' },
} as unknown as Session;

let emit: (event: AuthChangeEvent, session: Session | null) => void;
let idle: (() => void) | undefined;

function Status() {
  const auth = useAuth();
  return <span>{`${auth.status}:${auth.user?.id ?? ''}`}</span>;
}

beforeEach(() => {
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => { idle = callback; return 1; });
  vi.stubGlobal('cancelIdleCallback', () => { idle = undefined; });
  client.auth.updateUser.mockResolvedValue({ data: { user: null }, error: null });
  client.auth.onAuthStateChange.mockImplementation((callback: typeof emit) => {
    emit = callback;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  idle = undefined;
  vi.clearAllMocks();
  client.options.length = 0;
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

it('creates a PKCE auth client for the project with the publishable key once the page is idle', async () => {
  client.auth.getSession.mockReturnValue(new Promise(() => undefined));
  render(<AuthProvider config={CONFIG}><Status /></AuthProvider>);
  expect(client.options).toHaveLength(0);

  act(() => idle?.());
  await waitFor(() => expect(client.options).toHaveLength(1));
  expect(client.options[0]).toMatchObject({
    url: 'https://project.supabase.example/auth/v1',
    headers: { Authorization: 'Bearer public-key', apikey: 'public-key' },
    storageKey: STORAGE_KEY,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    persistSession: true,
    flowType: 'pkce',
  });
});

it('opens a returning account from its saved sign-in while the token refreshes', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
  client.auth.getSession.mockReturnValue(new Promise(() => undefined));

  render(<AuthProvider config={CONFIG}><Status /></AuthProvider>);

  expect(screen.getByText('authenticated:user-1')).toBeInTheDocument();
});

it('keeps the saved account when its refresh fails offline', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
  client.auth.getSession.mockResolvedValue({ data: { session: null }, error: new Error('Failed to fetch') });

  render(<AuthProvider config={CONFIG}><Status /></AuthProvider>);
  await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
  await act(async () => { emit('INITIAL_SESSION', null); });

  expect(screen.getByText('authenticated:user-1')).toBeInTheDocument();
  expect(announceNotice).not.toHaveBeenCalled();
});

it('ends the account when Supabase discards the saved sign-in, and says so once', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
  client.auth.getSession.mockReturnValue(new Promise(() => undefined));

  render(<AuthProvider config={CONFIG}><Status /></AuthProvider>);
  await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
  await act(async () => {
    localStorage.removeItem(STORAGE_KEY);
    emit('SIGNED_OUT', null);
  });

  expect(screen.getByText('anonymous:')).toBeInTheDocument();
  await act(async () => { emit('SIGNED_OUT', null); });
  expect(vi.mocked(announceNotice).mock.calls).toEqual([['error.signIn', undefined, 'pending']]);
});

it('says nothing of a sign-out the reader asked for, in this tab or in another', async () => {
  client.auth.getSession.mockReturnValue(new Promise(() => undefined));
  client.auth.signOut.mockImplementation(async () => { emit('SIGNED_OUT', null); return { error: null }; });
  client.auth.admin.signOut.mockResolvedValue({ error: null });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
  const { result, unmount } = renderHook(useAuth, { wrapper: ({ children }) => <AuthProvider config={CONFIG}>{children}</AuthProvider> });
  await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
  await act(async () => { await result.current.signOut(); });
  expect(result.current.status).toBe('anonymous');
  unmount();

  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
  render(<AuthProvider config={CONFIG}><Status /></AuthProvider>);
  await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalledTimes(2));
  await act(async () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(`${STORAGE_KEY}.signed-out`, 'true');
    emit('SIGNED_OUT', null);
  });
  expect(screen.getByText('anonymous:')).toBeInTheDocument();
  expect(announceNotice).not.toHaveBeenCalled();
});

it('says nothing either in a tab that hears of the sign-out once another sign-in has begun', async () => {
  client.auth.getSession.mockReturnValue(new Promise(() => undefined));
  const held = { ...SAVED, access_token: `e30.${btoa(JSON.stringify({ session_id: 'session-1' }))}.x` };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(held));
  render(<AuthProvider config={CONFIG}><Status /></AuthProvider>);
  await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
  await act(async () => {
    const other = new SessionStorage(STORAGE_KEY, localStorage);
    other.signOut();
    other.allowSignIn();
    emit('SIGNED_OUT', null);
  });
  expect(screen.getByText('anonymous:')).toBeInTheDocument();
  expect(announceNotice).not.toHaveBeenCalled();
});

it('takes the word back in a tab out of sight once the account is signed in again in another', async () => {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
  client.auth.getSession.mockReturnValue(new Promise(() => undefined));
  render(<AuthProvider config={CONFIG}><Status /><NoticeToast /></AuthProvider>);
  await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
  await act(async () => {
    localStorage.removeItem(STORAGE_KEY);
    emit('SIGNED_OUT', null);
  });
  expect(screen.getByRole('status')).toHaveTextContent('Your session has expired.');
  await act(async () => { emit('SIGNED_IN', SAVED); });
  hidden.mockRestore();
  expect(screen.getByText('authenticated:user-1')).toBeInTheDocument();
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
});

it('waits for a sign-in redirect instead of showing the previous account', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
  window.history.replaceState(null, '', '/?code=callback-code');
  let finish!: (value: unknown) => void;
  client.auth.getSession.mockReturnValue(new Promise((resolve) => { finish = resolve; }));

  render(<AuthProvider config={CONFIG}><Status /></AuthProvider>);
  expect(screen.getByText('loading:')).toBeInTheDocument();

  const signedIn = { ...SAVED, user: { ...SAVED.user, id: 'user-2' } } as Session;
  await act(async () => { finish({ data: { session: signedIn }, error: null }); });
  expect(screen.getByText('authenticated:user-2')).toBeInTheDocument();
});

it('starts signed out at once when nothing is saved, without the auth client', async () => {
  client.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });

  render(<AuthProvider config={CONFIG}><Status /></AuthProvider>);
  expect(screen.getByText('anonymous:')).toBeInTheDocument();
  expect(client.options).toHaveLength(0);

  act(() => idle?.());
  await waitFor(() => expect(client.auth.getSession).toHaveBeenCalled());
  expect(screen.getByText('anonymous:')).toBeInTheDocument();
});

it('fetches the auth client for a sign-in started before it arrived', async () => {
  client.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
  client.auth.signInWithOtp.mockResolvedValue({ error: null });
  const { result } = renderHook(() => useAuth(), { wrapper: ({ children }) => <AuthProvider config={CONFIG}>{children}</AuthProvider> });

  await act(() => result.current.sendCode('owner@example.test'));

  expect(client.options).toHaveLength(1);
  expect(client.auth.signInWithOtp).toHaveBeenCalledWith(expect.objectContaining({ email: 'owner@example.test' }));
});

it("keeps a returning account's token and sign-out the same while the client arrives and the token refreshes", async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
  const fresh = { ...SAVED, access_token: 'fresh-access-token', expires_at: 4_102_444_800 } as unknown as Session;
  client.auth.getSession.mockResolvedValue({ data: { session: fresh }, error: null });
  const { result } = renderHook(() => useAuth(), { wrapper: ({ children }) => <AuthProvider config={CONFIG}>{children}</AuthProvider> });
  const first = result.current;
  expect(first.status).toBe('authenticated');

  await waitFor(() => expect(result.current.accessToken).toBe('fresh-access-token'));
  await act(async () => { emit('TOKEN_REFRESHED', { ...fresh, access_token: 'next-access-token' } as Session); });

  // The account's screens hold on to these: were they new, each would start again and ask the server twice.
  expect(result.current.accessToken).toBe('next-access-token');
  expect(result.current.getAccessToken).toBe(first.getAccessToken);
  expect(result.current.signOut).toBe(first.signOut);
  expect(result.current.signal).toBe(first.signal);
  await expect(result.current.getAccessToken()).resolves.toBe('fresh-access-token');
});

it.each([['once the last request has used it', 0], ['after 3 seconds without its answer', 3_000]])(
  'revokes the token %s, without holding up the sign-out', async (_when, wait) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
    client.auth.getSession.mockResolvedValue({ data: { session: SAVED }, error: null });
    client.auth.signOut.mockResolvedValue({ error: null });
    client.auth.admin.signOut.mockResolvedValue({ error: null });
    const { result } = renderHook(() => useAuth(), { wrapper: ({ children }) => <AuthProvider config={CONFIG}>{children}</AuthProvider> });
    await waitFor(() => expect(client.auth.getSession).toHaveBeenCalled());
    let finish!: () => void;
    const last = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    vi.useFakeTimers();
    try {
      await act(() => result.current.signOut(last));
      expect(last).toHaveBeenCalledExactlyOnceWith('expired-access-token');
      expect(result.current.status).toBe('anonymous');
      expect(client.auth.admin.signOut).not.toHaveBeenCalled();
      if (!wait) finish();
      await vi.advanceTimersByTimeAsync(wait);
      expect(client.auth.admin.signOut).toHaveBeenCalledExactlyOnceWith('expired-access-token', 'local');
    } finally {
      vi.useRealTimers();
    }
  },
);

describe('the notifications of an account this browser had signed in', () => {
  const ENDPOINT = 'https://push.example/this-browser';
  const OTHER = { ...SAVED, access_token: 'other-access-token', user: { ...SAVED.user, id: 'user-2' } } as unknown as Session;
  /** The accounts taken off this browser's subscription, without a sign-in. */
  const taken = async () => {
    await accountsLeft();
    return vi.mocked(fetch).mock.calls.map(([path, init]) => {
      expect([init?.method, path]).toEqual(['DELETE', '/api/public/push/subscriptions']);
      return (JSON.parse(String(init?.body)) as { userId: string }).userId;
    });
  };
  const start = () => renderHook(() => useAuth(), { wrapper: ({ children }) => <AuthProvider config={CONFIG}>{children}</AuthProvider> }).result;

  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>(async () => new Response('{"had":true}')));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
    noteSent('user-1', { endpoint: ENDPOINT, locale: 'en' });
    client.auth.getSession.mockReturnValue(new Promise(() => undefined));
  });
  // A visitor's page stops waiting for an idle moment while the stand-ins for it are still there.
  afterEach(cleanup);

  it('stop here once the server ended its sign-in, and are remembered for its return', async () => {
    start();
    await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
    expect(await taken()).toEqual([]);
    await act(async () => {
      localStorage.removeItem(STORAGE_KEY);
      emit('SIGNED_OUT', null);
    });
    expect(await taken()).toEqual(['user-1']);
    expect(leftWithAlerts('user-1')).toBe(true);
  });

  it('stop at the next page, when the sign-in ended while Peek was closed', async () => {
    localStorage.removeItem(STORAGE_KEY);
    start();
    expect(await taken()).toEqual(['user-1']);
  });

  it('go on while its sign-in can’t be refreshed for a fault on the way', async () => {
    client.auth.getSession.mockResolvedValue({ data: { session: null }, error: new Error('Failed to fetch') });
    const auth = start();
    await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
    await act(async () => { emit('INITIAL_SESSION', null); });
    expect(auth.current.status).toBe('authenticated');
    expect(await taken()).toEqual([]);
    expect(leftWithAlerts('user-1')).toBe(false);
  });

  it('stop when another account signs in over it, whose own go on', async () => {
    noteSent('user-2', { endpoint: ENDPOINT, locale: 'en' });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(OTHER));
    const auth = start();
    expect(await taken()).toEqual(['user-1']);

    noteSent('user-1', { endpoint: ENDPOINT, locale: 'en' });
    vi.mocked(fetch).mockClear();
    await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
    await act(async () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
      emit('SIGNED_IN', SAVED);
    });
    expect(auth.current.user?.id).toBe('user-1');
    expect(await taken()).toEqual(['user-2']);
  });

  it('go on when another tab has it signed in, though this one signs it out', async () => {
    const auth = start();
    await waitFor(() => expect(client.auth.onAuthStateChange).toHaveBeenCalled());
    await act(async () => { emit('SIGNED_OUT', null); });
    expect(auth.current.status).toBe('anonymous');
    expect(await taken()).toEqual([]);
  });

  it('are left to the page a sign-in returns to until it knows who signed in', async () => {
    localStorage.removeItem(STORAGE_KEY);
    window.history.replaceState(null, '', '/?code=callback-code');
    let finish!: (value: unknown) => void;
    client.auth.getSession.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    start();
    expect(await taken()).toEqual([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVED));
    await act(async () => { finish({ data: { session: SAVED }, error: null }); });
    expect(await taken()).toEqual([]);
  });

  it('ask nothing for a visitor', async () => {
    localStorage.clear();
    start();
    expect(await taken()).toEqual([]);
  });
});
