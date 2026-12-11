import { windowsAppWebLink } from '../../../src/server/windowsAppLinks';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Read by Windows over HTTPS, without credentials. */
export function GET(): Response {
  const links = windowsAppWebLink();
  if (!links) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return Response.json(links, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
