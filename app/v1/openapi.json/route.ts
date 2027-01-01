import contract from '../../../contracts/shop-api.json';
import { canonicalOrigin } from '../../../src/server/siteHosts';
import { shopApiMode, shopApiUrl } from '../../../src/server/shopApi/settings';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** The API's description, for a program or an assistant that writes one. It needs no key. */
export function GET(request: Request): Response {
  if (shopApiMode() === 'off') return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return Response.json({ ...contract, servers: [{ url: shopApiUrl(canonicalOrigin() ?? request.url) }] }, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
