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
import { recordRefreshHeld } from '../../../../../src/server/metrics';
import { refreshHold } from '../../../../../src/server/trackingSync';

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
  // A parcel checked in the last 2 minutes, or the last hour once refreshes used its day's checks, is left as that
  // check left it (refreshHold): nothing is queued, and the answer says until when.
  const now = new Date();
  const packageId = String(parcel.id);
  const hold = refreshHold({ ...parcel, user_id: userId }, now, (await service.refreshChecks([packageId], now)).get(packageId));
  if (hold) {
    const until = Number.isFinite(hold.until) ? new Date(hold.until).toISOString() : null;
    if (until) recordRefreshHeld('account', hold.reason);
    return json({
      queued: false,
      pending: await service.pendingSyncJobCount(userId),
      jobIds: [],
      ...(until ? { held: [{ packageId, until, reason: hold.reason }] } : {}),
    }, 202);
  }
  // A parcel merged into another still answers to its old id: check the one found.
  const job = await service.enqueueSyncJob({ userId, packageId, reason: 'refresh' });
  wakeSyncWorker();
  return json({
    queued: job.queued,
    pending: await service.pendingSyncJobCount(userId),
    jobIds: typeof job.row.id === 'string' ? [job.row.id] : [],
  }, 202);
}, { serviceRequired: true });
