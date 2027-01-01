'use client';

import '../../cascade';
import './account.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AuthProvider, useAuth } from '../../auth/AuthContext';
import { siteAuthConfig } from '../../auth/siteAuth';
import { Icon } from '../../components/Icon';
import { PeekMark } from '../../components/PeekMark';
import { ParcelArt, SmallPip } from '../../components/Pip';
import { SignInAgain } from '../../components/SignInAgain';
import { SignInScreen } from '../../components/SignInScreen';
import { startAnalytics, trackScreen } from '../../lib/analytics';
import { ApiRecentSignInError, type ApiAuth } from '../../lib/apiClient';
import { AppearanceProvider } from '../../lib/appearance';
import { rememberPendingShopPage } from '../../lib/pendingShopPage';
import { dropSignInAgain, noteSignInAgain, takeSignInAgain } from '../../lib/signInAgain';
import type { SignInMethods } from '../../peek/session';
import { useSite } from '../../SiteContext';
import { SHOP_ACCOUNT_PATH, SHOP_API_PATH, SHOP_DOCS_PATH } from '../paths';
import type { Shop, ShopAccount } from '../types';
import { saidOf, shopApi, type ShopApi } from './api';
import { CALLBACKS_PATH, PACKS_PATH, PARCELS_PATH, WRITE_TO, writeTo } from './paths';
import { Glyph, Waiting } from './pieces';
import { useSetUpNote } from './setUpNote';
import { ShopContext, useReading, type Reading, type ShopPages } from './shared';
import { callsDue } from './words';

const TABS = [
  { path: SHOP_ACCOUNT_PATH, name: 'Overview', screen: 'developers/account', icon: <Glyph name="list" /> },
  { path: PARCELS_PATH, name: 'Parcels', screen: 'developers/account/parcels', icon: <Icon name="parcel" /> },
  { path: CALLBACKS_PATH, name: 'Callbacks', screen: 'developers/account/callbacks', icon: <Glyph name="callback" /> },
  { path: PACKS_PATH, name: 'Packs', screen: 'developers/account/packs', icon: <Icon name="stamp" /> },
] as const;

/** Everything a shop's own pages stand in: the sign-in before them, the set-up, and the tabs over them. */
export function Frame({ children }: { children: ReactNode }) {
  const { auth } = useSite();
  return <AppearanceProvider><AuthProvider config={auth ?? siteAuthConfig}><Door>{children}</Door></AuthProvider></AppearanceProvider>;
}

function Lockup({ href }: { href: string }) {
  return <Link className="peek-lockup" href={href}>
    <PeekMark size={28} />
    <span className="peek-lockup__text"><span className="peek-lockup__name">Peek</span><span className="peek-lockup__tagline">Tracker API</span></span>
  </Link>;
}

