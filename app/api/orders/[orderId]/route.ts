import { apiRoute, HttpError, json, parseUuid, readJsonObject, requireService, requireUser, type RouteParameters } from '../../../../src/server/api';
import { removeOrder, updateOrder } from '../../../../src/server/parcelOrders';

interface OrderParameters extends RouteParameters {
  orderId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Renames an order or changes its note. */
export const PATCH = apiRoute<OrderParameters>(async (context) => {
  const id = parseUuid((await context.route.params).orderId, 'order id');
  const body = await readJsonObject(context.request);
  const order = await updateOrder(requireService(context), requireUser(context).id, id, body);
  if (!order) throw new HttpError(404, 'Order not found');
  return json(order);
}, { serviceRequired: true });

/** Deletes an order for good. */
export const DELETE = apiRoute<OrderParameters>(async (context) => {
  const id = parseUuid((await context.route.params).orderId, 'order id');
  if (!await removeOrder(requireService(context), requireUser(context).id, id)) throw new HttpError(404, 'Order not found');
  return json({ ok: true });
}, { serviceRequired: true });
