import { useEffect, useState } from 'react';
import { AppOffer } from '../components/AppOffer';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { androidAppLink } from '../lib/androidTest';
import { onIPhoneOrIPad } from '../lib/appStore';
import type { StoreApp } from '../lib/storeApps';
import { useAppStore, useSite } from '../SiteContext';
import { androidAddURL, appAddURL } from './appLink';
import { seen } from './landing/counts';

/** The phone this browser runs on, where the site has its app. An Android app's own browser opens no other app. */
function phoneApp(iphone: boolean, android: boolean): Extract<StoreApp, 'iphone' | 'android'> | null {
  if (iphone && onIPhoneOrIPad()) return 'iphone';
  return android && /\bAndroid\b/.test(navigator.userAgent) && !/; wv\)/.test(navigator.userAgent) ? 'android' : null;
}

/**
 * Under the field a link to a number filled, a phone is offered to open the number in Add in the app instead. The
 * iPhone app opens on its own scheme, which Safari refuses where it is not installed; Chrome on Android goes to the
 * app's page without it. Drawn only in the browser, once the link is read; counted as shown once a page load.
 */
export function TrackLinkApp({ text, className = '' }: { text: string; className?: string }) {
  const { t } = useI18n();
  const { android } = useSite();
  const appStore = useAppStore();
  const [phone] = useState(() => phoneApp(Boolean(appStore), Boolean(android)));
  useEffect(() => {
    if (phone) seen('track-link-app', () => trackAction('track-link-app-shown', undefined, 'door', phone));
  }, [phone]);
  if (!phone) return null;
  const href = phone === 'android' && android
    ? androidAddURL(text, android.package, new URL(androidAppLink(android)!, window.location.origin).href)
    : appAddURL(text);
  return <AppOffer className={className} title={t('door.app.title')} body={t('door.app.body')}>
    <a href={href} onClick={() => trackAction('track-link-app-open', undefined, 'door', phone)}>{t('alerts.app.open')}</a>
  </AppOffer>;
}
