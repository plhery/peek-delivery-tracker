import {
  apiRoute,
  HttpError,
  json,
  readJsonObject,
  requireService,
  type RouteParameters,
} from '../../../../../../src/server/api';
import { wakeSyncWorker } from '../../../../../../src/server/background';
import { normalizeDeliveryPostcode } from 'universal-parcel-scraper';
import { carrierRequirements } from '../../../../../../src/lib/carriers';
import type { CarrierId } from '../../../../../../src/types';
import { keepDevicePostcode } from '../../../../../../src/server/devicePostcode';
import { checkLinkPostcode, LINK_POSTCODE_TRIES, type PostcodeCheck } from '../../../../../../src/server/linkPostcodes';
import { recordProviderInput } from '../../../../../../src/server/metrics';
import { logOperationalEvent } from '../../../../../../src/server/observability';
import {
  isParcelLinkId,
  ownerKeyHash,
  PARCEL_UNAVAILABLE,
  parcelAlerts,
  publicParcelResponse,
} from '../../../../../../src/server/publicParcels';
import { SupabaseError } from '../../../../../../src/server/supabase';
import { packageCarrierValues } from '../../../../../../src/server/validation';
import type { ApiPublicParcelResponse } from '../../../../../../src/generated/apiContract';
import { clientInputs } from '../../../../../../src/server/suggestedInputs';

