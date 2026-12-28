import { createHash } from 'node:crypto';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAccountPush } from '../lib/accountPush';
import { ApiAuthenticationError, ApiRecentSignInError } from '../lib/apiClient';
import { AssistantRequestError, answerAssistantConsent } from '../lib/assistants';
import { PENDING_CONSENT_STORAGE_KEY } from '../lib/pendingConsent';
import { noteSignInAgain, SIGN_IN_AGAIN_STORAGE_KEY } from '../lib/signInAgain';
import { PLAIN_SITE } from '../lib/site';
import { SiteProvider } from '../SiteContext';
import { AssistantConsentScreen, type ConsentRequest } from './AssistantConsentScreen';

const mocks = vi.hoisted(() => ({ auth: {} as Record<string, unknown>, config: undefined as unknown }));
vi.mock('../auth/AuthContext', () => ({
  AuthProvider: ({ config, children }: { config: unknown; children: unknown }) => {
    mocks.config = config;
    return children;
  },
  useAuth: () => mocks.auth,
}));
vi.mock('../lib/accountPush', () => ({ useAccountPush: vi.fn() }));
vi.mock('../lib/assistants', async (original) => ({
  ...await original<typeof import('../lib/assistants')>(), answerAssistantConsent: vi.fn(),
}));

const QUERY = 'client_id=peek_c_synthetic&response_type=code&state=s1';
const request: ConsentRequest = {
  clientName: 'Claude', clientHost: 'claude.example', clientUri: null, redirectHost: 'claude.example', local: false,
  scopes: ['parcels:read', 'parcels:write'],
};
const assign = vi.fn();
const signInWithGoogle = vi.fn(async () => undefined);

function signedIn(more: Record<string, unknown> = {}) {
  mocks.auth = {
    status: 'authenticated', user: { id: 'user-a', email: 'owner@example.test' }, signal: new AbortController().signal,
    getAccessToken: async () => 'session', signOut: vi.fn(async () => undefined),
    googleEnabled: false, appleEnabled: false, emailOtpEnabled: true, oidcName: null,
    signInWithGoogle, signInWithApple: vi.fn(), signInWithOidc: vi.fn(), sendCode: vi.fn(async () => undefined), verifyCode: vi.fn(async () => undefined),
    ...more,
  };
}
const CALLBACK = 'https://claude.example/callback?code=c&state=s1';
const note = () => JSON.parse(window.sessionStorage.getItem(SIGN_IN_AGAIN_STORAGE_KEY) ?? 'null') as Record<string, unknown> | null;

