import { useEffect } from 'react';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { androidAppLink } from '../lib/androidTest';
import { appStoreLink } from '../lib/appStore';
import { SHOPS, shopId } from '../lib/shops';
import { useAppStore, useSite } from '../SiteContext';
import { AppOffer } from './AppOffer';

/** The offers this page load has counted as shown, by where they stood, their shop and their number: each counts once. */
const counted = new Set<string>();

/**
 * Import from shops, offered under a note that a number is a shop's own: a tracking number only its account tracks
 * (`account`), or its order number (`order`). The apps read the reader's orders on the shop's own pages and follow each
 * parcel; the web can't, so this lists the apps, each on every device, as the landing does: whoever reads here may hold
 * the app on another. Only for a shop the apps import from now (`site.shopImport`), on a site with an app.
 */
export function ShopImportOffer({ shop, spot, number, className = '' }: {
  /** The shop the note names, as the note names it: one the apps don't import from offers nothing. */
  shop: string;
  spot: 'account' | 'order';
  /** The number the note is about, so the offer counts once for each. It stays in this page. */
  number: string;
  className?: string;
}) {
  const { t } = useI18n();
  const site = useSite();
  const appStore = useAppStore();
  const android = androidAppLink(site.android);
  const id = shopId(shop);
  const offered = id !== null && Boolean(site.shopImport?.includes(id)) && Boolean(appStore || android);
  useEffect(() => {
    const key = `${spot} ${id} ${number}`;
    if (!offered || counted.has(key)) return;
    counted.add(key);
    trackAction('shop-import-offer-shown', undefined, spot, id!);
  }, [offered, spot, id, number]);
  if (!offered) return null;
  const links = [
    ...appStore ? [{ app: 'iphone', href: appStoreLink(appStore, 'web-shop-import'), label: t('landing.more.app') }] : [],
    ...android ? [{ app: 'android', href: android, label: t('landing.more.androidApp') }] : [],
    ...appStore ? [{ app: 'mac', href: appStoreLink(appStore, 'web-shop-import', true), label: t('landing.more.macApp') }] : [],
  ];
  return <AppOffer className={`shop-import-offer ${className}`.trim()} title={t('door.shopImport.title', { shop: SHOPS[id] })} body={t('door.shopImport.body')}>
    <span className="shop-import-offer__apps">
      {links.map(({ app, href, label }) => <a key={app} href={href} target="_blank" rel="noopener noreferrer"
        onClick={() => trackAction('shop-import-offer-open', undefined, spot, id)}>{label}</a>)}
    </span>
  </AppOffer>;
}
