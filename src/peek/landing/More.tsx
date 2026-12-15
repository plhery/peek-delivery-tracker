import { Suspense, useRef } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import { Seal } from '../../components/Seal';
import { PassportSeal } from '../../components/passport/PassportSeal';
import { PeekMark } from '../../components/PeekMark';
import { useI18n, type MessageKey } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import { androidAppLink, fdroidLink } from '../../lib/androidTest';
import { appStoreLink } from '../../lib/appStore';
import { microsoftStoreLink, useComputerApp } from '../../lib/computerApp';
import { DEMO_PATH } from '../../lib/experience';
import { storeAppsFor, useStoreAppDevice, type StoreApp } from '../../lib/storeApps';
import { useAppStore, useSite } from '../../SiteContext';
import { usePeekSession } from '../session';
import { seen, useSeen, useShown } from './counts';
import { PlatformLogo } from './glyphs';
import { followDemoLink, followInPlace } from './links';
import { RatingLine } from './Reviews';
import { onAppStore, STORE_APP_LABEL, storeAppOpened, useStoreAppsSeen } from './storeApps';
import { lazyPicture, useLive, useNear, useRise } from './useLive';

// The cards and their sample parcels are for whoever scrolls this far.
const SampleList = lazyPicture(() => import('./SampleList'));

const BENEFITS: readonly { icon: IconName; title: MessageKey; body: MessageKey; /** Said only where the server sends the email. */ email?: true }[] = [
  { icon: 'parcel', title: 'landing.more.list.title', body: 'landing.more.list.body' },
  { icon: 'bell', title: 'landing.more.pings.title', body: 'landing.more.pings.body' },
  { icon: 'mail', title: 'landing.more.email.title', body: 'landing.more.email.body', email: true },
  { icon: 'passport', title: 'landing.more.passport.title', body: 'landing.more.passport.body' },
];
const TABS: readonly { icon: IconName; label: MessageKey }[] = [
  { icon: 'parcel', label: 'native.deliveries' }, { icon: 'passport', label: 'passport.title' }, { icon: 'friends', label: 'friends.title' },
];
/** The stamps already in the passport, and the one each delivery adds. */
const STAMPS: readonly { icon: IconName; tone: string; tilt: number }[] = [
  { icon: 'globe', tone: 'blue', tilt: -3 }, { icon: 'express', tone: 'peach', tilt: 2 }, { icon: 'gift', tone: 'lilac', tilt: -2 },
];
const SAMPLE_PARCELS = 3;
const DELIVERED = 10;

/**
 * "Following more than one?": the deliveries list as the app shows it, what
 * signing in adds, and the passport, where a stamp lands each time the
 * journey above delivers. One button signs in, with the demo deliveries a link beside it to try first; the site's apps,
 * where it has any, stand in one card: the one made for this device (Android's on Google Play and on F-Droid), or all of
 * them where the site has none for it or can't tell ([storeApps.ts](../../lib/storeApps.ts)), with the App Store's rating under its apps where the site states
 * one and, on a computer, a code to scan for a phone. On Windows the card's app is the Microsoft Store's, or the web app
 * the browser installs; on Linux and ChromeOS the browser's install joins the list ([computerApp.ts](../../lib/computerApp.ts)).
 */
