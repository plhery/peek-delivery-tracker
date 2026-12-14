import { apiRoute, json, readJsonObject } from '../../../../../src/server/api';
import { openGuestShopImport } from '../../../../../src/server/shopImport/access';
import { countedShopRead } from '../../../../../src/server/shopImport/routes';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * How a guest's read of a shop's site ended on the phone (`{ site, outcome }`), counted and nothing more: a guest has
 * no account whose parcels a pause would mark, so the phone keeps that itself, and a page's census is kept only from an
 * account's read. Answers as the account's route, with no parcel changed.
 */
export const POST = apiRoute(async (context) => {
  openGuestShopImport();
  countedShopRead(context.request, await readJsonObject(context.request, 65_536), 'guest');
  return json({ parcels: 0 });
}, {
  authenticated: false,
  publicRateLimit: { limit: 30, window: 60, bucket: 'public-shop-import-reads' },
});
