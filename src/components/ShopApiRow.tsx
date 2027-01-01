import { useEffect, useState } from 'react';
import { SHOP_ACCOUNT_PATH } from '../developers/paths';
import type { ShopAccount } from '../developers/types';
import { trackAction } from '../lib/analytics';
import { authenticatedFetch, type ApiAuth } from '../lib/apiClient';
import { useSite } from '../SiteContext';
import { Icon } from './Icon';

/** How many parcels the account's shop has left on the tracking API: null for an account without a shop. */
async function readLeft(auth: ApiAuth): Promise<number | null> {
  const response = await authenticatedFetch('/api/developers', auth, { cache: 'no-store' });
  return response.ok ? (await response.json() as ShopAccount).shop?.left ?? null : null;
}

/** What Settings read last, so that they open with the row the next time. */
let lastRead: { userId: string; left: number | null } | null = null;

/**
 * Settings' way to the tracking API's own pages, for an account that has a shop there, in English as they are. It is
 * asked as Settings open, where the site runs the API, and the row comes once the answer does. Counted each time
 * Settings show it (`shop-api-shown`) and as it is followed (`shop-api-open`).
 */
export function ShopApiRow({ apiAuth }: { apiAuth: ApiAuth }) {
  const { shopApi } = useSite();
  const [left, setLeft] = useState(lastRead?.userId === apiAuth.userId ? lastRead.left : null);
  useEffect(() => {
    if (!shopApi) return;
    let current = true;
    void readLeft(apiAuth).then((value) => {
      if (!current) return;
      lastRead = { userId: apiAuth.userId, left: value };
      setLeft(value);
      if (value !== null) trackAction('shop-api-shown');
    }, () => {});
    return () => { current = false; };
  }, [apiAuth, shopApi]);
  if (!shopApi || left === null) return null;
  return <section className="settings-group" aria-labelledby="settings-shop" lang="en">
    <h3 id="settings-shop" className="settings-group__title">For your shop</h3>
    <div className="settings-box"><a className="settings-row settings-shop" href={SHOP_ACCOUNT_PATH} onClick={() => trackAction('shop-api-open')}>
      <i><Icon name="storefront" /></i><strong>Tracker API</strong><span className="settings-value">{left.toLocaleString('en-GB')} left</span><span className="settings-chevron" aria-hidden="true">›</span>
    </a></div>
  </section>;
}