/** The page under its header. `title` is its heading, unless the page has one of its own. */
function Shell({ title, tab, email, narrow = false, children }: { title?: string; tab?: string; email?: string; narrow?: boolean; children: ReactNode }) {
  return <div className="shop-page">
    <header className="shop-header">
      <Lockup href={SHOP_API_PATH} />
      {title && <h1>{title}</h1>}
      <div className="shop-header__side">
        <Link href={SHOP_DOCS_PATH}>Docs</Link>
        {/* The deliveries are another document, with a sign-in of their own. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        {email && <a className="shop-avatar" href="/" aria-label="Your own parcels"><span>{email.trim().charAt(0).toUpperCase()}</span></a>}
      </div>
    </header>
    {tab && <nav className="shop-tabs" aria-label="Tracker API">{TABS.map(({ path, name, icon }) => <Link key={path} href={path} aria-current={path === tab ? 'page' : undefined}>{icon}{name}</Link>)}</nav>}
    <main className={`shop-main${narrow ? ' shop-main--narrow' : ''}`} tabIndex={-1}>{children}</main>
  </div>;
}

function Door({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const userId = auth.user?.id;
  const email = auth.user?.email;
  const apiAuth = useMemo<ApiAuth | undefined>(() => (userId ? { userId, getAccessToken: auth.getAccessToken, signal: auth.signal, onAuthenticationFailure: auth.signOut } : undefined),
    [userId, auth.getAccessToken, auth.signal, auth.signOut]);
  const methods: SignInMethods = {
    configured: auth.status !== 'unconfigured', googleEnabled: auth.googleEnabled, appleEnabled: auth.appleEnabled, emailOtpEnabled: auth.emailOtpEnabled, oidcName: auth.oidcName,
    signInWithGoogle: auth.signInWithGoogle, signInWithApple: auth.signInWithApple, signInWithOidc: auth.signInWithOidc, sendCode: auth.sendCode, verifyCode: auth.verifyCode,
  };
  if (auth.status === 'loading') return <Shell><Waiting error={null} again={() => {}} /></Shell>;
  if (auth.status !== 'authenticated' || !apiAuth) return <SignIn methods={methods} />;
  return <Account key={apiAuth.userId} auth={apiAuth} email={email} methods={methods}>{children}</Account>;
}

const KEY_CARD = <>
  <circle cx="143" cy="145" r="19" fill="#FFEBAB" />
  <g transform="translate(131 133)" stroke="#745300" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 9.5a5 5 0 1 1-3-4.6 5 5 0 0 1 3 4.6Zm-.6 2L21 18.5V21h-3v-2h-2v-2h-2l-1.9-1.9M8.2 9.2h.01" /></g>
</>;

function SignIn({ methods }: { methods: SignInMethods }) {
  useEffect(() => {
    trackScreen('sign-in', 'anonymous');
    void startAnalytics({ open: false });
  }, []);
  // A provider returns to `/` alone: the page is noted so that the deliveries come back here.
  const noted = (signIn: (() => Promise<void>) | undefined) => signIn && (() => { rememberPendingShopPage(); return signIn(); });
  return <div className="shop-page">
    <header className="shop-header shop-header--door"><Lockup href={SHOP_API_PATH} /><Link className="shop-back" href={SHOP_API_PATH}><Icon name="back" />Back</Link></header>
    <main className="shop-door">
      <div className="shop-door__pip"><ParcelArt card={KEY_CARD} /></div>
      <div className="shop-door__card">
        <SignInScreen {...methods} card title="Sign in" subtitle="Your test key is waiting on the other side."
          signInWithGoogle={noted(methods.signInWithGoogle)} signInWithApple={noted(methods.signInWithApple)} signInWithOidc={noted(methods.signInWithOidc)} />
        <p>Already use Peek for your own parcels? It’s the same account.</p>
      </div>
    </main>
  </div>;
}

/** A shop is set up the first time its pages open, and a shop without a test key gets one: the set-up starts with it. */
async function opened(api: ShopApi): Promise<ShopAccount> {
  const account = await api.account();
  return account.allowed && !account.shop?.keys.some((key) => key.mode === 'test') ? api.open() : account;
}

function Account({ auth, email, methods, children }: { auth: ApiAuth; email?: string; methods: SignInMethods; children: ReactNode }) {
  const api = useMemo(() => shopApi(auth), [auth]);
  const [read] = useState(() => () => opened(api));
  const reading = useReading(read, (account, at) => callsDue(account?.shop?.callback?.nextTryAt ?? null, at), saidOf);
  useEffect(() => { void startAnalytics({ open: false }); }, []);
  const account = reading.value;
  if (!account) return <Shell email={email}><Waiting error={reading.error} again={() => void reading.again()} /></Shell>;
  if (!account.shop) return <NotYet email={email} />;
  return <Inside api={api} auth={auth} email={email} methods={methods} account={account} shop={account.shop} reading={reading}>{children}</Inside>;
}

function NotYet({ email }: { email?: string }) {
  useEffect(() => { trackScreen('developers/account/closed', 'account'); }, []);
  return <Shell email={email}><div className="shop-empty">
    <SmallPip look={[-0.7, 0.3]} blinks />
    <h1>It isn’t open yet</h1>
    <p>A few shops try Peek’s tracking API first. To be one of them, write to <a className="shop-link" href={writeTo('The tracking API')}>{WRITE_TO}</a>.</p>
  </div></Shell>;
}

function Inside({ api, auth, email, methods, account, shop, reading, children }: {
  api: ShopApi; auth: ApiAuth; email?: string; methods: SignInMethods; account: ShopAccount; shop: Shop; reading: Reading<ShopAccount>; children: ReactNode;
}) {
  const { userId } = auth;
  const pathname = usePathname();
  const tab = TABS.find(({ path }) => path !== SHOP_ACCOUNT_PATH && pathname.startsWith(path)) ?? TABS[0];
  const [title, setTitle] = useState<string | null>(null);
  const [note, change] = useSetUpNote(userId);

  const [made, setMade] = useState<{ key: string; inSetUp: boolean } | null>(null);
  const [making, setMaking] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const settingUp = tab === TABS[0] && ((!shop.live && !note.later) || made?.inSetUp === true);
  const make = async () => {
    if (making) return;
    setMaking(true);
    setKeyError(null);
    try {
      const { key } = await api.makeKey('live');
      setMade({ key, inSetUp: settingUp });
      await reading.again();
    } catch (error) {
      if (error instanceof ApiRecentSignInError) setSigningIn(true);
      else setKeyError(saidOf(error));
    } finally { setMaking(false); }
  };
  // Back from a provider after the sign-in a live key asked for: the key is made, for the account that asked alone.
  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current) return;
    resumed.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- session storage, which only the live page can read
    if (takeSignInAgain(['shop-live-key'])?.userId === userId) void make();
  });

  const screen = signingIn ? null : settingUp ? 'developers/account/set-up' : pathname.startsWith(`${PARCELS_PATH}/`) ? 'developers/account/parcel' : tab.screen;
  useEffect(() => { if (screen) trackScreen(screen, 'account'); }, [screen]);

  const pages: ShopPages = {
    api, account, shop, now: reading.at, reload: reading.again, said: saidOf, setTitle, setUp: { on: settingUp, note, change },
    liveKey: { making, made: made?.key ?? null, error: keyError, make: () => void make(), copied: () => setMade(null) },
  };
  if (signingIn) {
    return <Shell email={email}><SignInAgain methods={methods} email={email} title="Sign in again" subtitle="A live key needs a sign-in from the last few minutes."
      onLeave={() => { rememberPendingShopPage(); noteSignInAgain({ action: 'shop-live-key', userId }); }}
      onFailed={() => dropSignInAgain(['shop-live-key'])}
      onSignedIn={() => {
        setSigningIn(false);
        // Another account signed in: its own pages open instead.
        if (!auth.signal?.aborted) void make();
      }}
      onCancel={() => {
        dropSignInAgain(['shop-live-key']);
        setSigningIn(false);
      }} /></Shell>;
  }
  return <ShopContext value={pages}>{settingUp
    ? <Shell email={email} narrow><h1 className="shop-set-up">Set up your shop</h1>{children}</Shell>
    : <Shell title={title ?? tab.name} tab={tab.path} email={email}>{children}</Shell>}</ShopContext>;
}
