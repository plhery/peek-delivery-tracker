import { apiRoute, json } from '../../../../src/server/api';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Peek no longer registers Live Activities. An iPhone app from before keeps the registrations it once made and
 * withdraws them here until it is told they are gone, so this answers that they are, whatever it sends.
 */
export const POST = apiRoute(async () => json({ ok: true }), {
  authenticated: false,
  loadService: false,
  publicRateLimit: { limit: 60, window: 60 },
});
