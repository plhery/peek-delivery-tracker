import {
  apiRoute,
  json,
  requireService,
  requireUser,
  requireUserClient,
} from '../../../src/server/api';
import { wakeSyncWorker } from '../../../src/server/background';
import { checkAccountRequest } from '../../../src/server/nativeVerification';
import { recordRefreshHeld } from '../../../src/server/metrics';
import { refreshHold, refreshOrder } from '../../../src/server/trackingSync';
import type { ApiRefreshHold } from '../../../src/generated/apiContract';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const POST = apiRoute(async (context) => {
  const service = requireService(context);
  const userId = requireUser(context).id;
  // The route takes no body, so a signed request signs none.
  await checkAccountRequest(context.request, service, new Uint8Array(), 'account_refresh');
  const jobIds: string[] = [];
  const held: ApiRefreshHold[] = [];
  let queued = false;
  const now = new Date();
  const active = (await requireUserClient(context).listActivePackages())
    .filter((parcel): parcel is typeof parcel & { id: string } => typeof parcel.id === 'string');
  const parcels = refreshOrder(active, await service.lastCheckDurations(active.map((parcel) => parcel.id), now));
  const refreshes = await service.refreshChecks(parcels.map((parcel) => parcel.id), now);
  for (const parcel of parcels) {
    // A parcel checked in the last 2 minutes, or the last hour once refreshes used its day's checks, is left as that
    // check left it, and the answer says until when (refreshHold).
    const hold = refreshHold(parcel, now, refreshes.get(parcel.id));
    if (hold) {
      if (Number.isFinite(hold.until)) {
        held.push({ packageId: parcel.id, until: new Date(hold.until).toISOString(), reason: hold.reason });
        recordRefreshHeld('account', hold.reason);
      }
      continue;
    }
    const job = await service.enqueueSyncJob({ userId, packageId: parcel.id, reason: 'refresh', list: true });
    queued ||= job.queued;
    if (typeof job.row.id === 'string' && !jobIds.includes(job.row.id)) jobIds.push(job.row.id);
  }
  if (jobIds.length > 0) wakeSyncWorker();
  return json({
    queued,
    pending: await service.pendingSyncJobCount(userId),
    jobIds,
    ...(held.length > 0 ? { held } : {}),
  }, 202);
}, { serviceRequired: true });
