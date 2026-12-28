import './cascade';
import { Suspense, useCallback, useEffect, useMemo, type ComponentProps, type ReactNode } from 'react';
import App from './App';
import type { useAuth } from './auth/AuthContext';
import { ArrivalScreen } from './components/ArrivalScreen';
import { endSignInStep, type EntryScreen, type useEntryExperience } from './lib/experience';
import { ParcelIllustration } from './components/Icon';
import { demoCode } from './store/demoCode';
import { deleteAccount, downloadAccountExport, exportAccount } from './lib/account';
import {
  disablePushNotifications,
  followPushNotificationLocale,
  releasePushSubscription,
  renewPushSubscription,
} from './lib/pushNotifications';
import { useFollowLanguage } from './lib/followLanguage';
import { browserStorage, clearApiCache, createApiRepo, savedParcels } from './store/apiRepo';
import { ParcelsProvider } from './store/ParcelsContext';
import { useI18n, type Locale } from './i18n';
import type { PendingInvitationState } from './lib/friendInvites';
import { createFriendsClient } from './lib/friends';
import { takePendingConsent } from './lib/pendingConsent';
import { restoreRequestedParcel } from './lib/requestedParcel';
import { FriendInvitation } from './components/FriendInvitation';
import { useParcels } from './store/ParcelsContext';
import { FriendsActivityProvider } from './components/FriendsActivity';
import type { ApiAuth } from './lib/apiClient';
import { KeepPendingInDemo, KeepPendingParcel } from './peek/KeepPending';
import { BringAlongInDemo, BringAlongParcels } from './peek/parcel/BringAlong';
import { NoticeToast } from './peek/parcel/Toast';
import { PeekRoot } from './peek/PeekRoot';
import { clearPendingKeep, keepParcelLink } from './peek/pending';
import { leaveParcelLink, openLanding } from './peek/route';
import { clearPendingAdd, rememberPendingAdd, stepWish } from './peek/pendingAdd';
import { signInsFor } from './lib/signInWish';
import { listNeedsCatalog } from './lib/listCarriers';
import { listedSource, usePageTools } from './lib/pageTools';
import type { PeekSession, SignInMethods } from './peek/session';
import type { ParcelRepo } from './types';

/** What was asked for before signing in ends with the account's stay: the next one here is not given it. */
function forgetWishes() {
  clearPendingKeep();
  clearPendingAdd();
}

/** Whether the list this browser saved for the account waits for the carrier catalog to be drawn. */
export const savedListNeedsCatalog = (userId: string) => listNeedsCatalog(savedParcels(userId) ?? []);

/** What stands in while screens are on their way, as while a sign-in is being restored. */
function Opening() {
  const { t } = useI18n();
  return <div className="auth-loading" role="status"><ParcelIllustration /><span>{t('auth.loading')}</span></div>;
}

/** The demo's deliveries, in `repo` once their code is here. */
function DemoDeliveries({ repo, children }: { repo: ParcelRepo | undefined; children: ReactNode }) {
  return repo ? <ParcelsProvider repo={repo}>{children}</ParcelsProvider> : <Opening />;
}

/**
 * Everything behind the front door in a build with accounts: the deliveries
 * of someone signed in, the sign-in step, an invitation, and the demo. The
 * page fetches this file when one of them is about to show (`accountCode`),
 * and `ApiApplication` says which.
 */
