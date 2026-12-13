import 'server-only';

import { wakeSyncWorker } from './background';
import { captureOperationalError } from './observability';
import { SupabaseError, type SupabaseServiceClient, type SupabaseUserClient } from './supabase';
import { accountOnScreen, openingChecks } from './trackingSync';

/** A check an opening of the account's apps queued, or found queued or under way, for one of its parcels. */
export interface OpeningCheck {
  packageId: string;
  jobId: string;
  /** When it was queued: the parcel's checking_since. */
  since: string;
}

/** How long a queued opening check counts as under way. One still waiting by then is left to the scheduled run. */
export const UNDER_WAY_MS = 10 * 60_000;

/**
 * The checks the account's apps are waiting for: those this read queues (recordOpening), unless it comes from an app
 * or page out of sight, and those an earlier opening queued that are still queued or running. A read out of sight
 * reports these without starting any, so an app can follow them without asking for more. Empty when the read fails.
 */
export async function openingChecksFor(client: SupabaseUserClient, service: SupabaseServiceClient, userId: string,
  hidden: boolean, now = new Date()): Promise<OpeningCheck[]> {
  const queued = hidden ? [] : await recordOpening(client, service, userId, now);
  let underWay: OpeningCheck[] = [];
  try {
    underWay = await service.openingChecksUnderWay(userId, new Date(now.getTime() - UNDER_WAY_MS));
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    captureOperationalError(error, { component: 'packages', operation: 'read_opening_checks' });
  }
  const checks = new Map(underWay.map((check) => [check.packageId, check]));
  for (const check of queued) if (!checks.has(check.packageId)) checks.set(check.packageId, check);
  return [...checks.values()];
}

/**
 * Records that the account's apps read its parcels (record_account_opened) and, when they had been out of sight longer
 * than a parcel stays on screen, queues the checks the schedule now owes the parcels a reader opens them for: out for
 * delivery or expected today (openingChecks). The readers' lane takes them at once, ahead of the account's other
 * parcels, which the next scheduled run takes; each stands in for that run's check, so no carrier is asked more often.
 * The parcels are still served when any of this fails.
 */
export async function recordOpening(client: SupabaseUserClient, service: SupabaseServiceClient, userId: string,
  now = new Date()): Promise<OpeningCheck[]> {
  // Read before the opening is recorded, which moves it.
  let openedAt: Date | null | undefined;
  try {
    openedAt = await service.accountOpenedAt(userId);
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    captureOperationalError(error, { component: 'packages', operation: 'read_account_opened' });
  }
  try {
    await client.recordOpened();
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    captureOperationalError(error, { component: 'packages', operation: 'record_account_opened' });
  }
  if (openedAt === undefined || accountOnScreen(openedAt, now)) return [];
  try {
    const checks: OpeningCheck[] = [];
    for (const parcel of openingChecks(await service.listOpenAccountPackages(userId), now)) {
      const packageId = String(parcel.id);
      // Queued, or one already queued or under way for the parcel, which a reader can follow alike.
      const { row } = await service.enqueueSyncJob({ userId, packageId, reason: 'opened' });
      if (typeof row.id === 'string') {
        checks.push({ packageId, jobId: row.id, since: typeof row.requested_at === 'string' ? row.requested_at : now.toISOString() });
      }
    }
    if (checks.length > 0) wakeSyncWorker();
    return checks;
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    captureOperationalError(error, { component: 'packages', operation: 'queue_opening_checks' });
    return [];
  }
}
