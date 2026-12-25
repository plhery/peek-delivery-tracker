import { useI18n } from '../i18n';
import { sentences } from '../lib/format';
import { SHOP_STOPPED_BANNER_KEYS, SHOP_STOPPED_REASON_KEYS, shopStopped, stoppedSites, useShopStoppedShown, type StoppedSite } from '../lib/shopStopped';
import { parcelShopName } from '../lib/shops';
import type { ParcelWithEvents } from '../types';
import { Glyph } from '../peek/parcel/glyphs';

/**
 * On a parcel's page, why its updates from the shop stopped (shopStopped.ts), and where to start them again: the web
 * has no Import from shops, so it points to the device that reads the site. Counted shown (`shop-stopped-shown`).
 */
export function ShopStoppedNotice({ parcel, className = '' }: { parcel: ParcelWithEvents; className?: string }) {
  const { t } = useI18n();
  const reason = shopStopped(parcel);
  useShopStoppedShown(parcel.id, 'page', reason);
  if (!reason || !parcel.shop) return null;
  const site = parcel.shop.site;
  return <div className={`peekp-note peekp-note--paper peekp-note--stopped ${className}`.trim()} role="note" data-shop-stopped={reason}>
    <span className="peekp-note__icon" aria-hidden="true"><Glyph name="warning" /></span>
    <div>
      <strong>{t('parcel.shopStopped.title', { shop: parcelShopName(parcel) })}</strong>
      <p>{t(SHOP_STOPPED_REASON_KEYS[reason], { site })}</p>
      <p>{t('parcel.shopStopped.web', { site })}</p>
    </div>
  </div>;
}

/** A card's line under its name, "Updates stopped" in the attention tone, while the parcel's updates from its shop stopped. */
export function ShopStoppedLine({ stopped, className = 'parcel-card__sender' }: { stopped: string | null; className?: string }) {
  if (!stopped) return null;
  return <span className={className}><span className="parcel-card__stopped">{stopped}</span></span>;
}

/**
 * Above the list's cards, one banner for each site whose parcels' updates stopped, and why ("amazon.fr signed you out.
 * 2 parcels stopped updating."): the web has no Import from shops, so it names the device to open Peek on. Counted
 * shown (`shop-stopped-shown`, spot `banner`) once for each site and pause.
 */
export function ShopStoppedBanners({ parcels }: { parcels: readonly ParcelWithEvents[] }) {
  const sites = stoppedSites(parcels);
  if (!sites.length) return null;
  return <div className="shop-stopped-banners">
    {sites.map((stopped) => <ShopStoppedBanner key={`${stopped.site} ${stopped.reason}`} stopped={stopped} />)}
  </div>;
}

function ShopStoppedBanner({ stopped }: { stopped: StoppedSite }) {
  const { t } = useI18n();
  const { site, reason, count } = stopped;
  useShopStoppedShown(site, 'banner', reason);
  return <div className="shop-stopped-banner" role="note" data-shop-stopped={reason}>
    <span className="shop-stopped-banner__icon" aria-hidden="true"><Glyph name="warning" /></span>
    <p>
      <strong>{sentences(t(SHOP_STOPPED_BANNER_KEYS[reason], { site }), t(count === 1 ? 'shopImport.stopped.count.one' : 'shopImport.stopped.count.many', { count }))}</strong>
      <span>{t('parcel.shopStopped.web', { site })}</span>
    </p>
  </div>;
}
