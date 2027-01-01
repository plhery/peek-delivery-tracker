'use client';

import { startAnalytics } from './lib/analytics';
import { catalogCode } from './lib/catalogCode';
import { countEmailFollow } from './lib/emailFollow';
import { forgetOldNoteDrafts } from './lib/noteDraft';
import { countNotificationOpen } from './lib/notificationOpen';
import { answerNotificationTaps } from './lib/notificationTap';
import { useCallback, useEffect } from 'react';
import { accountCode } from './accountCode';
import { ApiApplication } from './ApiApplication';
import { AuthProvider } from './auth/AuthContext';
import { siteAuthConfig as authConfig } from './auth/siteAuth';
import { GuideLinksProvider, guideLinksFor, type GuideLinkSets } from './guides/GuideLinks';
import { useI18n, type Locale } from './i18n';
import { isDemoBuild } from './lib/buildMode';
import { useFollowLanguage } from './lib/followLanguage';
import { enableAppBadgeClearing } from './lib/pushNotifications';
import { checkForUpdatesOnResume, enablePwaLiveReload, registerPwaServiceWorker } from './lib/pwaUpdates';
import { AppearanceProvider } from './lib/appearance';
import { useEntryHint } from './lib/entryHint';
import { useDemoAddress, useEntryExperience } from './lib/experience';
import { useArrival } from './lib/inPlace';
import { MovedHost } from './lib/movedHost';
import { ParcelIllustration } from './components/Icon';
import { followAlertLanguage } from './peek/alerts';
import { usePendingInvitation } from './lib/friendInvites';
import { deviceCode } from './peek/lookup/deviceCode';
import { doorCode } from './peek/lookup/doorCode';
import { demoLinksCode } from './peek/links';
import { PageWords } from './PageWords';
import { PeekRoot } from './peek/PeekRoot';
import { useSite } from './SiteContext';
import { useLandingRoute, useParcelLinkRoute } from './peek/route';
import { useVisitorSession } from './peek/visitor';
import { demoCode } from './store/demoCode';
import type { ParcelRepo } from './types';

export { shouldUseDemoRepository } from './lib/buildMode';

interface ApplicationProps {
  invitationRoute?: boolean;
  /** The link id of the parcel page the server rendered, at `/p/<id>`. */
  parcelLinkId?: string | null;
  /** The server rendered the demo's address, `/demo`. */
  demoRoute?: boolean;
  /** The server rendered one of the landing's own addresses: `/home`, or a language's such as `/de`. */
  landingRoute?: boolean;
  /** The server has mail settings: it emails accounts when a parcel is delivered. */
  deliveryEmails?: boolean;
  /** The language the server wrote the page in. */
  initialLocale: Locale;
  /**
   * The guides' links in the page's language and English (`appGuideLinks`), none on a site that serves no guides: the
   * page fetches every language's only when the reader switches to another.
   */
  initialGuides: GuideLinkSets | undefined;
}

export function ClientApplication({ movedTo, ...props }: ApplicationProps & {
  /** The origin the site moved to, when the server rendered the page on a host it has left. */
  movedTo?: string;
}) {
  // On a host the site has left, nothing of the app starts until it is known to stay there.
  return movedTo ? <MovedHost to={movedTo}><Application {...props} /></MovedHost> : <Application {...props} />;
}

function Application({ invitationRoute = false, parcelLinkId = null, demoRoute = false, landingRoute = false, deliveryEmails = false, initialLocale, initialGuides }: ApplicationProps) {
  // A browser that will open on the account's screens, or on its own parcels, comes alive with their code in hand:
  // the demo's deliveries, the list of the parcels, the door that reads their numbers, the carrier catalog they are read with and, in a build
  // without an API, the demo's links that answer for them.
  accountCode.useEarly();
  demoCode.useEarly();
  deviceCode.useEarly();
  doorCode.useEarly();
  catalogCode.useEarly();
  demoLinksCode.useEarly();
  useArrival();
  const { legalPages, auth } = useSite();
  const guidesAlong = useCallback((locale: Locale) => guideLinksFor(initialGuides, locale), [initialGuides]);

  useEffect(() => {
    void startAnalytics();
    countNotificationOpen();
    forgetOldNoteDrafts();
    countEmailFollow();
    const disableReload = enablePwaLiveReload();
    let disposed = false;
    let disableUpdateChecks = () => {};
    if (process.env.NODE_ENV === 'production') {
      void registerPwaServiceWorker(undefined, legalPages).then((registration) => {
        if (registration && !disposed) disableUpdateChecks = checkForUpdatesOnResume(registration);
      }).catch(() => undefined);
    }
    const disableBadgeClearing = enableAppBadgeClearing();
    const stopAnswering = answerNotificationTaps();
    return () => {
      disposed = true;
      disableReload();
      disableUpdateChecks();
      disableBadgeClearing();
      stopAnswering();
    };
  }, [legalPages]);

  return (
    <PageWords locale={initialLocale} along={guidesAlong}>
      <GuideLinksProvider links={initialGuides}>
      <AlertLanguage />
      <AppearanceProvider>
      {isDemoBuild ? <DemoApplication invitationRoute={invitationRoute} parcelLinkId={parcelLinkId} demoRoute={demoRoute} landingRoute={landingRoute} /> : (
        <AuthProvider config={auth ?? authConfig}>
          <ApiApplication invitationRoute={invitationRoute} parcelLinkId={parcelLinkId} demoRoute={demoRoute} landingRoute={landingRoute} deliveryEmails={deliveryEmails} />
        </AuthProvider>
      )}
      </AppearanceProvider>
      </GuideLinksProvider>
    </PageWords>
  );
}

/** The alerts this browser turned on for parcel links, signed in or not, are written in the app's language. */
function AlertLanguage() {
  useFollowLanguage(followAlertLanguage);
  return null;
}

/**
 * A build without an API: everyone is a visitor, and the demo stands in for an account. Its deliveries (`repo`, made
 * with the account's code when none is given) read numbers with the carrier catalog, which the page starts without.
 */
export function DemoApplication({ repo, invitationRoute = false, parcelLinkId = null, demoRoute = false, landingRoute = false }: {
  repo?: ParcelRepo;
  invitationRoute?: boolean;
  parcelLinkId?: string | null;
  demoRoute?: boolean;
  landingRoute?: boolean;
}) {
  const { t } = useI18n();
  const invitation = usePendingInvitation(invitationRoute);
  const experience = useEntryExperience(demoRoute);
  const demoAddress = useDemoAddress(demoRoute);
  const linkId = useParcelLinkRoute(parcelLinkId);
  const landingAddress = useLandingRoute(landingRoute);
  const session = useVisitorSession('visitor');
  // Without accounts the page knows who is looking as soon as it is live.
  useEntryHint(true);
  // A parcel's address shows the parcel, and the landing's the landing, whatever this browser was doing before.
  const peek = Boolean(linkId || landingAddress || (!invitation.pending && experience.screen === 'welcome'));
  // The rest is the account's: an invitation, the demo deliveries, the sign-in step. Its code is fetched when one is about to show.
  const code = accountCode.useCode(!peek);
  demoCode.useCode(!repo && !peek && experience.screen === 'demo');

  if (peek) return <PeekRoot session={session} serverLinkId={parcelLinkId} />;
  if (!code) return <div className="auth-loading" role="status"><ParcelIllustration /><span>{t('auth.loading')}</span></div>;
  return <code.DemoAccount repo={repo} experience={experience} invitation={invitation} demoAddress={demoAddress} leaveSignIn={session.leaveSignIn} />;
}
