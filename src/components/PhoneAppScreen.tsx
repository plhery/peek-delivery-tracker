'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { holdsSignIn } from '../auth/savedSignIn';
import type { GuideAddresses } from '../guides/guideAddresses';
import { GuideTitleLink } from '../guides/GuideTitleLink';
import { I18nProvider, LanguageControl, type Locale, type Messages, useI18n } from '../i18n';
import { startAnalytics, trackAction, trackScreen } from '../lib/analytics';
import { AppearanceProvider } from '../lib/appearance';
import { onIPad } from '../lib/appStore';
import { backOnSite } from '../lib/backOnSite';
import { phoneAppAndroidLink, phoneAppStoreLink } from '../lib/phoneApp';
import { useTabTitle } from '../lib/tabTitle';
import { useAppStore, useSite } from '../SiteContext';
import { AndroidRobotCredit, PlatformLogo } from '../peek/landing/glyphs';
import { Icon } from './Icon';
import { PeekMark } from './PeekMark';
import './PhoneAppScreen.css';

/**
 * `/app` for whoever the server could not send on to an app ([phoneApp](../lib/phoneApp.ts)): a computer gets the
 * code to scan with its phone and the site's apps, and an iPad whose Safari says it is a Mac goes on to the App Store,
 * or to the home page while the site holds the iPhone app back.
 * Under the apps, their guides, in the reader's language or the nearest one they are written in.
 */
export function PhoneAppScreen({ source, guides, initialLocale, initialMessages }: {
  /** The `utm_source` the address came with, passed on to the app's link. */
  source?: string;
  /** The guides to the iPhone and the Android app. */
  guides?: { iphone: GuideAddresses; android: GuideAddresses };
  initialLocale?: Locale;
  initialMessages?: Messages;
}) {
  return <I18nProvider initialLocale={initialLocale} initialMessages={initialMessages}>
    <AppearanceProvider><PhoneApp source={source} guides={guides} /></AppearanceProvider>
  </I18nProvider>;
}

/** Whether the browser is an iPad does not change while the page is open. */
const stays = () => () => {};
const notKnown = () => false;

function PhoneApp({ source, guides }: { source?: string; guides?: { iphone: GuideAddresses; android: GuideAddresses } }) {
  const { t, locale } = useI18n();
  const site = useSite();
  const appStore = site.appStore && phoneAppStoreLink(site.appStore, source);
  const android = phoneAppAndroidLink(site.android, source);
  // The server sends the page a computer gets; an iPad hides it as soon as it runs and goes on to the App Store, or to
  // the home page while the site holds the app back.
  const iPad = useSyncExternalStore(stays, onIPad, notKnown) && appStore !== null;
  const iPadGoesTo = site.appStoreHeldBack ? '/' : appStore;
  // Nor does the page offer an iPhone or an iPad the App Store before it has gone on, while the app is held back.
  const offeredApp = useAppStore();
  const offered = offeredApp && phoneAppStoreLink(offeredApp, source);
  useTabTitle(`${t('app.title')} — ${t('phoneApp.title')}`);
  useEffect(() => {
    if (iPad && iPadGoesTo) {
      location.replace(iPadGoesTo);
      return;
    }
    trackScreen('get-app', holdsSignIn() ? 'account' : 'anonymous');
    void startAnalytics({ open: false });
  }, [iPad, iPadGoesTo]);

  return <div className="phone-app" hidden={iPad}>
    <header className="phone-app__header">
      {/* The home page is another document. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" onClick={backOnSite}><Icon name="back" />{t('androidTest.page.back')}</a>
      <LanguageControl />
    </header>
    <main className="phone-app__main" aria-labelledby="phone-app-title">
      <PeekMark size={60} />
      <h1 id="phone-app-title">{t('phoneApp.title')}</h1>
      {/* On a computer the phone is a scan away. */}
      <div className="phone-app__qr">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing, fetched only where it shows */}
        <img src="/landing/app-qr.svg" alt="" width={168} height={168} />
        <span><strong>{t('landing.more.qr.title')}</strong><span>{t('landing.more.qr.body')}</span></span>
      </div>
      <div className="phone-app__buttons">
        {offered && <a className="button button--apple" href={offered} target="_blank" rel="noopener noreferrer"><PlatformLogo name="apple" />{t('landing.more.app')}</a>}
        {android && <a className="button button--android" href={android} onClick={() => trackAction('android-test-open', undefined, 'get-app')}>
          <PlatformLogo name="android" />{t('landing.more.androidApp')}
        </a>}
      </div>
      {guides && <p className="phone-app__guides">
        <GuideTitleLink guide={guides.iphone} locale={locale} />
        <GuideTitleLink guide={guides.android} locale={locale} />
      </p>}
      {android && <AndroidRobotCredit className="phone-app__credit" />}
    </main>
  </div>;
}
