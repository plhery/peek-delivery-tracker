import 'server-only';

import type { SupabaseUser } from '../auth';
import { HttpError } from '../api';
import { shopSiteEnabled, siteShop } from './rules';
import { shopImportConfigured, shopImportOpenTo, type ShopImportSettings } from './settings';

/** The settings, when the account may import from shops; otherwise every route of it is not there (404). */
export function openShopImport(user: SupabaseUser): ShopImportSettings {
  const settings = shopImportConfigured();
  if (!settings || !shopImportOpenTo(settings, user)) throw new HttpError(404, 'Not found');
  return settings;
}

/**
 * The site a parcel an app adds from a shop came from (`POST /api/packages` with `addedBy: 'shop'`): a site the rules
 * list, enabled and not paused, for an account the import is open to.
 */
export function addedFromShop(user: SupabaseUser, site: unknown): string {
  const settings = openShopImport(user);
  if (typeof site !== 'string') throw new HttpError(400, 'Send the shop\'s site, such as amazon.fr');
  const shop = siteShop(site);
  if (!shop) throw new HttpError(400, 'Peek doesn\'t import from that site');
  if (!shopSiteEnabled(settings, shop.shop, site)) throw new HttpError(409, 'Import from that site is paused', undefined, { code: 'shop_paused' });
  return site;
}