beforeEach(() => {
  window.history.replaceState(null, '', `/oauth/authorize?${QUERY}`);
  vi.stubGlobal('location', { ...window.location, assign });
  mocks.config = undefined;
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('the page where an assistant asks to connect', () => {
  it('uses the sign-in settings handed down by SiteProvider', () => {
    signedIn();
    const runtimeAuth = {
      url: 'https://supabase.example.com',
      publishableKey: 'sb_publishable_example',
      googleEnabled: false,
      appleEnabled: false,
      emailOtpEnabled: false,
      oidc: { provider: 'custom:authentik' as const, name: 'Authentik' },
    };
    render(<SiteProvider site={{ ...PLAIN_SITE, auth: runtimeAuth }}><AssistantConsentScreen request={null} query="" busy /></SiteProvider>);
    expect(mocks.config).toEqual(runtimeAuth);
  });

  it('looks after the notifications of the account signed in here, which may never open its deliveries', () => {
    signedIn();
    const page = render(<AssistantConsentScreen request={request} query={QUERY} />);
    expect(useAccountPush).toHaveBeenLastCalledWith(expect.objectContaining({ userId: 'user-a' }));
    mocks.auth = { ...mocks.auth, status: 'anonymous', user: null };
    page.rerender(<AssistantConsentScreen request={request} query={QUERY} />);
    expect(useAccountPush).toHaveBeenLastCalledWith(undefined);
  });

  it('asks to try again when opened too often from one network', () => {
    signedIn();
    render(<AssistantConsentScreen request={null} query="" busy />);
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t answer the assistant. Try again.');
  });

  it('says when the request names a client or an address Peek doesn\'t know', () => {
    signedIn();
    render(<AssistantConsentScreen request={null} query={QUERY} />);
    expect(screen.getByRole('heading', { name: 'This link can’t connect an assistant' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Peek' })).toHaveAttribute('href', '/');
  });

  it('asks a visitor to sign in first, and notes the request before a provider takes them away', async () => {
    mocks.auth = {
      status: 'anonymous', user: null, googleEnabled: true, appleEnabled: false, emailOtpEnabled: true, oidcName: null,
      signInWithGoogle, signInWithApple: vi.fn(), signInWithOidc: vi.fn(), sendCode: vi.fn(), verifyCode: vi.fn(),
    };
    const user = userEvent.setup();
    render(<AssistantConsentScreen request={request} query={QUERY} />);
    expect(screen.getByRole('heading', { name: 'Sign in to connect Claude' })).toBeInTheDocument();
    expect(screen.getByText('Claude asks to use your Peek account. Signing in for the first time creates one, for free.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(signInWithGoogle).toHaveBeenCalled();
    expect(JSON.parse(window.sessionStorage.getItem(PENDING_CONSENT_STORAGE_KEY)!)).toMatchObject({ query: `?${QUERY}` });
  });

  it('grants only what the owner keeps, then goes back to the assistant', async () => {
    signedIn();
    vi.mocked(answerAssistantConsent).mockResolvedValue('https://claude.example/callback?code=c&state=s1');
    const user = userEvent.setup();
    render(<AssistantConsentScreen request={{ ...request, scopes: ['parcels:read', 'parcels:write', 'parcels:edit'] }} query={QUERY} />);
    expect(screen.getByRole('heading', { name: 'Connect Claude to Peek?' })).toBeInTheDocument();
    expect(screen.getByText('Claude asks to use your Peek account, owner@example.test.')).toBeInTheDocument();
    expect(screen.getByText('Its name comes from claude.example. Allow it only if you just connected Peek from Claude.')).toBeInTheDocument();
    expect(screen.getByText('Peek then sends you back to claude.example.')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Add parcels from the tracking numbers you give it' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Change your parcels’ name, note, shop, carrier or notifications, share them, archive, restore or delete them, and remove orders not shipped yet' })).toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: /Add parcels/ }));
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    expect(answerAssistantConsent).toHaveBeenCalledWith(expect.objectContaining({ userId: 'user-a' }),
      { query: QUERY, approve: true, scopes: ['parcels:read', 'parcels:edit'] });
    expect(assign).toHaveBeenCalledWith('https://claude.example/callback?code=c&state=s1');
    expect(await screen.findByRole('heading', { name: 'Claude is connected' })).toBeInTheDocument();
  });

  it('allows nothing without a scope kept, and refuses on request', async () => {
    signedIn();
    vi.mocked(answerAssistantConsent).mockResolvedValue('https://claude.example/callback?error=access_denied');
    const user = userEvent.setup();
    render(<AssistantConsentScreen request={request} query={QUERY} />);
    for (const box of screen.getAllByRole('checkbox')) await user.click(box);
    expect(screen.getByRole('button', { name: 'Allow' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Don’t allow' }));
    expect(answerAssistantConsent).toHaveBeenCalledWith(expect.anything(), { query: QUERY, approve: false, scopes: [] });
    expect(await screen.findByRole('heading', { name: 'Claude isn’t connected' })).toBeInTheDocument();
  });

  it('signs out a session Auth no longer confirms, and asks to sign in again keeping the request', async () => {
    signedIn();
    const signedInAuth = mocks.auth;
    const visitor = {
      status: 'anonymous', user: null, googleEnabled: true, appleEnabled: false, emailOtpEnabled: true, oidcName: null,
      signInWithGoogle, signInWithApple: vi.fn(), signInWithOidc: vi.fn(), sendCode: vi.fn(), verifyCode: vi.fn(),
    };
    vi.mocked(signedInAuth.signOut as () => Promise<void>).mockImplementation(async () => { mocks.auth = visitor; });
    vi.mocked(answerAssistantConsent).mockRejectedValueOnce(new ApiAuthenticationError());
    const user = userEvent.setup();
    render(<AssistantConsentScreen request={request} query={QUERY} />);
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    expect(signedInAuth.signOut).toHaveBeenCalledOnce();
    expect(await screen.findByRole('heading', { name: 'Sign in again to connect Claude' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(JSON.parse(window.sessionStorage.getItem(PENDING_CONSENT_STORAGE_KEY)!)).toMatchObject({ query: `?${QUERY}` });
    expect(assign).not.toHaveBeenCalled();
  });

  it('warns when the answer goes to an app on this device, and says why the server refused', async () => {
    signedIn();
    vi.mocked(answerAssistantConsent).mockRejectedValueOnce(new AssistantRequestError(409, 'Too many'))
      .mockRejectedValueOnce(new AssistantRequestError(403, 'Closed'));
    const user = userEvent.setup();
    render(<AssistantConsentScreen request={{ ...request, clientHost: null, local: true, redirectHost: 'cursor://' }} query={QUERY} />);
    expect(screen.getByText(/an app on this device \(cursor:\/\/\)/)).toBeInTheDocument();
    expect(screen.getByText('Peek can’t check this name: allow it only if you just connected Peek from Claude.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('too many connected assistants');
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('can’t connect assistants to this account');
    expect(assign).not.toHaveBeenCalled();
  });

  it('asks the account to sign in again in place when its sign-in is too old, then allows what it kept', async () => {
    signedIn();
    vi.mocked(answerAssistantConsent).mockRejectedValueOnce(new ApiRecentSignInError()).mockResolvedValueOnce(CALLBACK);
    const user = userEvent.setup();
    render(<AssistantConsentScreen request={request} query={QUERY} />);
    await user.click(screen.getByRole('checkbox', { name: /Add parcels/ }));
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    expect(await screen.findByRole('heading', { name: 'Sign in again to connect Claude' })).toBeInTheDocument();
    expect(mocks.auth.signOut).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Email address')).toHaveValue('owner@example.test');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    await user.type(await screen.findByLabelText('Sign-in code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Sign in again' }));
    expect(mocks.auth.verifyCode).toHaveBeenCalledWith('owner@example.test', '123456');
    expect(answerAssistantConsent).toHaveBeenCalledTimes(2);
    expect(answerAssistantConsent).toHaveBeenLastCalledWith(expect.objectContaining({ userId: 'user-a' }),
      { query: QUERY, approve: true, scopes: ['parcels:read'] });
    expect(assign).toHaveBeenCalledWith(CALLBACK);
    expect(await screen.findByRole('heading', { name: 'Claude is connected' })).toBeInTheDocument();
  });

  it('leaves approval cancelled when a pending verification finishes', async () => {
    signedIn();
    let finish!: () => void;
    const verification = new Promise<void>((resolve) => { finish = resolve; });
    vi.mocked(mocks.auth.verifyCode as () => Promise<void>).mockReturnValueOnce(verification);
    vi.mocked(answerAssistantConsent).mockRejectedValueOnce(new ApiRecentSignInError());
    const user = userEvent.setup();
    render(<AssistantConsentScreen request={request} query={QUERY} />);
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    await user.click(await screen.findByRole('button', { name: 'Email me a code' }));
    await user.type(await screen.findByLabelText('Sign-in code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Sign in again' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    finish();
    await verification;
    expect(answerAssistantConsent).toHaveBeenCalledOnce();
  });

  it('notes the request before a provider takes the page away, and allows it when the same account is back', async () => {
    signedIn({ googleEnabled: true });
    vi.mocked(answerAssistantConsent).mockRejectedValueOnce(new ApiRecentSignInError());
    const user = userEvent.setup();
    const view = render(<AssistantConsentScreen request={request} query={QUERY} />);
    await user.click(screen.getByRole('checkbox', { name: /Add parcels/ }));
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    await user.click(await screen.findByRole('button', { name: 'Continue with Google' }));
    expect(signInWithGoogle).toHaveBeenCalledOnce();
    expect(JSON.parse(window.sessionStorage.getItem(PENDING_CONSENT_STORAGE_KEY)!)).toMatchObject({ query: `?${QUERY}` });
    expect(note()).toMatchObject({ action: 'assistant-consent', userId: 'user-a', query: QUERY, scopes: ['parcels:read'] });
    view.unmount();

    // The deliveries send the page back here, signed in again. Effects that run twice still answer once.
    vi.mocked(answerAssistantConsent).mockResolvedValueOnce(CALLBACK);
    render(<StrictMode><AssistantConsentScreen request={request} query={QUERY} /></StrictMode>);
    expect(await screen.findByRole('heading', { name: 'Claude is connected' })).toBeInTheDocument();
    expect(answerAssistantConsent).toHaveBeenCalledTimes(2);
    expect(answerAssistantConsent).toHaveBeenLastCalledWith(expect.anything(), { query: QUERY, approve: true, scopes: ['parcels:read'] });
    expect(assign).toHaveBeenCalledOnce();
    expect(note()).toBeNull();
  });

  it('shows the request to another account that signs in instead, and allows nothing for it', async () => {
    const identity = new AbortController();
    signedIn({ signal: identity.signal });
    // A code for another account replaces the session, and this account's requests end.
    vi.mocked(mocks.auth.verifyCode as () => Promise<void>).mockImplementation(async () => {
      identity.abort();
      mocks.auth = { ...mocks.auth, user: { id: 'user-b', email: 'other@example.test' }, signal: new AbortController().signal };
    });
    vi.mocked(answerAssistantConsent).mockRejectedValueOnce(new ApiRecentSignInError());
    const user = userEvent.setup();
    const view = render(<AssistantConsentScreen request={request} query={QUERY} />);
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    await user.clear(await screen.findByLabelText('Email address'));
    await user.type(screen.getByLabelText('Email address'), 'other@example.test');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    await user.type(await screen.findByLabelText('Sign-in code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Sign in again' }));
    expect(await screen.findByText('Claude asks to use your Peek account, other@example.test.')).toBeInTheDocument();
    expect(answerAssistantConsent).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Allow' })).toBeEnabled();
    view.unmount();

    // Back from a provider as another account: the access kept shows, and waits for this account's answer.
    noteSignInAgain({ action: 'assistant-consent', userId: 'user-a', query: QUERY, scopes: ['parcels:read'] });
    signedIn({ user: { id: 'user-b', email: 'other@example.test' } });
    render(<AssistantConsentScreen request={request} query={QUERY} />);
    expect(screen.getByText('Claude asks to use your Peek account, other@example.test.')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Add parcels/ })).not.toBeChecked();
    expect(answerAssistantConsent).toHaveBeenCalledOnce();
    expect(assign).not.toHaveBeenCalled();
    expect(note()).toBeNull();
  });

  it('lets the review account alone sign in with its password, and asks it again for a recent sign-in', async () => {
    // The digest of review@example.test, as the server passes it.
    const account = createHash('sha256').update('review@example.test').digest('hex');
    const signInWithPassword = vi.fn(async () => undefined);
    mocks.auth = {
      status: 'anonymous', user: null, googleEnabled: false, appleEnabled: false, emailOtpEnabled: true, oidcName: null,
      signInWithGoogle, signInWithApple: vi.fn(), signInWithOidc: vi.fn(), sendCode: vi.fn(async () => undefined), verifyCode: vi.fn(),
      signInWithPassword,
    };
    const user = userEvent.setup();
    const view = render(<AssistantConsentScreen request={request} query={QUERY} reviewAccount={account} />);
    await user.type(screen.getByLabelText('Email address'), 'owner@example.test');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    expect(await screen.findByLabelText('Sign-in code')).toBeInTheDocument();
    expect(mocks.auth.sendCode).toHaveBeenCalledWith('owner@example.test');
    await user.click(screen.getByRole('button', { name: 'Use a different email' }));
    await user.clear(screen.getByLabelText('Email address'));
    await user.type(screen.getByLabelText('Email address'), 'Review@example.test');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    await user.type(await screen.findByLabelText('Password'), 'the reviewers’ password');
    await user.click(screen.getByRole('button', { name: 'View my parcels' }));
    expect(signInWithPassword).toHaveBeenCalledWith('review@example.test', 'the reviewers’ password');
    expect(mocks.auth.sendCode).toHaveBeenCalledOnce();
    view.unmount();

    // Signed in, too long ago: the same account signs in again with its password, then allows.
    signedIn({ user: { id: 'user-review', email: 'review@example.test' }, signInWithPassword });
    vi.mocked(answerAssistantConsent).mockRejectedValueOnce(new ApiRecentSignInError()).mockResolvedValueOnce(CALLBACK);
    render(<AssistantConsentScreen request={request} query={QUERY} reviewAccount={account} />);
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    await user.click(await screen.findByRole('button', { name: 'Email me a code' }));
    await user.type(await screen.findByLabelText('Password'), 'the reviewers’ password');
    await user.click(screen.getByRole('button', { name: 'Sign in again' }));
    expect(answerAssistantConsent).toHaveBeenCalledTimes(2);
    expect(assign).toHaveBeenCalledWith(CALLBACK);
    expect(mocks.auth.sendCode).not.toHaveBeenCalled();
  });

  it('sends every address a code without a review account', async () => {
    signedIn();
    mocks.auth = { ...mocks.auth, status: 'anonymous', user: null, signInWithPassword: vi.fn() };
    const user = userEvent.setup();
    render(<AssistantConsentScreen request={request} query={QUERY} />);
    await user.type(screen.getByLabelText('Email address'), 'review@example.test');
    await user.click(screen.getByRole('button', { name: 'Email me a code' }));
    expect(await screen.findByLabelText('Sign-in code')).toBeInTheDocument();
    expect(mocks.auth.sendCode).toHaveBeenCalledWith('review@example.test');
  });

  it('allows nothing by itself for another request than the one noted', () => {
    noteSignInAgain({ action: 'assistant-consent', userId: 'user-a', query: 'client_id=peek_c_other&response_type=code&state=s2', scopes: ['parcels:read'] });
    signedIn();
    render(<AssistantConsentScreen request={request} query={QUERY} />);
    expect(screen.getByRole('heading', { name: 'Connect Claude to Peek?' })).toBeInTheDocument();
    expect(answerAssistantConsent).not.toHaveBeenCalled();
    expect(note()).toBeNull();
  });
});
