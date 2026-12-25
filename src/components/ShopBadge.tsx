import { useLayoutEffect, useState, type Ref, type RefObject } from 'react';
import { useI18n } from '../i18n';
import type { FromShop } from '../types';

/**
 * The shop a parcel came from, as a small neutral pill after the carrier's mark: on the mark's line while that leaves it
 * its whole name, or a good part of a long one, else on a line of its own under the mark (Screens.css). It is the same on
 * every parcel that has a shop, whatever its name says. A screen reader reads "From Amazon"; a long name ends in an
 * ellipsis before the carrier's mark gives way.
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

/**
 * Whether the shop's pill went on a line of its own under the marks it follows: `marks` wraps it there when the room
 * beside them is too short (Screens.css). The parcel's page and a link's card then give it a row of their map's room;
 * beside the marks it takes none. Without a layout to read, as in tests, it counts as under.
 */
export function useShopUnder(marks: RefObject<HTMLElement | null>, shown: boolean): boolean {
  const [under, setUnder] = useState(true);
  useLayoutEffect(() => {
    const element = marks.current;
    if (!shown || !element) return;
    const read = () => {
      const first = element.firstElementChild as HTMLElement | null;
      const pill = element.lastElementChild as HTMLElement | null;
      if (!first || !pill || first === pill) return;
      setUnder(pill.offsetTop >= first.offsetTop + first.offsetHeight);
    };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => observer.disconnect();
  }, [marks, shown]);
  return under;
}
