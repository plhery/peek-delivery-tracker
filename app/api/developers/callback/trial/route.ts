import { apiRoute, json } from '../../../../../src/server/api';
import { answeringRefusals, ownShop, tryCallback } from '../../../../../src/server/shopApi/account';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Calls the shop's server once about a parcel that isn't one, and says what it answered. */
export const POST = apiRoute(async (context) => answeringRefusals(async () => json(await tryCallback((await ownShop(context)).customer))), { serviceRequired: true });