export function ApiAccount({ auth, experience, invitation, demoAddress, linkId, landingAddress, parcelLinkId, leaveSignIn }: {
  auth: ReturnType<typeof useAuth>;
  experience: ReturnType<typeof useEntryExperience>;
  invitation: PendingInvitationState;
  /** The page is at the demo's address. */
  demoAddress: boolean;
  /** The parcel link the address names. */
  linkId: string | null;
  /** The page is at the landing's own address. */
  landingAddress: boolean;
  /** The link id of the parcel page the server rendered. */
  parcelLinkId: string | null;
  /** The sign-in step's own navigation. */
  leaveSignIn: (next: EntryScreen) => void;
}) {
  const { t } = useI18n();
  const demoScreen = demoAddress || (auth.status !== 'authenticated' && !invitation.pending && experience.screen === 'demo');
  const samples = demoCode.useCode(demoScreen);
  const demoRepo = useMemo(() => samples?.createDemoRepo(), [samples]);
  const signOut = auth.signOut;
  const navigate = experience.navigate;
  const storage = browserStorage();
  const userId = auth.user?.id;
  const sessionAuth = useMemo(
    () => userId ? {
      userId,
      getAccessToken: auth.getAccessToken,
      signal: auth.signal,
    } : undefined,
    [userId, auth.getAccessToken, auth.signal],
  );
  const leaveAccount = useCallback(async (last?: (accessToken: string) => Promise<unknown>) => {
    if (sessionAuth) clearApiCache(storage, sessionAuth.userId);
    forgetWishes();
    const completion = signOut(last);
    navigate('welcome');
    await completion;
  }, [sessionAuth, signOut, storage, navigate]);
  // The session's requests end as it does: the one that takes this browser's push registration off the account has its
  // token, which can't be refreshed any more.
  const handleSignOut = useCallback(() => leaveAccount(sessionAuth && ((token) => disablePushNotifications({
    userId: sessionAuth.userId, getAccessToken: async (refresh) => refresh ? null : token,
  }))), [leaveAccount, sessionAuth]);
  // A session the server refuses is not the reader's own sign-out: the account's alerts stop here too (`AuthProvider`),
  // and come back when it signs in again.
  const handleRefusedSession = useCallback(() => leaveAccount(), [leaveAccount]);
  const apiAuth = useMemo(
    () => sessionAuth ? {
      ...sessionAuth,
      onAuthenticationFailure: handleRefusedSession,
    } : undefined,
    [sessionAuth, handleRefusedSession],
  );
  // The account's alerts on this browser are written in the app's language, on whichever of its screens it is open.
  // First they come back if the push service dropped this browser's subscription, or the account had left the browser:
  // following the language would otherwise record the browser's new address in place of the dropped one.
  const followLanguage = useMemo(
    () => apiAuth && (async (locale: Locale) => {
      await renewPushSubscription(locale, apiAuth).catch(() => false);
      await followPushNotificationLocale(locale, apiAuth);
    }),
    [apiAuth],
  );
  useFollowLanguage(followLanguage);
  const handleExport = useCallback(async () => {
    if (!apiAuth) return;
    const result = await exportAccount(apiAuth);
    apiAuth.signal?.throwIfAborted();
    downloadAccountExport(result);
  }, [apiAuth]);
  const handleDelete = useCallback(async (confirmation: string) => {
    if (!apiAuth) return;
    await deleteAccount(apiAuth, confirmation);
    apiAuth.signal?.throwIfAborted();
    // The account's push rows went with it; alerts on parcel links keep the browser's subscription.
    void releasePushSubscription(apiAuth.userId).catch(() => undefined);
    clearApiCache(storage, apiAuth.userId);
    forgetWishes();
    await signOut();
    navigate('welcome');
  }, [apiAuth, signOut, storage, navigate]);
  const repo = useMemo(
    () => apiAuth ? createApiRepo(
      30_000,
      1_000,
      storage,
      apiAuth,
    ) : null,
    [apiAuth, storage],
  );
  const friendsClient = useMemo(() => createFriendsClient(false, apiAuth), [apiAuth]);
  // Signed in after a round trip to a sign-in provider: the assistant that asked to connect, or the parcel the address
  // asked for, opens now.
  useEffect(() => {
    if (!userId) return;
    endSignInStep();
    const consent = takePendingConsent();
    if (consent) {
      window.location.replace(consent);
      return;
    }
    restoreRequestedParcel();
  }, [userId]);
  const configured = auth.status !== 'unconfigured';
  const signInWith = useMemo<SignInMethods>(() => ({
    configured, googleEnabled: auth.googleEnabled, appleEnabled: auth.appleEnabled, emailOtpEnabled: auth.emailOtpEnabled, oidcName: auth.oidcName,
    signInWithGoogle: auth.signInWithGoogle, signInWithApple: auth.signInWithApple, signInWithOidc: auth.signInWithOidc, sendCode: auth.sendCode, verifyCode: auth.verifyCode,
  }), [configured, auth.googleEnabled, auth.appleEnabled, auth.emailOtpEnabled, auth.oidcName, auth.signInWithGoogle, auth.signInWithApple, auth.signInWithOidc, auth.sendCode, auth.verifyCode]);
  const invitationProps: ComponentProps<typeof FriendInvitation> = {
    invitation, onDismiss: () => { invitation.clear(); if (!auth.user) experience.navigate('welcome'); }, ...signInWith,
  };
  // Someone signed in has the landing at its own address; a visitor's is `/`, where leaving the demo leads.
  const demo = <DemoDeliveries key="demo" repo={demoRepo}>
    <App onExitDemo={() => experience.navigate('welcome')} onOpenLanding={auth.user ? openLanding : () => experience.navigate('welcome')} />
  </DemoDeliveries>;
  // The demo's address shows the demo to anyone at once, signed in or not. Leaving the demo returns to `/`.
  if (demoAddress) return demo;
  if (auth.status === 'unconfigured' || auth.status === 'anonymous') {
    if (invitation.pending) return <FriendInvitation key={invitation.pending.code ?? 'invalid'} {...invitationProps} />;
    if (experience.screen === 'demo') return demo;
    return (
      <ArrivalScreen
        screen="sign-in"
        onNavigate={leaveSignIn}
        {...signInsFor(signInWith, stepWish)}
      />
    );
  }
  if (!repo) return null;
  return (
    <FriendsActivityProvider key={auth.user?.id} auth={apiAuth!} paused={!!invitation.pending}>
    <ParcelsProvider key={auth.user?.id} repo={repo}>
      {/* The list waits for the carrier catalog before it holds a parcel it needs it for (ParcelsContext): should a
          card ask it one more thing, it shows once it is here. */}
      <Suspense fallback={<Opening />}>
      <KeepPendingParcel auth={apiAuth!} />
      {linkId || landingAddress ? <SignedInPeek auth={apiAuth!} email={auth.user?.email} serverLinkId={parcelLinkId} />
        : invitation.pending ? <AuthenticatedInvitation key={invitation.pending.code ?? 'invalid'} {...invitationProps} client={friendsClient} /> : <><App
        accountEmail={auth.user?.email ?? t('native.account')}
        onSignOut={handleSignOut}
        onExportAccount={handleExport}
        onDeleteAccount={handleDelete}
        onOpenLanding={openLanding}
        apiAuth={apiAuth}
        signIn={signInWith}
      /><BringAlongParcels auth={apiAuth!} />
      {/* What a page left to say, such as how a move from another device went. At the top, clear of the tab bar. */}
      <NoticeToast place="top" /></>}
      </Suspense>
    </ParcelsProvider>
    </FriendsActivityProvider>
  );
}

