import 'server-only';

import { HttpError } from '../api';
import { shopSiteEnabled, siteShop } from './rules';
import { shopImportConfigured, type ShopImportSettings } from './settings';

/** Who imports: a signed-in account, or a guest following its parcels as links on the device (counted apart). */
export type ShopImportWho = 'account' | 'guest';

/** The settings, for an account or a guest; every route of it is not there (404) while the setting is malformed. */
export function openShopImport(): ShopImportSettings {
  const settings = shopImportConfigured();
  if (!settings) throw new HttpError(404, 'Not found');
  return settings;
}

/**
 * The site a parcel an app adds from a shop came from (`POST /api/packages` and a guest's `POST /api/public/parcels`
 * with `addedBy: 'shop'`): a site the rules list, enabled and not paused.
 */
export function addedFromShop(site: unknown): string {
  const settings = openShopImport();
  if (typeof site !== 'string') throw new HttpError(400, 'Send the shop\'s site, such as amazon.fr');
  const shop = siteShop(site);
  if (!shop) throw new HttpError(400, 'Peek doesn\'t import from that site');
  if (!shopSiteEnabled(settings, shop.shop, site)) throw new HttpError(409, 'Import from that site is paused', undefined, { code: 'shop_paused' });
  return site;
}
