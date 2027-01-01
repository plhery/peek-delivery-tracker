import { apiRoute, HttpError, json, readJsonObject } from '../../../../src/server/api';
import { listCalls, ownShop } from '../../../../src/server/shopApi/account';
import { CALLBACK_ID, PARCEL_ID } from '../../../../src/server/shopApi/keys';
import { wakeShopApi } from '../../../../src/server/shopApi/worker';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The calls of the last seven days, newest first: all, or those without an answer (`?unanswered=1`). */
export const GET = apiRoute(async (context) => {
  const { store, customer } = await ownShop(context);
  return json({ calls: await listCalls(store, customer.id, { unanswered: context.request.nextUrl.searchParams.has('unanswered') }) });
}, { serviceRequired: true });

/** Calls again: about one change (`call`), a parcel's last (`parcel`), or all that got no answer (an empty object). */
export const POST = apiRoute(async (context) => {
  const { store, customer } = await ownShop(context);
  const { call, parcel } = await readJsonObject(context.request);
  if ((call !== undefined && !(typeof call === 'string' && CALLBACK_ID.test(call))) || (parcel !== undefined && !(typeof parcel === 'string' && PARCEL_ID.test(parcel)))) {
    throw new HttpError(400, 'Name a call or a parcel');
  }
  if (!customer.callback_url) throw new HttpError(409, 'Tell Peek where to call first');
  const again = await store.replayCallbacks(customer.id, call ? { id: call as string } : parcel ? { parcelId: parcel as string } : {});
  if (again) wakeShopApi('calls');
  return json({ again });
}, { serviceRequired: true });
