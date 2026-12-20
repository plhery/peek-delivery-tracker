import {
  apiRoute,
  HttpError,
  json,
  parseUuid,
  requireService,
  requireUser,
  requireUserClient,
  type RouteParameters,
} from '../../../../../src/server/api';
import { wakeSyncWorker } from '../../../../../src/server/background';
import { checkAccountRequest } from '../../../../../src/server/nativeVerification';
import { isRefreshDue } from '../../../../../src/server/trackingSync';

interface PackageParameters extends RouteParameters {
  id: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const POST = apiRoute<PackageParameters>(async (context) => {
  const { id } = await context.route.params;
  const requestedId = parseUuid(id, 'package id');
  // The route takes no body, so a signed request signs none.
  await checkAccountRequest(context.request, requireService(context), new Uint8Array(), 'account_refresh');
  const parcel = await requireUserClient(context).getPackage(requestedId);
  if (!parcel) throw new HttpError(404, 'Package not found');
  const service = requireService(context);
  const userId = requireUser(context).id;
  // A parcel checked in the last 2 minutes is left as that check left it (isRefreshDue): nothing is queued.
  if (!isRefreshDue({ ...parcel, user_id: userId }, new Date())) {
    return json({ queued: false, pending: await service.pendingSyncJobCount(userId), jobIds: [] }, 202);
  }
  // A parcel merged into another still answers to its old id: check the one found.
  const job = await service.enqueueSyncJob({ userId, packageId: String(parcel.id), reason: 'refresh' });
  wakeSyncWorker();
  return json({
    queued: job.queued,
    pending: await service.pendingSyncJobCount(userId),
    jobIds: typeof job.row.id === 'string' ? [job.row.id] : [],
  }, 202);
}, { serviceRequired: true });
