import { useI18n } from '../i18n';
import { SHOP_STOPPED_REASON_KEYS, shopStopped, shopStoppedName, useShopStoppedShown } from '../lib/shopStopped';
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
      <strong>{t('parcel.shopStopped.title', { shop: shopStoppedName(parcel) })}</strong>
      <p>{t(SHOP_STOPPED_REASON_KEYS[reason], { site })}</p>
      <p>{t('parcel.shopStopped.web', { site })}</p>
    </div>
  </div>;
}

/**
 * A card's shop line, "From Amazon", followed by "Updates stopped" in the attention tone while the parcel's updates
 * from the shop stopped; alone where the card names no shop.
 */
export function ShopCardLine({ line, stopped, className = 'parcel-card__sender' }: { line: string | null; stopped: string | null; className?: string }) {
  if (!line && !stopped) return null;
  return <span className={className}>{line}{line && stopped && ' · '}{stopped && <span className="parcel-card__stopped">{stopped}</span>}</span>;
}
