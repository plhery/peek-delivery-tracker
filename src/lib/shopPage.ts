import type { ApiOrderStage, ApiStage } from '../generated/apiContract';
import type { FromShop } from '../types';
import { trackAction, type ShopReason } from './analytics';
import { shopReason } from './shopShown';

/** What the shop's order page is counted under: the shop Peek knows, or `other`. */
export function shopPageReason(shop: FromShop | null | undefined): ShopReason {
  return shop ? shopReason(shop) : 'other';
}

/**
 * Opens the shop's order page that `read` asks Peek for, in a new tab: the tab opens at once, while the press allows
 * it, and goes to the page once read. Counted as `shop-page-open`, by where it was pressed and by shop. Throws when
 * the page could not be read, and the tab closes again.
 */
export async function openShopPage(read: () => Promise<string>, spot: 'parcel' | 'order', shop: FromShop | null | undefined): Promise<void> {
  const tab = window.open('', '_blank');
  const reason = shopPageReason(shop);
  try {
    const url = new URL(await read());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Not a web page');
    if (tab) {
      tab.opener = null;
      tab.location.href = url.href;
    } else {
      window.open(url.href, '_blank', 'noopener');
    }
    trackAction('shop-page-open', 'success', spot, reason);
  } catch (error) {
    tab?.close();
    trackAction('shop-page-open', 'error', spot, reason);
    throw error;
  }
}

/**
 * The stage the shop's order page gives a parcel, said on its page apart from the carrier's: while the carrier has not
 * scanned it, and whenever the shop cancelled it. Null when there is nothing to say.
 */
export function shopStageShown(shopStage: ApiOrderStage | undefined, stage: ApiStage | null | undefined): ApiOrderStage | null {
  if (!shopStage) return null;
  return shopStage === 'cancelled' || !stage || stage === 'pending' || stage === 'registered' ? shopStage : null;
}
