import 'server-only';

import type { SupabaseUser } from '../auth';
import { HttpError } from '../api';
import { shopSiteEnabled, siteShop } from './rules';
import { shopImportConfigured, shopImportOpenTo, type ShopImportSettings } from './settings';

/** Who imports: a signed-in account, or a guest following its parcels as links on the device (counted apart). */
export type ShopImportWho = 'account' | 'guest';

/** The settings, when the account may import from shops; otherwise every route of it is not there (404). */
export function openShopImport(user: SupabaseUser): ShopImportSettings {
  const settings = shopImportConfigured();
  if (!settings || !shopImportOpenTo(settings, user)) throw new HttpError(404, 'Not found');
  return settings;
}

/** The settings, when guests may import from shops (`SHOP_IMPORT_GUESTS`); otherwise every public route of it is not there (404). */
export function openGuestShopImport(): ShopImportSettings {
  const settings = shopImportConfigured();
  if (!settings?.guests) throw new HttpError(404, 'Not found');
  return settings;
}

/** A site the rules list, enabled and not paused: the site a parcel added from a shop is filed under. */
function shopSite(settings: ShopImportSettings, site: unknown): string {
  if (typeof site !== 'string') throw new HttpError(400, 'Send the shop\'s site, such as amazon.fr');
  const shop = siteShop(site);
  if (!shop) throw new HttpError(400, 'Peek doesn\'t import from that site');
  if (!shopSiteEnabled(settings, shop.shop, site)) throw new HttpError(409, 'Import from that site is paused', undefined, { code: 'shop_paused' });
  return site;
}

/**
 * The site a parcel an app adds from a shop came from (`POST /api/packages` with `addedBy: 'shop'`): a site the rules
 * list, enabled and not paused, for an account the import is open to.
 */
export function addedFromShop(user: SupabaseUser, site: unknown): string {
  return shopSite(openShopImport(user), site);
}

/** The same for a guest's lookup (`POST /api/public/parcels` with `addedBy: 'shop'`), while the import is open to guests. */
export function guestAddedFromShop(site: unknown): string {
  return shopSite(openGuestShopImport(), site);
}
