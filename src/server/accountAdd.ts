import 'server-only';
import { unrecognizedTrackingNumber } from '../lib/carriers';
import { shopName } from '../lib/shops';
import { noteAddedBy } from './addedBy';
import { verifyAmazonShippingAddition } from './amazonShippingEligibility';
import { carrierNamedBy } from './carrierNamedBy';
import { claimAccountTracking } from './accountTrackingBudget';
import { HttpError, json, readJsonBody, requireService, requireUser, requireUserClient, type ApiContext } from './api';
import { replaceHalfTyped } from './halfTypedParcels';
import { lookupCountry, rememberLookupCountry } from './lookupCountry';
import { recordParcelOrder, recordShopImportAdded } from './metrics';
import { appPlatform, checkAccountRequest } from './nativeVerification';
import { sessionSource } from './parcelOrders';
import { queueFirstCheck } from './parcelsFromText';
import { reviewDemoCarrier } from './reviewDemo';
import { settleTypedSupportCases } from './reviewQueues';
import { addedFromShop } from './shopImport/access';
import { addedShopParcel, shopFollow } from './shopImport/served';
import { siteShop } from './shopImport/rules';
import { clientInputs } from './suggestedInputs';
import { SupabaseError } from './supabase';
import { keptByOwner } from './toVerify';
import { servedOwnParcel } from './usualPlace';
import { DELIVERIES_FULL_MESSAGE, newPackageValues } from './validation';

/**
 * Adds the parcel a request's body names to the signed-in account, as Add does: the browser check, the daily
 * allowance (but for a number it follows already), the account's checks, its duplicate rule and its limit, then the
 * first check. With `orderId`, the parcel takes the place of that order without a number (parcel_orders), with its
 * title unless the body names one, and its note; a number the account already follows gives the order to that parcel
 * (joinAccountOrder), which is the answer, and any other refused number keeps the order.
 */
export async function addAccountParcel(context: ApiContext, orderId?: string): Promise<Response> {
  const { raw, value: body } = await readJsonBody(context.request);
  const country = lookupCountry(context.request, body.lookupCountryHint);
  // A parcel an app imported from a shop: its site (shopImport).
  const shopSite = body.addedBy === 'shop' ? addedFromShop(body.shopSite) : null;
  if (shopSite === null && body.shopSite !== undefined) throw new HttpError(400, 'shopSite goes with addedBy shop');
  const values = newPackageValues(body, country, true, { amazonAccount: shopSite !== null });
  await checkAccountRequest(context.request, requireService(context), raw, 'account_lookup');
  const userId = requireUser(context).id;
  // A review demo number is filed under its scenario's carrier, costs no allowance and is never checked (reviewDemo.ts).
  const demo = reviewDemoCarrier(userId, values.trackingNumber);
  const client = requireUserClient(context);
  const service = requireService(context);
  // A number the account already follows costs no allowance: a shop's import sends one again for each of its orders.
  if (!demo && !await client.followsNumber(values.trackingNumber)) {
    await claimAccountTracking(service, userId, 'lookup');
    await verifyAmazonShippingAddition(values.carrier, values.trackingNumber);
  }
  const input = [
    values.trackingNumber,
    values.label,
    demo ?? values.carrier,
    demo ? null : values.trackingUrl,
    demo ? null : values.dpdPostcode,
    demo ? null : values.phoneDigits,
  ] as const;
  let packageId;
  try {
    packageId = orderId
      ? await service.addAccountOrderNumber(userId, orderId, ...input)
      : await service.createAccountPackage(userId, ...input);
  } catch (error) {
    if (error instanceof SupabaseError && error.code === 'P0001') {
      throw new HttpError(409, DELIVERIES_FULL_MESSAGE, undefined, {
        cause: error,
      });
    }
    if (orderId && error instanceof SupabaseError && error.code === 'P0002') {
      throw new HttpError(404, 'Order not found', undefined, { cause: error });
    }
    if (error instanceof SupabaseError && error.status === 409) {
      const existing = await client.getPackageByTrackingNumber(values.trackingNumber);
      // One an email added in doubt: its owner gives the same number, so it is a parcel of theirs.
      if (existing) await keptByOwner(service, userId, existing);
      if (orderId && typeof existing?.id === 'string' && await service.joinAccountOrder(userId, orderId, existing.id, values.label)) {
        recordParcelOrder('joined', sessionSource(context.request));
        const parcel = await client.getPackage(existing.id);
        if (!parcel) throw new SupabaseError('The parcel could not be reloaded');
        return json({ package: await servedOwnParcel(client, parcel, clientInputs(context.request)), jobIds: [] });
      }
      return json({
        error: 'This tracking number is already in your delivery box',
        ...(typeof existing?.id === 'string' ? { packageId: existing.id } : {}),
      }, 409);
    }
    throw error;
  }
  if (orderId) recordParcelOrder('numbered', sessionSource(context.request));
  // A shop's parcel is filed under its site before anything else, as its readings must name it.
  if (shopSite) {
    const shop = siteShop(shopSite)?.shop;
    await service.markShopParcel(userId, packageId, shopSite, shopName(shop));
    recordShopImportAdded(shop ?? 'unknown', shopSite,
      shopFollow({ carrier: values.carrier, tracking_number: values.trackingNumber, shop_site: shopSite }), appPlatform(context.request) ?? 'web', 'account');
  }
  // An app says when its camera read the number, or that it imported it from a shop; anything else was typed or
  // pasted. Add says who named the carrier. A number no carrier's rule recognises is counted by how it was filed.
  await noteAddedBy(service, userId, packageId, { by: shopSite ? 'shop' : body.addedBy === 'scan' ? 'scan' : 'hand' },
    demo ? null : carrierNamedBy(body.carrierFrom, values.carrier),
    !demo && unrecognizedTrackingNumber(String(body.trackingNumber)) ? values.carrier === 'unknown' ? 'automatic' : 'picked' : null);
  const parcel = await client.getPackage(packageId);
  if (!parcel) throw new SupabaseError('The new package could not be reloaded');

  if (demo) return json({ package: await servedOwnParcel(client, parcel, clientInputs(context.request)), jobIds: [] }, 201);
  // Before the answer, so the list the app reads next no longer holds the number half typed.
  await replaceHalfTyped(service, userId, requireUser(context).sessionId, {
    id: String(parcel.id), trackingNumber: values.trackingNumber,
  });
  await rememberLookupCountry(service, parcel, country, values.dpdPostcodeCountry);
  await settleTypedSupportCases(service, values.trackingNumber);
  const jobId = await queueFirstCheck(service, userId, String(parcel.id));
  const jobIds = jobId ? [jobId] : [];
  const added = shopSite ? addedShopParcel(parcel) : parcel;
  return json({ package: await servedOwnParcel(client, added, clientInputs(context.request)), jobIds }, 201);
}
