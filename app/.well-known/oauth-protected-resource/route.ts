import { assistantsConfigured } from '../../../src/server/assistants/settings';
import { protectedResourceMetadata } from '../../../src/server/assistants/oauth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * The whole site's protected resource metadata (RFC 9728), where personal agents learn which authorization server speaks
 * for it (`poppy.json`), and where an MCP client looks when `/mcp` has none of its own.
 */
export function GET(): Response {
  const settings = assistantsConfigured();
  if (!settings) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return Response.json(protectedResourceMetadata(settings, settings.issuer), { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
