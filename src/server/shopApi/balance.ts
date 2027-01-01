import 'server-only';

import { instant } from './parcel';
import type { ShopPackRow } from './store';

export interface ShopBalance {
  /** Parcels that can still be sent. */
  left: number;
  packs: { left: number; of: number; expires_at: string }[];
}

/** What the packs still good have left, the one that ends first before the others: it is used first. */
export function balanceOf(packs: readonly ShopPackRow[], now: Date): ShopBalance {
  const good = packs.filter((pack) => pack.refunded_at === null && pack.remaining > 0 && Date.parse(pack.expires_at) > now.getTime())
    .sort((a, b) => Date.parse(a.expires_at) - Date.parse(b.expires_at));
  return {
    left: good.reduce((sum, pack) => sum + pack.remaining, 0),
    packs: good.map(({ remaining, credits, expires_at }) => ({ left: remaining, of: credits, expires_at: instant(expires_at)! })),
  };
}
