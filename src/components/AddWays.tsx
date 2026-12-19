import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { androidAppLink } from '../lib/androidTest';
import type { AddWay } from '../lib/addWays';
import { appStoreLink, type AppStoreCampaign } from '../lib/appStore';
import type { StoreApp } from '../lib/storeApps';
import { followed, useShown } from '../peek/landing/counts';
import { useAppStore, useSite } from '../SiteContext';
import { AppOffer } from './AppOffer';
import { Icon, type IconName } from './Icon';

const ICONS: Record<AddWay, IconName> = { shops: 'storefront', emails: 'mail', chatgpt: 'chat' };

/**
 * The ways the site offers: Shops where the apps import from a shop and the site has an app, Emails where the server
 * takes email, ChatGPT where assistants can connect.
 */
export function useAddWays(): AddWay[] {
  const site = useSite();
  const appStore = useAppStore();
  return [
    ...site.shopImport?.length && (appStore || androidAppLink(site.android)) ? ['shops' as const] : [],
    ...site.emailImport ? ['emails' as const] : [],
    ...site.assistants ? ['chatgpt' as const] : [],
  ];
}

/**
 * Under Add's button, or a guest's front door field: "or let Peek add them" and a chip for each way the site offers
 * ([ARCHITECTURE.md](../../docs/ARCHITECTURE.md)). The web reads no shop, so Shops, marked App, shows the apps' links
 * under the chips; Emails and ChatGPT go to `onOpen`, which opens their page, or sign-in for a guest (`signedIn`
 * false). Counted once as it shows, and as a chip is pressed; on the landing's first screen (`landing`), as the
 * landing's other parts are.
 */
export function AddWays({ signedIn, onOpen, className = '', landing = false }: {
  signedIn: boolean;
  onOpen: (way: Exclude<AddWay, 'shops'>) => void;
  className?: string;
  landing?: boolean;
}) {
  const { t } = useI18n();
  const ways = useAddWays();
  const [apps, setApps] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const shown = ways.length > 0;
  useEffect(() => { if (shown && !landing) trackAction('add-ways-shown'); }, [shown, landing]);
  useShown(row, 'ways', shown && landing);
  if (!shown) return null;
  function press(way: AddWay) {
    if (way === 'shops') {
      if (!apps) count(way, 'app');
      setApps(!apps);
      return;
    }
    count(way, signedIn ? 'page' : 'sign-in');
    onOpen(way);
  }
  function count(way: AddWay, to: 'app' | 'page' | 'sign-in') {
    if (landing) followed('ways', way);
    else trackAction('add-ways-open', undefined, to, way);
  }
  return <div ref={row} className={`add-ways ${className}`.trim()}>
    <p className="add-ways__title">{t('add.ways.title')}</p>
    <div className="add-ways__chips">
      {ways.map((way) => <button key={way} type="button" className="add-ways__chip" aria-expanded={way === 'shops' ? apps : undefined}
        onClick={() => press(way)}>
        <Icon name={ICONS[way]} />{t(`add.ways.${way}`)}{way === 'shops' && <small className="add-ways__tag">{t('add.ways.app')}</small>}
      </button>)}
    </div>
    {apps && <ShopApps className="add-ways__apps" campaign={landing ? 'web-landing-ways' : 'web-add-ways'}
      onFollow={(app) => landing ? followed('ways', app) : trackAction('add-ways-app-open', undefined, undefined, app)} />}
  </div>;
}

/**
 * Import from shops in the apps, for the web, which reads no shop: Peek's mark, what the apps do, and a link to each
 * app's store, the iPhone's and the Mac's where the site has an App Store app, Android's where it has one. `onFollow`
 * counts a link followed.
 */
export function ShopApps({ campaign, className, onFollow }: {
  campaign: Extract<AppStoreCampaign, 'web-add-ways' | 'web-landing-ways' | 'web-settings-shops'>;
  className: string;
  onFollow: (app: StoreApp) => void;
}) {
  const { t } = useI18n();
  const site = useSite();
  const appStore = useAppStore();
  const android = androidAppLink(site.android);
  const links: { app: StoreApp; href: string; label: string }[] = [
    ...appStore ? [{ app: 'iphone' as const, href: appStoreLink(appStore, campaign), label: t('landing.more.app') }] : [],
    ...android ? [{ app: 'android' as const, href: android, label: t('landing.more.androidApp') }] : [],
    ...appStore ? [{ app: 'mac' as const, href: appStoreLink(appStore, campaign, true), label: t('landing.more.macApp') }] : [],
  ];
  return <AppOffer className={className} title={t('add.ways.apps.title')} body={t('door.shopImport.body')}>
    <span className="add-ways__links">
      {links.map(({ app, href, label }) => <a key={app} href={href} target="_blank" rel="noopener noreferrer" onClick={() => onFollow(app)}>{label}</a>)}
    </span>
  </AppOffer>;
}
