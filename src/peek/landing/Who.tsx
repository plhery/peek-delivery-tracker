import { useRef, type ReactNode } from 'react';
import { DonateLink } from '../../components/DonateLink';
import { Icon } from '../../components/Icon';
import { PeekMark } from '../../components/PeekMark';
import { LanguageControl, useI18n, type MessageKey } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import { androidAppLink, fdroidLink } from '../../lib/androidTest';
import { appStoreLink } from '../../lib/appStore';
import { microsoftStoreLink } from '../../lib/computerApp';
import { LANDING_PATH, landingAtRoot } from '../../lib/experience';
import { STORE_APPS, type StoreApp } from '../../lib/storeApps';
import { useAppStore, useSite } from '../../SiteContext';
import { usePeekSession } from '../session';
import { useShown } from './counts';
import { AndroidRobotCredit, LandingIcon, XLogo } from './glyphs';
import { GuidesLink } from './Guides';
import { AUTHOR_URL, OTHER_SITES } from './links';
import { WhoReviews } from './Reviews';
import { STORE_APP_LABEL, storeAppOpened, useStoreAppsSeen } from './storeApps';

const FACTS: readonly { icon: ReactNode; title: MessageKey; body: MessageKey }[] = [
  { icon: <LandingIcon name="github" />, title: 'link.source', body: 'landing.who.source' },
  { icon: <Icon name="lock" />, title: 'landing.who.account.title', body: 'landing.who.account.body' },
  { icon: <LandingIcon name="forgets" />, title: 'landing.who.forgets.title', body: 'landing.who.forgets.body' },
];

/**
 * "Who's behind Peek?": an open-source project, no account needed, a parcel forgotten on its own, and the ways to its
 * code and, where the site names them (`AUTHOR_LINKS`), its author. Where the site shows its iPhone app's reviews,
 * three more of them close the card.
 */
export function Who() {
  const { t } = useI18n();
  const { source, author } = useSite();
  const title = useRef<HTMLHeadingElement>(null);
  useShown(title, 'who');
  return <section className="landing-who" aria-labelledby="landing-who-title">
    <h2 ref={title} id="landing-who-title">{t('landing.who.title')}</h2>
    <ul className="landing-who__facts">
      {FACTS.map(({ icon, title, body }) => <li key={title}>
        <span className="landing-who__icon">{icon}</span>
        <strong>{t(title)}</strong>
        <span>{t(body)}</span>
      </li>)}
    </ul>
    <div className="landing-who__links">
      <a className="button landing-who__source" href={source} target="_blank" rel="noopener noreferrer"><LandingIcon name="github" />{t('landing.who.github')}</a>
      {author && <a className="button landing-who__author" href={AUTHOR_URL} target="_blank" rel="noopener noreferrer" aria-label={t('landing.who.x')}><XLogo />@plhery</a>}
    </div>
    <WhoReviews />
  </section>;
}

/**
 * The foot of the page: the name, the guides, the privacy notice, the accessibility page, the apps as the card above
 * lists them, the code, a way to donate, the language, what else its author makes, and the Android
 * robot's credit; each where the site has it.
 */
export function LandingFooter() {
  const { t, locale } = useI18n();
  const site = useSite();
  const appStore = useAppStore();
  const android = androidAppLink(site.android);
  const fdroid = fdroidLink(site.android);
  const apps = STORE_APPS.filter((app) => app === 'android' ? Boolean(android) : app === 'fdroid' ? Boolean(fdroid)
    : app === 'windows' ? Boolean(site.microsoftStore) : Boolean(appStore));
  const footer = useRef<HTMLElement>(null);
  useStoreAppsSeen(footer, 'footer', apps);
  const href = (app: StoreApp) => app === 'android' ? android! : app === 'fdroid' ? fdroid!
    : app === 'windows' ? microsoftStoreLink(site.microsoftStore!, 'footer') : appStoreLink(appStore!, 'web-footer', app === 'mac');
  const { account } = usePeekSession();
  // English lives at `/`. Where that is the deliveries, the demo or the sign-in step, the landing in English is at its own address.
  const englishAddress = () => account === 'visitor' && landingAtRoot() ? '/' : LANDING_PATH;
  return <footer ref={footer} className="landing-footer">
    <span className="landing-footer__name"><PeekMark size={18} />{t('app.title')} · {t('app.tagline')}</span>
    <GuidesLink />
    {site.privacy && <a href={site.privacy} onClick={() => trackAction('privacy-open')}>{t('auth.privacyLink')}</a>}
    {site.legalPages && <a href="/accessibility.html">{t('landing.footer.accessibility')}</a>}
    {apps.map((app) => app === 'android'
      ? <a key={app} href={href(app)} onClick={() => { trackAction('android-test-open', undefined, 'footer'); storeAppOpened('footer', app); }}>{t(STORE_APP_LABEL[app])}</a>
      : <a key={app} href={href(app)} target="_blank" rel="noopener noreferrer" onClick={() => storeAppOpened('footer', app)}>{t(STORE_APP_LABEL[app])}</a>)}
    <a href={site.source} target="_blank" rel="noopener noreferrer"><LandingIcon name="github" />GitHub</a>
    <DonateLink spot="landing" />
    <LanguageControl englishAddress={englishAddress} />
    {/* The sentence is cut around the three names, which are the links. What touches a name, a comma or the "d’" before it, stays on
        its line, up to the next name where a language writes no space between them. No `noreferrer`: each site may see that the visit
        came from Peek. */}
    {site.author && <p className="landing-footer__maker">
      {t('landing.footer.maker').split(/([^\s{}]*\{\{(?:horoscope|monkey|scootradar)\}\}[^\s{}]*)/).map((part, index) => {
        if (index % 2 === 0) return part;
        const [, before, name, after] = /^(\S*)\{\{(\w+)\}\}(\S*)$/.exec(part) ?? [];
        const site = OTHER_SITES[name as keyof typeof OTHER_SITES];
        return <span key={name} className="landing-footer__site">
          {before}<a href={site.address(locale)} target="_blank" rel="noopener">{site.name}</a>{after}
        </span>;
      })}
    </p>}
    {/* The Android app's button above draws Google's robot, whose license asks for this. */}
    {apps.includes('android') && <AndroidRobotCredit className="landing-footer__credit" />}
  </footer>;
}
