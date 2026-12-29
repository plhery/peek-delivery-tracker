import { addAccountParcel } from '../../../../../src/server/accountAdd';
import { apiRoute, HttpError, json, parseUuid, readJsonObject, type RouteParameters } from '../../../../../src/server/api';
import { withPeekToken } from '../../../../../src/server/assistants/tokenRoute';
import { numberOrder } from '../../../../../src/server/assistants/tools';
import { findOrder } from '../../../../../src/server/parcelOrders';
import type { JsonObject } from '../../../../../src/server/types';
import { DELIVERIES_FULL_MESSAGE } from '../../../../../src/server/validation';

interface OrderParameters extends RouteParameters {
  orderId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** A body's text field, or undefined when it has none; anything but text is refused. */
function text(body: JsonObject, field: string): string | undefined {
  const value = body[field];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw new HttpError(400, `${field} must be text`);
  return value;
}

/**
 * Gives an order its tracking number: the order becomes a parcel, added as Add adds one, with its title and note, or
 * joins the parcel that follows the number already (200). A Peek token that may add parcels gives it as add_parcels adds
 * a number sent alone (numberOrder).
 */
export const POST = withPeekToken(apiRoute<OrderParameters>(async (context) => {
  const id = parseUuid((await context.route.params).orderId, 'order id');
  return addAccountParcel(context, id);
}, { serviceRequired: true }), { scope: 'parcels:write', name: 'api_order_number' }, async (context, service, caller) => {
  const id = parseUuid((await context.route.params).orderId, 'order id');
  const body = await readJsonObject(context.request);
  const number = text(body, 'trackingNumber')?.trim();
  if (!number) throw new HttpError(400, 'trackingNumber is required');
  if (number.length > 100) throw new HttpError(400, 'trackingNumber is at most 100 characters');
  const postcode = text(body, 'dpdPostcode')?.trim();
  if (!await findOrder(service, caller.userId, id)) throw new HttpError(404, 'Order not found');
  const addition = await numberOrder(service, caller, id, {
    number,
    carrier: text(body, 'carrier') === 'unknown' ? '' : text(body, 'carrier'),
    label: text(body, 'label'),
    ...postcode ? { postcode: { postcode, country: text(body, 'dpdPostcodeCountry') ?? '' } } : {},
  }, 'api');
  if ('refusal' in addition) throw new HttpError(400, addition.refusal);
  switch (addition.outcome) {
    case 'added': return json({ packageId: addition.packageId }, 201);
    case 'known': return addition.order ? json({ packageId: addition.packageId }) : json({
      error: 'This tracking number is already in your delivery box', ...addition.packageId ? { packageId: addition.packageId } : {},
    }, 409);
    case 'refused': throw new HttpError(400, addition.reason);
    case 'full': throw new HttpError(409, DELIVERIES_FULL_MESSAGE);
    case 'limited': throw new HttpError(429, 'Today\'s allowance of new parcels is used up', addition.retryAfter
      ? { 'Retry-After': String(addition.retryAfter) } : undefined);
    case 'unavailable': throw new HttpError(503, 'Parcel eligibility is temporarily unavailable');
    // Only an email skips a number whose parcel was deleted (AddingOptions.skipDeleted).
    case 'deleted': throw new HttpError(409, 'This tracking number\'s parcel was deleted');
  }
});