function AuthenticatedInvitation(props: ComponentProps<typeof FriendInvitation>) {
  const { parcels } = useParcels();
  return <FriendInvitation {...props} parcels={parcels} />;
}

/**
 * A parcel page opened by someone signed in: it can join their deliveries
 * without leaving the page. The landing at its own address shows them the way
 * back to their deliveries.
 */
function SignedInPeek({ auth, email, serverLinkId }: { auth: ApiAuth; email?: string; serverLinkId: string | null }) {
  const { parcels, loading, retryLoad, readAt, mode, currentParcels } = useParcels();
  const session = useMemo<PeekSession>(() => ({
    account: 'signed-in',
    email,
    signIn: () => undefined,
    async keep(linkId) {
      const outcome = await keepParcelLink(linkId, auth);
      if (outcome.outcome === 'kept' || outcome.outcome === 'already') void retryLoad();
      return outcome;
    },
    deliveries: loading ? undefined : parcels,
    openDeliveries: (parcelId) => {
      leaveParcelLink(parcelId ? `/?parcel=${encodeURIComponent(parcelId)}` : '/');
      // The deliveries open at their top, wherever on the page the way to them stood.
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
  }), [auth, email, parcels, loading, retryLoad]);
  // An agent in the browser reads their deliveries here too, and opens a parcel or Add among them (pageTools.ts): what
  // Add is to hold waits for the deliveries' add sheet, as what a visitor typed at the door before signing in does.
  const { openDeliveries } = session;
  usePageTools(listedSource({ mode, readAt, retryLoad, currentParcels }, {
    open: (id) => openDeliveries?.(id),
    add: (text) => {
      rememberPendingAdd(text);
      openDeliveries?.();
    },
  }));
  return <PeekRoot session={session} serverLinkId={serverLinkId} />;
}

const NO_SIGN_IN = { configured: false, googleEnabled: false, emailOtpEnabled: false, sendCode: async () => undefined, verifyCode: async () => undefined };

let demoDeliveries: ParcelRepo | undefined;
/** The demo's deliveries, made once for the page's life. */
const sharedDemoDeliveries = (code: NonNullable<ReturnType<typeof demoCode.read>>) => demoDeliveries ??= code.createDemoRepo();

/**
 * The same in a build without an API, where the demo stands in for an
 * account: an invitation, the demo deliveries, and the sign-in step that
 * leads to them. `DemoApplication` says which.
 */
export function DemoAccount({ repo: given, experience, invitation, demoAddress, leaveSignIn }: {
  repo?: ParcelRepo;
  experience: ReturnType<typeof useEntryExperience>;
  invitation: PendingInvitationState;
  /** The page is at the demo's address. */
  demoAddress: boolean;
  /** The sign-in step's own navigation. */
  leaveSignIn: (next: EntryScreen) => void;
}) {
  const code = demoCode.useCode(!given && experience.screen === 'demo');
  const repo = given ?? (code && sharedDemoDeliveries(code));
  // The demo's address shows the demo; an invitation waiting in this tab comes back after it.
  if (invitation.pending && !demoAddress) {
    return <FriendInvitation key={invitation.pending.code ?? 'invalid'} invitation={invitation}
      onDismiss={() => { invitation.clear(); experience.navigate('welcome'); }} {...NO_SIGN_IN} />;
  }
  if (experience.screen === 'demo') {
    if (!repo) return <Opening />;
    return <ParcelsProvider repo={repo}>
      <KeepPendingInDemo repo={repo} />
      {/* Without accounts the landing is at `/`: its link leaves the demo for it. */}
      <App onExitDemo={() => experience.navigate('welcome')} onOpenLanding={() => experience.navigate('welcome')} />
      <BringAlongInDemo repo={repo} />
    </ParcelsProvider>;
  }
  return <ArrivalScreen screen="sign-in" onNavigate={leaveSignIn} {...NO_SIGN_IN} />;
}
