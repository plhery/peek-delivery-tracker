import { ShopApiError } from '../../../src/server/shopApi/errors';
import { shopRoute } from '../../../src/server/shopApi/route';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const nothingHere = shopRoute(async () => {
  throw new ShopApiError(404, 'no_such_address', 'The API has nothing at this address. It has /parcels, /carriers and /balance.');
});

export { nothingHere as GET, nothingHere as POST, nothingHere as PUT, nothingHere as PATCH, nothingHere as DELETE };
