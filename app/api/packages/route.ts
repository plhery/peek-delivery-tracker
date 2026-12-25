import { addAccountParcel } from '../../../src/server/accountAdd';
import { apiRoute, jsonUnlessHeld, requireService, requireUser, requireUserClient } from '../../../src/server/api';
import { withEventPlaces } from '../../../src/server/eventPlaces';
import { withUsualPlaces } from '../../../src/server/usualPlace';
import { clientInputs, withSuggestedInputs } from '../../../src/server/suggestedInputs';
import { loadAppNotices, peekApp, servedAppNotice } from '../../../src/server/appNotices';
import { loadCarrierOutages } from '../../../src/server/carrierOutages';
import { openingChecksFor } from '../../../src/server/openingChecks';
import { checkingFields } from '../../../src/server/supabase';
import { mappedInTurns } from '../../../src/server/turns';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Lists the account's parcels and records that its apps read them, unless the read comes from an app or page out of
 * sight (`hidden=true`): their parcels are checked at the pace of ones on screen only while someone looks. Opened after
 * a while away, the apps get the parcels out for delivery or expected today checked first: each such check queued or
 * under way, and a refresh's while it runs, is in `checking` and marks its parcel's `checking_since`,
 * `checking_reason` and, until it starts, `checking_queued` (openingChecks.ts), on hidden reads too. An app that sends
 * back the last answer's ETag gets a 304 while nothing in it changed; the read counts and queues its checks all the same.
 */
export const GET = apiRoute(async (context) => {
  const search = new URL(context.request.url).searchParams;
  const includeArchived = search.get('includeArchived') === 'true';
  const client = requireUserClient(context);
  const service = requireService(context);
  const app = peekApp(context.request);
  const [packages, , , checking] = await Promise.all([
    client.listPackages(includeArchived),
    loadCarrierOutages(service),
    loadAppNotices(service, app),
    // The parcels are still readable when this fails; the next read records it.
    openingChecksFor(client, service, requireUser(context).id, search.get('hidden') === 'true'),
  ]);
  const underWay = new Map(checking.map((check) => [check.packageId, check]));
  const inputs = clientInputs(context.request);
  const served = await mappedInTurns(packages, (row) => {
    const check = underWay.get(String(row.id));
    return withEventPlaces(withSuggestedInputs(
      check ? { ...row, ...checkingFields(check) } : row, inputs), { destination: true });
  });
  // With its archived parcels, the list holds every delivery the usual town is worked out from.
  const notice = servedAppNotice(app, context.request);
  return jsonUnlessHeld(context.request, {
    packages: await withUsualPlaces(client, served, { complete: includeArchived }),
    ...(notice ? { notice } : {}),
    ...(checking.length > 0 ? { checking: checking.map(({ packageId, jobId }) => ({ packageId, jobId })) } : {}),
  });
}, { serviceRequired: true });

/** Adds a parcel to the account (accountAdd.ts). */
export const POST = apiRoute((context) => addAccountParcel(context), { serviceRequired: true });
