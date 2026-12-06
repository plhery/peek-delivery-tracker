import { createHash } from 'node:crypto';
import contract from '../../../contracts/openapi.json';
import { apiRoute } from '../../../src/server/api';
import { CARRIER_CLAIM_PAGES } from '../../../src/generated/carrierClaims';
import { CARRIER_STATUS_PAGES } from '../../../src/generated/carrierStatuses';
import { guidePagesOn } from '../../../src/server/guideSettings';
import { type CatalogCarrier, servedCarrierPages, servedCarriers } from '../../../src/server/servedCarrierCatalog';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The released apps' format, whose carriers and fields stay as they were (`servedCarriers`). */
const carriers = servedCarriers(contract['x-carriers'] as unknown as Record<string, CatalogCarrier>);
const digest = createHash('sha256').update(JSON.stringify(carriers)).digest('hex');
/** The carriers' pages the apps link, served only by a site that serves them (`guidePages`). */
const carrierPages = servedCarrierPages(CARRIER_STATUS_PAGES, CARRIER_CLAIM_PAGES);
/**
 * The catalog's fingerprint, which also covers whether the site serves its guides and carriers' pages, and those
 * pages, so an app that kept the catalog learns of a change in any of them.
 */
const etags = Object.fromEntries([true, false].map((pages) => [String(pages),
  `"${createHash('sha256').update(JSON.stringify({ guidePages: pages, carriers, ...(pages ? { carrierPages } : {}) })).digest('hex')}"`]));

function matchesETag(value: string | null, etag: string): boolean {
  return value?.split(',').some((candidate) => {
    const normalized = candidate.trim();
    return normalized === '*' || normalized === etag || normalized === `W/${etag}`;
  }) ?? false;
}

export const GET = apiRoute(
  async ({ request }) => {
    const guidePages = guidePagesOn();
    const cacheHeaders = {
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=86400',
      ETag: etags[String(guidePages)],
    };
    if (matchesETag(request.headers.get('if-none-match'), cacheHeaders.ETag)) {
      return new Response(null, { status: 304, headers: cacheHeaders });
    }
    return Response.json(
      {
        version: `sha256-${digest}`,
        guidePages,
        ...(guidePages ? { carrierPages } : {}),
        'x-carriers': carriers,
      },
      { headers: cacheHeaders },
    );
  },
  { authenticated: false, loadService: false },
);
