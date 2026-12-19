import { apiRoute, requireUser } from '../../../src/server/api';
import { readShopLinks } from '../../../src/server/shopLinkRoutes';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * The parcels a shop's tracking-page link names. The body holds a link with a key to the reader's order, which the
 * account keeps with the parcels it adds from it.
 */
export const POST = apiRoute(async (context) => {
  const user = requireUser(context);
  return readShopLinks(context, `account:${user.id}`, undefined, user.id);
}, { capability: true });
