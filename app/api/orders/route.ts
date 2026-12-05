import { apiRoute, json, readJsonObject, requireService, requireUser } from '../../../src/server/api';
import { accountOrders, createOrder } from '../../../src/server/parcelOrders';
import type { ApiParcelOrdersResponse } from '../../../src/generated/apiContract';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The account's orders without a tracking number yet (parcelOrders.ts). */
export const GET = apiRoute(async (context) => {
  const answer: ApiParcelOrdersResponse = { orders: await accountOrders(requireService(context), requireUser(context).id) };
  return json(answer);
}, { serviceRequired: true });

/** Keeps an order with a title and no tracking number yet. */
export const POST = apiRoute(async (context) => {
  const body = await readJsonObject(context.request);
  return json(await createOrder(requireService(context), requireUser(context).id, body), 201);
}, { serviceRequired: true });