export function More({ onSignIn, landed }: {
  onSignIn: () => void;
  /** The journey's parcel has just arrived. */
  landed: boolean;
}) {
  const { t, languageTag } = useI18n();
  const { deliveryEmails, account, openDeliveries } = usePeekSession();
  const site = useSite();
  const appStore = useAppStore();
  const android = androidAppLink(site.android);
  const fdroid = fdroidLink(site.android);
  const device = useStoreAppDevice();
  // Windows installs the web app from its Store, or from the browser; Linux and ChromeOS from the browser alone.
  const computer = useComputerApp(site.microsoftStore);
  const computerButton = useRef<HTMLElement>(null);
  const computerShown = () => trackAction('computer-app-view', undefined, 'landing');
  // The button turns into the browser's prompt once the browser offers one, where the site has no Store listing.
  useSeen(computerButton, 'computer-app', computerShown, computer?.kind);
  // Windows' own app is the computer's offer, gone once installed; any other device is sent to the Store's page.
  const apps = storeAppsFor(device, (app) => app === 'android' ? Boolean(android) : app === 'fdroid' ? Boolean(fdroid)
    : app === 'windows' ? Boolean(device === 'windows' ? computer : site.microsoftStore)
    : Boolean(appStore));
  const desktop = computer?.kind === 'prompt' && computer.system === 'linux' ? computer : null;
  const buttons = useRef<HTMLDivElement>(null);
  useStoreAppsSeen(buttons, 'landing', apps);
  const storeButton = (app: StoreApp) => {
    // F-Droid's button names it alone: the site has no logo of F-Droid's to draw.
    const label = <>{app !== 'fdroid' && <PlatformLogo name={app === 'android' ? 'android' : app === 'windows' ? 'computer' : 'apple'} />}{t(STORE_APP_LABEL[app])}</>;
    if (app === 'android') {
      // While the Android app is a closed test, the steps lead there: Google Play lets in only the testers' group.
      return <a key={app} className="button" href={android!} onClick={() => { trackAction('android-test-open', undefined, 'landing'); storeAppOpened('landing', app); }}>{label}</a>;
    }
    if (app === 'windows' && device === 'windows' && computer?.kind === 'prompt') {
      return <button key={app} ref={(element) => { computerButton.current = element; }} type="button" className="button"
        onClick={() => { seen('computer-app', computerShown); storeAppOpened('landing', app); void computer.install('landing'); }}>{label}</button>;
    }
    if (app === 'windows' && device === 'windows' && computer?.kind === 'store') {
      return <a key={app} ref={(element) => { computerButton.current = element; }} className="button" href={computer.href('landing')} target="_blank" rel="noopener noreferrer"
        onClick={() => { seen('computer-app', computerShown); trackAction('computer-app-store', undefined, 'landing'); storeAppOpened('landing', app); }}>{label}</a>;
    }
    const href = app === 'fdroid' ? fdroid! : app === 'windows' ? microsoftStoreLink(site.microsoftStore!, 'landing') : appStoreLink(appStore!, 'web-more', app === 'mac');
    return <a key={app} className="button" href={href} target="_blank" rel="noopener noreferrer" onClick={() => storeAppOpened('landing', app)}>{label}</a>;
  };
  // Someone signed in already has what the section offers: it leads to their deliveries.
  const mine = account === 'signed-in' && openDeliveries;
  const phone = useRef<HTMLDivElement>(null);
  const near = useNear(phone);
  const rise = useRise(phone);
  // The sample's Pip and its maps' pulses move only while some of the picture shows.
  const onScreen = useLive(phone);
  const title = useRef<HTMLHeadingElement>(null);
  useShown(title, 'more');
  return <section className="landing-section landing-more" aria-labelledby="landing-more-title">
    <div className="landing-more__intro">
      <h2 ref={title} id="landing-more-title">{t('landing.more.title')}</h2>
      <p>{t(mine ? 'landing.more.account' : 'landing.more.body')}</p>
    </div>
    {/* A picture of the app: on a wide screen it stands in a phone. Nothing in it is read out. */}
    <div ref={phone} className="landing-phone" data-rise={rise} data-paused={!onScreen || undefined} aria-hidden="true">
      <div className="landing-phone__screen">
        <div className="landing-phone__view">
          <div className="landing-phone__header">
            <PeekMark size={30} /><strong>{t('native.deliveries')}</strong><span className="landing-phone__account"><Icon name="account" /></span>
          </div>
          <div className="landing-phone__main">
            <div className="landing-phone__heading"><strong>{t('app.onTheWaySection')}</strong><span>{SAMPLE_PARCELS}</span></div>
            {/* The cards are the app's own buttons; in a picture none of them takes the focus or a tap. */}
            <fieldset className="app--deliveries landing-list" disabled>{near && <Suspense fallback={null}><SampleList /></Suspense>}</fieldset>
          </div>
          <div className="landing-phone__tabs">
            {TABS.map(({ icon, label }, index) => <span key={label} data-current={index === 0 || undefined}><Icon name={icon} />{t(label)}</span>)}
          </div>
        </div>
      </div>
    </div>
    <div className="landing-more__rest">
      <ul className="landing-benefits">
        {BENEFITS.filter(({ email }) => !email || deliveryEmails).map(({ icon, title, body }) => <li key={title}>
          <span className="landing-benefits__icon"><Icon name={icon} /></span>
          <span><strong>{t(title)}</strong><span>{t(body)}</span></span>
        </li>)}
      </ul>
      <div className="landing-passport" aria-hidden="true">
        <div className="passport-cover landing-passport__cover">
          <span><strong className="passport-cover__count">{DELIVERED.toLocaleString(languageTag)}</strong><span>{t('passport.delivered', { count: DELIVERED })}</span></span>
          <PassportSeal stamp={{ tone: 'green', glyph: 'parcel' }} size="cover" />
        </div>
        <div className="landing-passport__stamps">
          {STAMPS.map(({ icon, tone, tilt }) => <span key={icon} className={`landing-stamp tone-${tone}`} style={{ rotate: `${tilt}deg` }}><Seal icon={icon} /></span>)}
          <span className="landing-stamp landing-stamp--new tone-green" data-landed={landed || undefined}><Seal icon="houses" /></span>
        </div>
      </div>
      {/* What to do next: one main action with the demo as a quiet link beside it, then the apps in one card. */}
      <div className="landing-more__next">
        <div className="landing-more__lead">
          {/* The page has two ways to sign in; this one says what it is for. */}
          {mine
            // eslint-disable-next-line @next/next/no-html-link-for-pages -- followed in place: the app itself answers at `/`
            ? <a className="button button--primary" href="/" onClick={(event) => followInPlace(event, () => mine())}>{t('landing.mine')}</a>
            : <button type="button" className="button button--primary" onClick={onSignIn}>{t('landing.more.signIn')}</button>}
          <a className="landing-more__demo" href={DEMO_PATH} onClick={followDemoLink}>{t('landing.more.demo')}<Icon name="chevron" /></a>
        </div>
        {(apps.length > 0 || desktop) && <div className="landing-apps">
          {/* On a computer either phone is a scan away: the code's address, `/app`, sends each on to its own app. A site
              without an iPhone app has no such address. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing, fetched only where it shows */}
          {appStore && <img className="landing-apps__code" src="/landing/app-qr.svg" alt="" width={100} height={100} loading="lazy" />}
          <div className="landing-apps__stores">
            <strong className="landing-apps__title">{t('phoneApp.title')}</strong>
            {/* The apps side by side, in the same ink: none leads. */}
            <div ref={buttons} className="landing-apps__buttons">
              {apps.map(storeButton)}
              {desktop && <button ref={(element) => { computerButton.current = element; }} type="button" className="button"
                onClick={() => { seen('computer-app', computerShown); void desktop.install('landing'); }}><PlatformLogo name="computer" />{t('landing.more.desktop')}</button>}
            </div>
            {apps.some(onAppStore) && <RatingLine campaign="web-more-rating" part="more-rating" />}
          </div>
        </div>}
      </div>
    </div>
  </section>;
}
