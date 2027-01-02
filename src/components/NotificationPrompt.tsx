import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useI18n } from '../i18n';
import type { ApiAuth } from '../lib/apiClient';
import { trackAction } from '../lib/analytics';
import { appStoreLink, onIPad } from '../lib/appStore';
import {
  dismissNotificationInvitation,
  notificationInvitationDismissed,
  subscribeToNotificationInvitation,
} from '../lib/notificationInvitation';
import { enablePushNotifications, inspectPushState, pushFailure, type PushState } from '../lib/pushNotifications';
import { SilentRequestError, useOnceAllowed } from '../lib/silentRequest';
import { useAppStore } from '../SiteContext';
import { HomeScreenSteps } from './HomeScreenSteps';
import { Icon } from './Icon';

/** A nonmodal invitation: no automatic permission request or focus change. */
export function NotificationPrompt({ apiAuth, eligible }: { apiAuth: ApiAuth; eligible: boolean }) {
  const { t, locale } = useI18n();
  const appStore = useAppStore();
  const dismissed = useSyncExternalStore(
    subscribeToNotificationInvitation,
    () => notificationInvitationDismissed(apiAuth.userId),
    () => true,
  );
  const [closed, setClosed] = useState(false);
  const [state, setState] = useState<PushState | null>(null);
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // Edge put its question behind the bell in its address bar: the card says where, until the reader answers there.
  const [silent, setSilent] = useState(false);
  const onceAllowed = useOnceAllowed();
  const inFlight = useRef(false);
  const alive = useRef(true);
  const revision = useRef(0);
  const panel = useRef<HTMLElement>(null);
  const primary = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  // The Home Screen link that opened the steps is gone; its tap carries on to "Got it".
  useEffect(() => { if (help) primary.current?.focus({ preventScroll: true }); }, [help]);

  useEffect(() => {
    if (!eligible || dismissed || closed) return;
    let cancelled = false;
    const inspect = () => {
      if (document.visibilityState === 'hidden' || inFlight.current) return;
      const current = ++revision.current;
      void inspectPushState(apiAuth).then((next) => {
        if (!cancelled && revision.current === current) setState(next);
      }).catch(() => {
        if (!cancelled && revision.current === current) setState(null);
      });
    };
    inspect();
    window.addEventListener('focus', inspect);
    document.addEventListener('visibilitychange', inspect);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', inspect);
      document.removeEventListener('visibilitychange', inspect);
    };
  }, [apiAuth, eligible, dismissed, closed]);

  /** Also while alerts are being turned on, which takes as long as a first visit's installation: that goes on. */
  function dismiss() {
    // Return focus only when it would otherwise be stranded in the removed popup.
    if (panel.current?.contains(document.activeElement)) {
      document.querySelector<HTMLButtonElement>('.account-trigger')?.focus({ preventScroll: true });
    }
    dismissNotificationInvitation(apiAuth.userId);
    setClosed(true);
  }

  function getApp() {
    trackAction('notifications-app-get');
    // Close after the tap: a link taken out of the page before then follows nowhere.
    window.setTimeout(dismiss);
  }

  /** `bell`: Edge's question behind its bell was just answered with a yes. */
  async function enable(bell = false) {
    if (state?.kind !== 'prompt' || inFlight.current) return;
    inFlight.current = true;
    ++revision.current;
    setBusy(true);
    setFailed(false);
    setSilent(false);
    try {
      // Keep this call directly in the click handler for browser user activation.
      await enablePushNotifications(state.publicKey, apiAuth, locale);
      trackAction('notifications-enable', 'success');
      if (bell) trackAction('notifications-silent-allowed', 'success', 'card');
      if (alive.current) dismiss();
    } catch (reason) {
      trackAction('notifications-enable', 'error', undefined, pushFailure(reason));
      if (bell) trackAction('notifications-silent-allowed', 'error', 'card');
      if (!alive.current) return;
      if (reason instanceof SilentRequestError) {
        trackAction('notifications-silent-shown', undefined, 'card');
        setSilent(true);
        onceAllowed(() => void enable(true));
      } else if (Notification.permission !== 'granted') dismiss();
      else setFailed(true);
    } finally {
      inFlight.current = false;
      if (alive.current) setBusy(false);
    }
  }

  if (!eligible || dismissed || closed || (state?.kind !== 'prompt' && state?.kind !== 'install')) return null;
  // Outside the Home Screen, the app comes first and the Home Screen's steps a link below it; without an app, the steps.
  const steps = help || (state.kind === 'install' && !appStore);
  const offer = state.kind === 'install' && !steps ? appStore : null;
  const [orBefore, orAfter] = t('notifications.prompt.homeScreen').split('{{link}}');

  return (
    <section
      ref={panel}
      className="notification-prompt"
      aria-labelledby="notification-prompt-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') { event.stopPropagation(); dismiss(); }
      }}
    >
      <button className="notification-prompt__close" type="button" aria-label={t('common.close')} onClick={dismiss}>
        <Icon name="close" />
      </button>
      <h2 id="notification-prompt-title">{t(steps ? 'notifications.prompt.installTitle' : 'notifications.prompt.title')}</h2>
      {steps ? <HomeScreenSteps then="notifications" /> : <p role={silent ? 'status' : undefined}>{t(silent ? 'notifications.prompt.edge' : 'notifications.prompt.description')}</p>}
      {failed && <p className="notification-prompt__error" role="alert">{t('notifications.error.enable')}</p>}
      <div className="notification-prompt__actions">
        {offer
          ? <a className="button button--primary" href={appStoreLink(offer, 'web-invite')} onClick={getApp}>
            {t(onIPad() ? 'notifications.prompt.app.ipad' : 'notifications.prompt.app')}
          </a>
          : <button ref={primary} className="button button--primary" type="button" disabled={busy} aria-busy={busy} onClick={steps || silent ? dismiss : () => void enable()}>
            {t(steps || silent ? 'notifications.prompt.gotIt' : busy ? 'notifications.enabling' : failed ? 'common.retry' : 'notifications.enable')}
          </button>}
        {!steps && !silent && <button className="notification-prompt__later" type="button" onClick={dismiss}>{t('onboarding.notifications.notNow')}</button>}
      </div>
      {offer && <p className="notification-prompt__or">
        {orBefore}<button type="button" onClick={() => setHelp(true)}>{t('notifications.prompt.homeScreenLink')}</button>{orAfter}
      </p>}
    </section>
  );
}
