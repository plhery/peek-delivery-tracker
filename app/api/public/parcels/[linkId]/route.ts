import {
  apiRoute,
  json,
  noContent,
  publicRetryAfter,
  readJsonObject,
  requireService,
  type RouteParameters,
} from '../../../../../src/server/api';
import { wakeSyncWorker } from '../../../../../src/server/background';
import { recordParcelShare, recordParcelsForgotten, recordPublicParcelRead } from '../../../../../src/server/metrics';
import {
  isParcelLinkId,
  ownerKeyHash,
  PARCEL_NOT_SHARED,
  PARCEL_UNAVAILABLE,
  parcelAlerts,
  publicParcelResponse,
} from '../../../../../src/server/publicParcels';
import { loadAppNotices, peekApp, servedAppNotice } from '../../../../../src/server/appNotices';
import { loadCarrierOutages } from '../../../../../src/server/carrierOutages';
import { SupabaseError } from '../../../../../src/server/supabase';
import { isOpenedParcelSyncDue, isTrackingSyncDue } from '../../../../../src/server/trackingSync';
import { UNDER_WAY_MS } from '../../../../../src/server/openingChecks';
import type { JsonObject } from '../../../../../src/server/types';
import { shareSwitches } from '../../../../../src/server/validation';
import type { ApiPublicParcelResponse } from '../../../../../src/generated/apiContract';
import { keepDevicePostcode } from '../../../../../src/server/devicePostcode';
import { clientInputs } from '../../../../../src/server/suggestedInputs';

