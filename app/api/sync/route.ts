import {
  apiRoute,
  json,
  requireService,
  requireUser,
  requireUserClient,
} from '../../../src/server/api';
import { wakeSyncWorker } from '../../../src/server/background';
import { checkAccountRequest } from '../../../src/server/nativeVerification';
import { isRefreshDue, refreshOrder } from '../../../src/server/trackingSync';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const POST = apiRoute(async (context) => {
  const service = requireService(context);
  const userId = requireUser(context).id;
  // The route takes no body, so a signed request signs none.
  await checkAccountRequest(context.request, service, new Uint8Array(), 'account_refresh');
  const jobIds: string[] = [];
  let queued = false;
  const now = new Date();
  for (const parcel of refreshOrder(await requireUserClient(context).listActivePackages())) {
    if (typeof parcel.id !== 'string') continue;
    // A parcel checked in the last 2 minutes is left as that check left it (isRefreshDue).
    if (!isRefreshDue(parcel, now)) continue;
    const job = await service.enqueueSyncJob({ userId, packageId: parcel.id, reason: 'refresh' });
    queued ||= job.queued;
    if (typeof job.row.id === 'string' && !jobIds.includes(job.row.id)) jobIds.push(job.row.id);
  }
  if (jobIds.length > 0) wakeSyncWorker();
  return json({
    queued,
    pending: await service.pendingSyncJobCount(userId),
    jobIds,
  }, 202);
}, { serviceRequired: true });
