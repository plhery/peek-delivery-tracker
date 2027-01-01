import { afterEach, describe, expect, it } from 'vitest';
import { PENDING_SHOP_PAGE_STORAGE_KEY, rememberPendingShopPage, takePendingShopPage } from './pendingShopPage';

afterEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('a shop\'s page kept across a provider\'s sign-in', () => {
  it('is noted on the account\'s own pages alone, and taken back once', () => {
    for (const elsewhere of ['/?parcel=1', '/developers', '/developers/accounts']) {
      window.history.replaceState(null, '', elsewhere);
      rememberPendingShopPage(1_000);
      expect(window.sessionStorage.getItem(PENDING_SHOP_PAGE_STORAGE_KEY)).toBeNull();
    }
    window.history.replaceState(null, '', '/developers/account/parcels/pcl_0000000000000001');
    rememberPendingShopPage(1_000);
    expect(takePendingShopPage(2_000)).toBe('/developers/account/parcels/pcl_0000000000000001');
    expect(takePendingShopPage(2_000)).toBeNull();
  });

  it('is dropped once a quarter of an hour old, or when it is another address', () => {
    window.history.replaceState(null, '', '/developers/account');
    rememberPendingShopPage(0);
    expect(takePendingShopPage(15 * 60_000)).toBeNull();
    for (const path of ['//elsewhere.example', '/developers/account/../../x', '/developers/account?next=//elsewhere.example']) {
      window.sessionStorage.setItem(PENDING_SHOP_PAGE_STORAGE_KEY, JSON.stringify({ path, at: 0 }));
      expect(takePendingShopPage(1)).toBeNull();
    }
  });
});
