import { addAccountParcel } from '../../../src/server/accountAdd';
import { apiRoute, json, requireService, requireUserClient } from '../../../src/server/api';
import { withEventPlaces } from '../../../src/server/eventPlaces';
import { withUsualPlaces } from '../../../src/server/usualPlace';
import { clientInputs, withSuggestedInputs } from '../../../src/server/suggestedInputs';
import { loadAppNotices, peekApp, servedAppNotice } from '../../../src/server/appNotices';
import { loadCarrierOutages } from '../../../src/server/carrierOutages';
import { captureOperationalError } from '../../../src/server/observability';
import { SupabaseError } from '../../../src/server/supabase';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Lists the account's parcels and records that its apps read them, unless the read comes from an app or page out of
 * sight (`hidden=true`): their parcels are checked at the pace of ones on screen only while someone looks.
 */
export const GET = apiRoute(async (context) => {
  const search = new URL(context.request.url).searchParams;
  const includeArchived = search.get('includeArchived') === 'true';
  const client = requireUserClient(context);
  const service = requireService(context);
  const app = peekApp(context.request);
  const [packages] = await Promise.all([
    client.listPackages(includeArchived),
    loadCarrierOutages(service),
    loadAppNotices(service, app),
    // The parcels are still readable when this fails; the next read records it.
    search.get('hidden') === 'true' ? undefined : client.recordOpened().catch((error: unknown) => {
      if (!(error instanceof SupabaseError)) throw error;
      captureOperationalError(error, { component: 'packages', operation: 'record_account_opened' });
    }),
  ]);
  const inputs = clientInputs(context.request);
  const served = packages.map((row) => withEventPlaces(withSuggestedInputs(row, inputs), { destination: true }));
  // With its archived parcels, the list holds every delivery the usual town is worked out from.
  const notice = servedAppNotice(app, context.request);
  return json({ packages: await withUsualPlaces(client, served, { complete: includeArchived }), ...(notice ? { notice } : {}) });
}, { serviceRequired: true });

/** Adds a parcel to the account (accountAdd.ts). */
export const POST = apiRoute((context) => addAccountParcel(context), { serviceRequired: true });
