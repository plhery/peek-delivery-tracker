import { apiRoute, json, readJsonObject, requireService, requireUser } from '../../../src/server/api';
import { withPeekToken } from '../../../src/server/assistants/tokenRoute';
import { accountOrders, createOrder, includesArchived, sessionSource } from '../../../src/server/parcelOrders';
import type { ApiParcelOrdersResponse } from '../../../src/generated/apiContract';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * The account's orders without a tracking number yet (parcelOrders.ts), for the app's session or a Peek token: those on
 * its list, and the archived ones too with `?include=archived`.
 */
export const GET = withPeekToken(apiRoute(async (context) => {
  const answer: ApiParcelOrdersResponse = {
    orders: await accountOrders(requireService(context), requireUser(context).id, { archived: includesArchived(context.request) }),
  };
  return json(answer);
}, { serviceRequired: true }), { scope: 'parcels:read', name: 'api_orders' }, async (context, service, caller) => {
  const answer: ApiParcelOrdersResponse = { orders: await accountOrders(service, caller.userId, { archived: includesArchived(context.request) }) };
  return json(answer);
});

/**
 * Keeps an order with a title and no tracking number yet, for the app's session or a Peek token that may add parcels: the
 * one the account keeps already under the shop's number for it, where one does.
 */
export const POST = withPeekToken(apiRoute(async (context) => {
  const body = await readJsonObject(context.request);
  return json((await createOrder(requireService(context), requireUser(context).id, body, sessionSource(context.request))).order, 201);
}, { serviceRequired: true }), { scope: 'parcels:write', name: 'api_keep_order' }, async (context, service, caller) => {
  const body = await readJsonObject(context.request);
  return json((await createOrder(service, caller.userId, body, 'api')).order, 201);
});
