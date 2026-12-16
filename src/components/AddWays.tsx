import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { androidAppLink } from '../lib/androidTest';
import type { AddWay } from '../lib/addWays';
import { appStoreLink } from '../lib/appStore';
import type { StoreApp } from '../lib/storeApps';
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
 * false). Counted once as it shows, and as a chip is pressed.
 */
export function AddWays({ signedIn, onOpen, className = '' }: {
  signedIn: boolean;
  onOpen: (way: Exclude<AddWay, 'shops'>) => void;
  className?: string;
}) {
  const { t } = useI18n();
  const site = useSite();
  const appStore = useAppStore();
  const ways = useAddWays();
  const [apps, setApps] = useState(false);
  const shown = ways.length > 0;
  useEffect(() => { if (shown) trackAction('add-ways-shown'); }, [shown]);
  if (!shown) return null;
  const android = androidAppLink(site.android);
  const links: { app: StoreApp; href: string; label: string }[] = [
    ...appStore ? [{ app: 'iphone' as const, href: appStoreLink(appStore, 'web-add-ways'), label: t('landing.more.app') }] : [],
    ...android ? [{ app: 'android' as const, href: android, label: t('landing.more.androidApp') }] : [],
    ...appStore ? [{ app: 'mac' as const, href: appStoreLink(appStore, 'web-add-ways', true), label: t('landing.more.macApp') }] : [],
  ];
  function press(way: AddWay) {
    if (way === 'shops') {
      if (!apps) trackAction('add-ways-open', undefined, 'app', 'shops');
      setApps(!apps);
      return;
    }
    trackAction('add-ways-open', undefined, signedIn ? 'page' : 'sign-in', way);
    onOpen(way);
  }
  return <div className={`add-ways ${className}`.trim()}>
    <p className="add-ways__title">{t('add.ways.title')}</p>
    <div className="add-ways__chips">
      {ways.map((way) => <button key={way} type="button" className="add-ways__chip" aria-expanded={way === 'shops' ? apps : undefined}
        onClick={() => press(way)}>
        <Icon name={ICONS[way]} />{t(`add.ways.${way}`)}{way === 'shops' && <small className="add-ways__tag">{t('add.ways.app')}</small>}
      </button>)}
    </div>
    {apps && <AppOffer className="add-ways__apps" title={t('add.ways.apps.title')} body={t('door.shopImport.body')}>
      <span className="add-ways__links">
        {links.map(({ app, href, label }) => <a key={app} href={href} target="_blank" rel="noopener noreferrer"
          onClick={() => trackAction('add-ways-app-open', undefined, undefined, app)}>{label}</a>)}
      </span>
    </AppOffer>}
  </div>;
}