interface LinkParameters extends RouteParameters {
  linkId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type PostcodeOutcome = 'accepted' | 'given' | 'kept' | 'refused' | 'limited' | 'not_asked' | 'unknown';

/**
 * Logs how an added postcode ended, with the carrier once the link asked for
 * it, and the number and the postcode once the carrier was asked. The link, a
 * capability, stays out.
 */
function recordPostcode(outcome: PostcodeOutcome, carrier: string | undefined, requestId?: string,
  parcel?: { trackingNumber: string; postcode: string }): void {
  logOperationalEvent('parcel_link_postcode', {
    request_id: requestId, carrier, outcome,
    ...(parcel ? { tracking_number: parcel.trackingNumber, postcode: parcel.postcode } : {}),
  });
}

function secondsUntil(time: number): string {
  return String(Math.max(1, Math.ceil((time - Date.now()) / 1_000)));
}

/** Whether `carrier` takes a delivery postcode for `number`. */
function takesPostcode(carrier: string, number: string): boolean {
  try {
    return carrierRequirements(carrier as CarrierId, number).some(({ field }) => field === 'dpdPostcode');
  } catch {
    return false;
  }
}

/**
 * Adds the delivery postcode that another carrier holding a lookup's parcel
 * asks for, or its own carrier lacks, refused or could not check, for the
 * holder of its owner key. The carrier is asked first. A postcode it accepts
 * files the lookup under that carrier, as the parcel with that postcode, and
 * queues its check at once. One it refuses shows nothing and counts against
 * the link: a few a day. One it could not be asked about is kept with the
 * lookup, filed under that carrier for its checks to ask with, and the answer
 * says so (`postcodeKept`); it counts too, as nobody checked it.
 *
 * A tracking service's ask (`providerAsked`) is answered without asking a
 * carrier: the services are what asked, and each answer counts against the
 * link. Filed as the lookup's postcode where its carrier takes one, as the
 * services receive that one too, else given to the services for the number
 * they look up (`universal_input`), as an account's answer is.
 */
export const POST = apiRoute<LinkParameters>(async (context) => {
  const { linkId } = await context.route.params;
  const keyHash = ownerKeyHash(context.request.headers.get('x-parcel-key'));
  const body = await readJsonObject(context.request);
  if (typeof body.carrier !== 'string' || typeof body.postcode !== 'string'
    || (body.postcodeCountry !== undefined && typeof body.postcodeCountry !== 'string')) {
    throw new HttpError(400, 'Send the carrier and the delivery postcode');
  }
  const carrier = body.carrier.slice(0, 64);
  const service = requireService(context);
  const claim = isParcelLinkId(linkId) && keyHash
    ? await service.claimParcelLinkPostcode(linkId, keyHash, carrier, LINK_POSTCODE_TRIES)
    : null;
  if (claim === null) {
    recordPostcode('unknown', undefined, context.requestId);
    return json(PARCEL_UNAVAILABLE, 404);
  }
  if (claim === 'not_asked') {
    recordPostcode('not_asked', undefined, context.requestId);
    return json({ error: 'No postcode is asked for this parcel' }, 409);
  }
  if ('retryAt' in claim) {
    recordPostcode('limited', carrier, context.requestId);
    return json({ error: 'Too many postcodes were tried for this parcel' }, 429, { 'Retry-After': secondsUntil(Date.parse(claim.retryAt)) });
  }

  // A try that files nothing is given back unless the carrier refused it; a postcode it accepts clears them all.
  let settled = false;
  try {
    if (claim.providerAsked) return await answerProvider(claim.trackingNumber, claim.provider ?? 'unknown');
    const values = packageCarrierValues({ carrier, dpdPostcode: body.postcode, dpdPostcodeCountry: body.postcodeCountry ?? '' }, claim.trackingNumber);
    if (!values.dpdPostcode) throw new HttpError(400, 'Invalid delivery postcode');
    const check: PostcodeCheck = await checkLinkPostcode(values.carrier, claim.trackingNumber, values.dpdPostcode,
      values.dpdPostcodeCountry, context.request.signal);
    if (check.outcome === 'refused') {
      settled = true;
      recordPostcode('refused', carrier, context.requestId, { trackingNumber: claim.trackingNumber, postcode: values.dpdPostcode });
      // After several wrong postcodes the carrier takes none for a while, the right one included.
      return check.retryAfterMs
        ? json({ error: 'The carrier takes no postcode for now' }, 429, { 'Retry-After': secondsUntil(Date.now() + check.retryAfterMs) })
        : json({ error: 'The carrier does not have the parcel for this postcode' }, 422);
    }
    const kept = check.outcome === 'unavailable';
    const filed = kept
      ? await service.keepParcelLinkPostcode(linkId, keyHash!, values.carrier, values.dpdPostcode, values.dpdPostcodeCountry)
      : await service.fileParcelLinkPostcode(linkId, keyHash!, values.carrier, values.dpdPostcode, values.dpdPostcodeCountry);
    if (filed === null || filed === 'not_asked') {
      recordPostcode(filed === null ? 'unknown' : 'not_asked', carrier, context.requestId,
        { trackingNumber: claim.trackingNumber, postcode: values.dpdPostcode });
      return filed === null ? json(PARCEL_UNAVAILABLE, 404) : json({ error: 'No postcode is asked for this parcel' }, 409);
    }
    settled = true;
    recordPostcode(kept ? 'kept' : 'accepted', carrier, context.requestId, { trackingNumber: claim.trackingNumber, postcode: values.dpdPostcode });
    await keepDevicePostcode(service, linkId, keyHash, context.request);
    try {
      // The filing stored the postcode's country with it, and shares a parcel only with one from the same country.
      await service.enqueueSyncJob({ packageId: String(filed.package.id), reason: filed.created ? 'added' : 'changed' });
      wakeSyncWorker();
    } catch (error) {
      // The parcel is filed; the next read of the link queues its check.
      if (!(error instanceof SupabaseError)) throw error;
    }
    return json({
      ...publicParcelResponse(filed, parcelAlerts(service), { inputs: clientInputs(context.request) }),
      ...(kept ? { postcodeKept: true } : {}),
    } satisfies ApiPublicParcelResponse);
  } finally {
    if (!settled) await service.releaseParcelLinkPostcode(claim.attempt).catch(() => undefined);
  }

  /** Files or gives the postcode a tracking service asks for; the try stays counted. */
  async function answerProvider(trackingNumber: string, provider: string): Promise<Response> {
    const own = takesPostcode(carrier, trackingNumber);
    const values = own
      ? packageCarrierValues({ carrier, dpdPostcode: body.postcode, dpdPostcodeCountry: body.postcodeCountry ?? '' }, trackingNumber)
      : null;
    let postcode = values?.dpdPostcode ?? '';
    if (!own) {
      try { postcode = normalizeDeliveryPostcode(String(body.postcode)); } catch { postcode = ''; }
    }
    if (!postcode) throw new HttpError(400, 'Invalid delivery postcode');
    settled = true;
    const filed = values
      ? await service.fileParcelLinkPostcode(linkId, keyHash!, values.carrier, postcode, values.dpdPostcodeCountry, true)
      : await service.giveParcelLinkProviderPostcode(linkId, keyHash!, postcode);
    if (filed === null || filed === 'not_asked') {
      recordPostcode(filed === null ? 'unknown' : 'not_asked', carrier, context.requestId, { trackingNumber, postcode });
      return filed === null ? json(PARCEL_UNAVAILABLE, 404) : json({ error: 'No postcode is asked for this parcel' }, 409);
    }
    recordPostcode('given', carrier, context.requestId, { trackingNumber, postcode });
    // As for an account's answer; one filed as the lookup's postcode is counted by its check, as an answer in the carrier's field.
    if (!values) recordProviderInput(provider, 'supplied');
    await keepDevicePostcode(service, linkId, keyHash, context.request);
    try {
      await service.enqueueSyncJob({ packageId: String(filed.package.id), reason: filed.created ? 'added' : 'changed' });
      wakeSyncWorker();
    } catch (error) {
      if (!(error instanceof SupabaseError)) throw error;
    }
    return json(publicParcelResponse(filed, parcelAlerts(service), { inputs: clientInputs(context.request) }) satisfies ApiPublicParcelResponse);
  }
}, {
  authenticated: false,
  serviceRequired: true,
  capability: true,
  publicRateLimit: { limit: 10, window: 60, bucket: 'public-parcel-postcode' },
});
