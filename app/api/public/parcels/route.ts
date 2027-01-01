import { verifyAmazonShippingAddition } from '../../../../src/server/amazonShippingEligibility';
import { verifyLookupRequest } from '../../../../src/server/lookupVerification';
import { apiRoute, clientIp, HttpError, json, readJsonBody, requireService, type ApiContext } from '../../../../src/server/api';
import { wakeSyncWorker } from '../../../../src/server/background';
import { carrierNamedBy, noteLookupCarrierNamedBy } from '../../../../src/server/carrierNamedBy';
import { lookupCountry, rememberLookupCountry } from '../../../../src/server/lookupCountry';
import { recordPublicLookup, recordShopImportAdded, type PublicLookupOutcome } from '../../../../src/server/metrics';
import { noteLookupApp } from '../../../../src/server/lookupApp';
import { appPlatform } from '../../../../src/server/nativeVerification';
import { addedFromShop } from '../../../../src/server/shopImport/access';
import { siteShop } from '../../../../src/server/shopImport/rules';
import { addedShopParcel, shopFollow } from '../../../../src/server/shopImport/served';
import { shopName } from '../../../../src/lib/shops';
import { settleTypedSupportCases } from '../../../../src/server/reviewQueues';
import { logOperationalEvent } from '../../../../src/server/observability';
import {
  claimLookup,
  lookupsUsedUp,
  newOwnerKey,
  ownerKeyHash,
  parcelAlerts,
  publicParcelResponse,
} from '../../../../src/server/publicParcels';
import { SupabaseError } from '../../../../src/server/supabase';
import { newPackageValues } from '../../../../src/server/validation';
import type { ApiPublicLookupResponse } from '../../../../src/generated/apiContract';
import { keepDevicePostcode } from '../../../../src/server/devicePostcode';
import { clientInputs } from '../../../../src/server/suggestedInputs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** How far a failed lookup got: its input, the browser proof, the daily allowance, Amazon or the database. */
type LookupStage = 'input' | 'verification' | 'allowance' | 'amazon' | 'saving';

/** Counts a lookup and logs how it ended, with its number and carrier once they were read. */
function recordLookup(outcome: PublicLookupOutcome, requestId?: string, parcel?: Parcel): void {
  recordPublicLookup(outcome);
  logOperationalEvent('public_lookup', { request_id: requestId, outcome, ...parcel });
}

/** The number and carrier of a lookup, as its log line names them. */
interface Parcel {
  tracking_number?: string;
  carrier?: string;
}

async function lookUp(context: ApiContext, progress: { stage: LookupStage; parcel?: Parcel }): Promise<Response> {
  const service = requireService(context);
  // The name stays on the device: only the number, the carrier and its inputs are read.
  const { raw, value: body } = await readJsonBody(context.request);
  const country = lookupCountry(context.request, body.lookupCountryHint);
  // A parcel an app imported from a shop: its site (shopImport).
  const shopSite = body.addedBy === 'shop' ? addedFromShop(body.shopSite) : null;
  if (shopSite === null && body.shopSite !== undefined) throw new HttpError(400, 'shopSite goes with addedBy shop');
  const values = newPackageValues({ ...body, label: '' }, country, true, { amazonAccount: shopSite !== null });
  progress.parcel = { tracking_number: values.trackingNumber, carrier: values.carrier };
  progress.stage = 'verification';
  const verified = await verifyLookupRequest(context.request, service, raw, values.trackingNumber);

  progress.stage = 'allowance';
  const now = new Date();
  const allowance = await claimLookup(service, clientIp(context.request), now, verified);
  if (!allowance.allowed) {
    recordLookup(allowance.scope === 'global' ? 'limited_global'
      : allowance.scope === 'network' ? 'limited_network' : 'limited_daily', context.requestId, progress.parcel);
    return lookupsUsedUp(now);
  }
  // Amazon is asked only for a lookup that was counted.
  progress.stage = 'amazon';
  await verifyAmazonShippingAddition(values.carrier, values.trackingNumber);

  progress.stage = 'saving';
  const key = newOwnerKey();
  const shop = shopSite ? siteShop(shopSite)?.shop : undefined;
  // A shop's parcel is a parcel of its own, filed under its site: its readings are its owner's alone.
  const created = await service.createOneOffParcel(values, ownerKeyHash(key)!,
    shopSite ? { site: shopSite, name: shopName(shop) } : null);
  if (shopSite) {
    recordShopImportAdded(shop ?? 'unknown', shopSite,
      shopFollow({ carrier: values.carrier, tracking_number: values.trackingNumber, shop_site: shopSite }), appPlatform(context.request) ?? 'web', 'guest');
  }
  if (created.created) {
    await rememberLookupCountry(service, created.package, country, values.dpdPostcodeCountry, body.language);
    // Add says who named the carrier, only to be counted.
    const namedBy = carrierNamedBy(body.carrierFrom, values.carrier);
    if (namedBy) await noteLookupCarrierNamedBy(service, String(created.package.id), namedBy);
  }
  await Promise.all([
    // Before its first check, which gives the parcel the postcode the device keeps, while no other lookup shares it.
    keepDevicePostcode(service, String(created.link.id), ownerKeyHash(key), context.request),
    noteLookupApp(service, String(created.link.id), context.request),
  ]);
  await settleTypedSupportCases(service, values.trackingNumber);
  recordLookup(created.created ? 'created' : 'reused', context.requestId, progress.parcel);
  try {
    await service.enqueueSyncJob({ packageId: String(created.package.id), reason: 'added' });
    wakeSyncWorker();
  } catch (error) {
    // The first read of the link queues the check again.
    if (!(error instanceof SupabaseError)) throw error;
  }
  const added = shopSite ? { ...created, package: addedShopParcel(created.package) } : created;
  return json({ ...publicParcelResponse(added, parcelAlerts(service), { inputs: clientInputs(context.request) }), key } satisfies ApiPublicLookupResponse, 201);
}

/**
 * Follows one parcel without an account. The answer carries the link and,
 * this once, the owner key: the server keeps only its hash. With `addedBy:
 * 'shop'` and `shopSite`, the parcel is one an app imported from that site:
 * a parcel of its own, never shared with another lookup, which may be one
 * only the phone can follow.
 */
export const POST = apiRoute(async (context) => {
  const progress: { stage: LookupStage; parcel?: Parcel } = { stage: 'input' };
  try {
    return await lookUp(context, progress);
  } catch (error) {
    // A refusal names its status; any other failure is named by its class.
    logOperationalEvent('public_lookup', {
      request_id: context.requestId, outcome: 'failed', reason: progress.stage, ...progress.parcel,
      status: error instanceof HttpError ? error.status : undefined,
      error_class: error instanceof Error ? error.name : typeof error,
    });
    throw error;
  }
}, {
  authenticated: false,
  capability: true,
  serviceRequired: true,
  publicRateLimit: {
    limit: 6, window: 60, bucket: 'public-lookup', onLimited: () => recordLookup('limited_burst'),
  },
});
