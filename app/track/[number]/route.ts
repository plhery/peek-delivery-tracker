import { trackLinkOf, trackPathNumber } from '../../../src/peek/trackAddress';
import { recordTrackAddress } from '../../../src/server/metrics';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * `/track/<number>`, as people and assistants guess it: it leads to the link that holds the number after its `#`
 * (`/track#/<number>`), which fills the field and waits for the reader. Nothing of it is stored, indexed or logged. An
 * address whose text is no number's never comes here: `proxy.ts` answers it with the 404 page.
 */
export function GET(request: Request): Response {
  const { pathname, searchParams } = new URL(request.url);
  const number = trackPathNumber(pathname);
  const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
  if (!number) return new Response(null, { status: 404, headers });
  if (request.method === 'GET') recordTrackAddress();
  return new Response(null, { status: 307, headers: { ...headers, Location: trackLinkOf(number, searchParams) } });
}
