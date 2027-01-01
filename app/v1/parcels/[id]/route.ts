import { PARCEL_ID } from '../../../../src/server/shopApi/keys';
import { ShopApiError } from '../../../../src/server/shopApi/errors';
import { shopParcel } from '../../../../src/server/shopApi/parcel';
import { findParcel } from '../../../../src/server/shopApi/parcels';
import { shopJson, shopRoute, type ShopCall } from '../../../../src/server/shopApi/route';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type Parameters = { id: string };

async function asked({ store, customerId, mode, params }: ShopCall<Parameters>) {
  if (!PARCEL_ID.test(params.id)) throw new ShopApiError(404, 'not_found', 'This is not the id of a parcel. To find one by your order number, use GET /v1/parcels?reference=…');
  return await findParcel(store, customerId, mode, params.id);
}

/** What Peek knows of a parcel. Its carrier is not asked for it: Peek looks on its own. */
export const GET = shopRoute<Parameters>(async (call) => shopJson(shopParcel(await asked(call))));

/** Stops following a parcel and deletes it. */
export const DELETE = shopRoute<Parameters>(async (call) => {
  const { id } = await asked(call);
  await call.store.deleteParcel(call.customerId, id);
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
});
