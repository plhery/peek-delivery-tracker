import type { ApiShopWait } from '../../generated/apiContract';
import { useI18n, type Translate } from '../../i18n';
import { shopPlatformBrand } from '../../lib/carrierBrand';
import { PlatformMark } from '../CarrierMark';
import { DEMO_SHOP_WAIT_ID } from './useShopWaits';

/** What a wait is called: its name, else its shop, else the shop's platform. The demo's is named in the reader's language. */
export function shopWaitName(wait: ApiShopWait, t: Translate): string {
  return (wait.id === DEMO_SHOP_WAIT_ID ? t('shopWait.demoLabel') : wait.label) || wait.shop_name || wait.platform_name;
}

/** Where a wait stands: Peek still asks the shop, or 14 days passed without a parcel. */
export function shopWaitStatus(wait: ApiShopWait, t: Translate): string {
  const shop = wait.shop_name;
  if (wait.expired_at !== null) return shop ? t('shopWait.expired', { shop }) : t('shopWait.expired.unnamed');
  return shop ? t('shopWait.status', { shop }) : t('shopWait.status.unnamed');
}

/**
 * The parcels the reader waits for a shop to ship: a card each, under the parcels on their way, drawn as a parcel's
 * card is, in the colours and with the truck of the shop's platform where a carrier's stand. Pressing a card opens the
 * wait's page (ShopWaitPage.tsx), which says until when Peek asks and offers to stop.
 */
export function ShopWaitCards({ waits, onOpen }: {
  waits: readonly ApiShopWait[];
  onOpen: (wait: ApiShopWait, card: HTMLElement) => void;
}) {
  const { t } = useI18n();
  if (!waits.length) return null;
  return <div className="parcel-grid shop-waits">
    {waits.map((wait) => {
      const name = shopWaitName(wait, t);
      const status = shopWaitStatus(wait, t);
      return <div key={wait.id} className="parcel-card-swipe shop-wait" data-shop-wait={wait.id} style={shopPlatformBrand(wait.platform).style}>
        <div className="parcel-card-swipe__clip">
          <button type="button" className="parcel-card" aria-label={t('parcel.aria', { name, status })}
            onClick={(event) => onOpen(wait, event.currentTarget)}>
            <span className="parcel-card__top"><PlatformMark platform={wait.platform} name={wait.platform_name} /></span>
            <strong className="parcel-card__label">{name}</strong>
            <span className="parcel-card__state">{status}</span>
          </button>
        </div>
      </div>;
    })}
  </div>;
}

/** The card a wait's page goes back into. */
export function findShopWaitCard(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-shop-wait="${CSS.escape(id)}"] .parcel-card`);
}
