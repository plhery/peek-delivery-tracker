import {
  apiRoute,
  HttpError,
  json,
  readJsonObject,
  requireService,
  requireUser,
  requireUserClient,
} from '../../../../src/server/api';
import { noteAddedBy } from '../../../../src/server/addedBy';
import { wakeSyncWorker } from '../../../../src/server/background';
import { recordParcelClaim } from '../../../../src/server/metrics';
import { isParcelLinkId, ownerKeyHash } from '../../../../src/server/publicParcels';
import { shopName } from '../../../../src/lib/shops';
import { SupabaseError, type SupabaseServiceClient } from '../../../../src/server/supabase';
import { isRecord } from '../../../../src/server/types';
import { packageNote } from '../../../../src/server/validation';
import type { ApiClaimParcelResult, ApiClaimParcelsResponse } from '../../../../src/generated/apiContract';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_LINKS = 20;
/** Twenty links, each with a name and a note of 1,000 characters. */
const MAX_BODY = 131_072;

/** Names the parcel's shop when it names none; the parcel is kept whether or not the shop could be written. */
async function nameShop(service: SupabaseServiceClient, userId: string, packageId: string, shop: string) {
  try {
    await service.markParcelShop(userId, [packageId], shop);
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
  }
}

/**
 * Keeps parcels followed without an account in the signed-in account: the
 * lookups of this device, proven by their owner keys, and links that show
 * their number. The database decides each link under the caller's own token.
 */
export const POST = apiRoute(async (context) => {
  const { links } = await readJsonObject(context.request, MAX_BODY);
  if (!Array.isArray(links) || links.length < 1 || links.length > MAX_LINKS) {
    throw new HttpError(400, `Send between 1 and ${MAX_LINKS} parcel links`);
  }
  const requested = links.map((link) => {
    if (!isRecord(link) || typeof link.id !== 'string' || (link.key != null && typeof link.key !== 'string')
      || (link.label != null && typeof link.label !== 'string') || (link.note != null && typeof link.note !== 'string')
      || (link.muted != null && typeof link.muted !== 'boolean') || (link.archived != null && typeof link.archived !== 'boolean')) {
      throw new HttpError(400, 'Send a valid parcel link');
    }
    return {
      id: link.id,
      keyHash: ownerKeyHash(link.key),
      // The apps cut a name at 80 characters as a reader counts them: in Thai or with emoji that is more than the
      // 80 code points a name holds. It is cut again, never a refused claim: a refusal leaves every link behind.
      label: [...(link.label ?? '').trim()].slice(0, 80).join('').trim(),
      // The note the parcel had on the device; its files follow once it is kept.
      note: packageNote(link.note ?? null),
      // Quiet or archived on the device: kept so, in the claim itself, unless the account had the parcel already.
      quiet: { muted: link.muted === true, archived: link.archived === true },
      // The shop a guest's order named; one that is not a usable name is no shop, never a refused claim.
      shop: shopName(link.shop),
    };
  });

  const client = requireUserClient(context);
  const service = requireService(context);
  const userId = requireUser(context).id;
  const results: ApiClaimParcelResult[] = [];
  let queued = false;
  for (const link of requested) {
    // A malformed id is an unknown link: the answer never says which.
    const claimed = isParcelLinkId(link.id) ? await client.claimParcelLink(link.id, link.keyHash, link.label, link.note, link.quiet)
      : null;
    const outcome = claimed?.outcome ?? 'unavailable';
    recordParcelClaim(outcome);
    results.push({ id: link.id, outcome, ...(claimed?.packageId ? { packageId: claimed.packageId } : {}) });
    if (!claimed?.packageId) continue;
    // Kept or already there, the parcel takes the device's shop when it names none: a fact, not the account's choice.
    if (link.shop) await nameShop(service, userId, claimed.packageId, link.shop);
    if (claimed.outcome !== 'kept') continue;
    // Sent with its owner key, the link is this device's own lookup; without, one someone shared.
    await noteAddedBy(service, userId, claimed.packageId, { by: link.keyHash ? 'lookup' : 'link' });
    try {
      await service.enqueueSyncJob({ userId, packageId: claimed.packageId, reason: 'added' });
      queued = true;
    } catch (error) {
      // The parcel is kept; the scheduled run checks it.
      if (!(error instanceof SupabaseError)) throw error;
    }
  }
  if (queued) wakeSyncWorker();
  return json({ results } satisfies ApiClaimParcelsResponse);
}, { serviceRequired: true, capability: true });