interface LinkParameters extends RouteParameters {
  linkId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** One answer for every link that cannot be shown, whatever the reason. */
const unavailable = () => json(PARCEL_UNAVAILABLE, 404);

/** The least time between two checks a lookup's owner asks for by refreshing. */
const OWNER_REFRESH_MS = 2 * 60_000;
/** Checks a client may ask for by refreshing, across every lookup it holds. */
const OWNER_REFRESHES = { limit: 10, window: 60, bucket: 'public-parcel-refresh' };

/** Whether the owner's refresh may check the parcel now: the carrier's own pacing allows it, and the last check is not that recent. */
function refreshable(parcel: JsonObject, now: Date): boolean {
  const checked = Date.parse(String(parcel.last_synced_at ?? ''));
  return parcel.archived_at == null && isTrackingSyncDue(parcel, now)
    && !(now.getTime() - checked < OWNER_REFRESH_MS);
}

/**
 * Reads a parcel through its link. With the lookup's owner key the caller is
 * the owner; anyone else is a viewer, who is told when the sharing was
 * stopped. A read records that the link was opened, creates nothing, and
 * queues a check of a one-off parcel that is due one, which the answer says
 * (`checkQueued`) so the page reads its result as soon as it lands. A page out
 * of sight says so (`hidden=true`): its read does neither, so a tab left in the
 * background does not keep the parcel's checks at the pace of one on screen.
 * The owner's refresh (`refresh=true`) queues a check before it is due, at most
 * every 2 minutes and as often as the carrier allows.
 * While the check an opening queued is queued or running, for up to 10 minutes,
 * the parcel carries `checking_since`, on reads out of sight too, and the page
 * shows it being checked. Not before the parcel's first check, which the page
 * shows its own way.
 */
export const GET = apiRoute<LinkParameters>(async (context) => {
  const { linkId } = await context.route.params;
  const service = requireService(context);
  const query = new URL(context.request.url).searchParams;
  const hidden = query.get('hidden') === 'true';
  const app = peekApp(context.request);
  const keyHash = ownerKeyHash(context.request.headers.get('x-parcel-key'));
  const [found] = await Promise.all([isParcelLinkId(linkId)
    ? service.publicParcel(linkId, keyHash, !hidden)
    : null, loadCarrierOutages(service), loadAppNotices(service, app)]);
  if (!found) {
    recordPublicParcelRead('not_found');
    return unavailable();
  }
  if (found === 'stopped') {
    recordPublicParcelRead('stopped');
    return json({ error: PARCEL_NOT_SHARED }, 410);
  }
  // The owner's device says which delivery postcode it keeps, before any check it queues reads it.
  if (found.link.owner === true) await keepDevicePostcode(service, linkId, keyHash, context.request);
  let checkQueued = false;
  let checkingSince: string | null = null;
  const now = new Date();
  const due = !hidden && found.package.one_off === true && isOpenedParcelSyncDue(found.package, now);
  const rechecked = found.package.one_off === true && found.package.last_synced_at != null;
  // Only the owner forces a check, and a client only so often across its lookups.
  const forced = !due && !hidden && query.get('refresh') === 'true' && found.link.owner === true
    && found.package.one_off === true && refreshable(found.package, now) && !publicRetryAfter(context.request, OWNER_REFRESHES);
  if (due || forced) {
    try {
      // Queued, or one already queued or under way for the parcel.
      const { row } = await service.enqueueSyncJob({ packageId: String(found.package.id), reason: forced ? 'refresh' : 'opened' });
      checkQueued = true;
      if (due && rechecked && row.reason === 'opened' && typeof row.requested_at === 'string'
        && (row.state === 'queued' || row.state === 'running')) checkingSince = row.requested_at;
      wakeSyncWorker();
    } catch (error) {
      // The parcel is still readable; the next read asks again.
      if (!(error instanceof SupabaseError)) throw error;
    }
  } else if (rechecked) {
    try {
      checkingSince = await service.openingCheckUnderWay(String(found.package.id), new Date(now.getTime() - UNDER_WAY_MS));
    } catch (error) {
      // The parcel reads as if no check were under way.
      if (!(error instanceof SupabaseError)) throw error;
    }
  }
  recordPublicParcelRead('ok');
  const notice = servedAppNotice(app, context.request);
  return json({
    ...publicParcelResponse(checkingSince ? { ...found, package: { ...found.package, checking_since: checkingSince } } : found,
      parcelAlerts(service), { inputs: clientInputs(context.request) }),
    ...(checkQueued ? { checkQueued } : {}),
    ...(notice ? { notice } : {}),
  } satisfies ApiPublicParcelResponse);
}, {
  authenticated: false,
  serviceRequired: true,
  capability: true,
  publicRateLimit: { limit: 120, window: 60, bucket: 'public-parcel' },
});

/**
 * Changes what a lookup's link shows its viewers, makes it a gift, or stops
 * and resumes its sharing. Only the owner key may: an unknown link and a
 * wrong or missing key answer alike.
 */
export const PATCH = apiRoute<LinkParameters>(async (context) => {
  const { linkId } = await context.route.params;
  const changes = shareSwitches(await readJsonObject(context.request), ['showNumber', 'gift', 'shared']);
  const keyHash = ownerKeyHash(context.request.headers.get('x-parcel-key'));
  const service = requireService(context);
  const updated = isParcelLinkId(linkId) && keyHash ? await service.updateParcelLink(linkId, keyHash, changes) : null;
  if (!updated) return unavailable();
  recordParcelShare('lookup', updated.transition ?? 'changed');
  return json(publicParcelResponse(updated, parcelAlerts(service), { inputs: clientInputs(context.request) }) satisfies ApiPublicParcelResponse);
}, {
  authenticated: false,
  serviceRequired: true,
  capability: true,
  publicRateLimit: { limit: 30, window: 60, bucket: 'public-parcel-update' },
});

/** Forgets a lookup. An unknown link and a wrong or missing key answer alike. */
export const DELETE = apiRoute<LinkParameters>(async (context) => {
  const { linkId } = await context.route.params;
  const keyHash = ownerKeyHash(context.request.headers.get('x-parcel-key'));
  const forgotten = isParcelLinkId(linkId) && keyHash
    ? await requireService(context).forgetParcelLink(linkId, keyHash)
    : { links: 0, packages: 0 };
  if (forgotten.links === 0) return unavailable();
  recordParcelsForgotten('asked', forgotten);
  return noContent();
}, {
  authenticated: false,
  serviceRequired: true,
  capability: true,
  publicRateLimit: { limit: 30, window: 60, bucket: 'public-parcel-forget' },
});
