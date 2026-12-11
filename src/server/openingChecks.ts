import 'server-only';

import { wakeSyncWorker } from './background';
import { captureOperationalError } from './observability';
import { SupabaseError, type SupabaseServiceClient, type SupabaseUserClient } from './supabase';
import { accountOnScreen, openingChecks } from './trackingSync';

/** A check an opening of the account's apps queued, or found queued or under way, for one of its parcels. */
export interface OpeningCheck {
  packageId: string;
  jobId: string;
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
      if (typeof row.id === 'string') checks.push({ packageId, jobId: row.id });
    }
    if (checks.length > 0) wakeSyncWorker();
    return checks;
  } catch (error) {
    if (!(error instanceof SupabaseError)) throw error;
    captureOperationalError(error, { component: 'packages', operation: 'queue_opening_checks' });
    return [];
  }
}
