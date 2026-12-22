import { apiRoute, requireService } from '../../../../src/server/api';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Counts a delivery email's link to its parcel as followed: one more that day and nothing else, with no address, id,
 * link or parcel ([emailFollow](../../../../src/lib/emailFollow.ts)); `last_day=1` says it was the reminder of a last
 * day to collect. The request has no body.
 */
export const POST = apiRoute(async (context) => {
  const lastDay = new URL(context.request.url).searchParams.get('last_day') === '1';
  await requireService(context).recordEmailFollow(lastDay);
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}, {
  authenticated: false, serviceRequired: true,
  publicRateLimit: { limit: 10, window: 60, site: true },
});
