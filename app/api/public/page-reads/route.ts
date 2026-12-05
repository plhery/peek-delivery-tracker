import { apiRoute, readJsonObject, requireService } from '../../../../src/server/api';
import { readPageReads } from '../../../../src/server/pageReads';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Counts the parts of a carrier's page that were read, by day, page and language: counts alone, with no address,
 * id or anything else that names the reader ([SectionReads](../../../../src/carriers/SectionReads.tsx)).
 */
export const POST = apiRoute(async (context) => {
  const reads = readPageReads(await readJsonObject(context.request, 2_048));
  await requireService(context).recordCarrierPageReads(reads.page, reads.language, reads.sections);
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}, {
  authenticated: false, serviceRequired: true,
  publicRateLimit: { limit: 20, window: 60, site: true },
});
