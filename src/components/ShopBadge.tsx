import type { Ref } from 'react';
import { useI18n } from '../i18n';
import type { FromShop } from '../types';

/**
 * The shop a parcel came from, as a small neutral pill: beside the carrier's mark on a card, under it on the parcel's
 * page. It is the same on every parcel that has a shop, whatever its name says. A screen reader reads "From Amazon";
 * a long name ends in an ellipsis before the carrier's mark gives way.
 */
export function ShopBadge({ shop, className = '', ref }: { shop: FromShop | null | undefined; className?: string; ref?: Ref<HTMLSpanElement> }) {
  const { t } = useI18n();
  if (!shop) return null;
  const from = t('parcel.fromShop', { shop: shop.name });
  return <span ref={ref} className={`shop-badge ${className}`.trim()} title={from}>
    <span className="shop-badge__name" aria-hidden="true">{shop.name}</span>
    <span className="sr-only">{from}</span>
  </span>;
}
