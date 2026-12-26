import { apiRoute, readJsonObject, requireService } from '../../../../src/server/api';
import { countsOpenings, readOpeningTimes } from '../../../../src/server/openingTimes';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Counts how long a page took to open, by day, kind of page, device and visit: counts alone, with no address, parcel,
 * id or anything else that names the reader ([openingTimesConfig](../../../../src/lib/openingTimesConfig.ts)). Outside
 * the time openings are measured it counts nothing.
 */
export const POST = apiRoute(async (context) => {
  const times = readOpeningTimes(await readJsonObject(context.request, 1_024));
  if (countsOpenings(Date.now())) await requireService(context).recordOpeningTimes(times);
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}, {
  authenticated: false, serviceRequired: true,
  publicRateLimit: { limit: 20, window: 60, site: true },
});
