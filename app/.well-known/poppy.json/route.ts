import { NextResponse } from 'next/server';
import { personalAgentDocument } from '../../../src/server/assistants/personalAgents';
import { assistantsConfigured } from '../../../src/server/assistants/settings';
import { recordPersonalAgentDocument } from '../../../src/server/metrics';
import { movedOrigin } from '../../../src/server/siteHosts';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * What personal agents, such as Meta's Muse, read before they use a site (the Personal Agent Protocol): here, that they
 * connect to the MCP server. The document speaks for the host that serves it, so a host the site had before sends them
 * to the canonical one.
 */
export function GET(request: Request): Response {
  const settings = assistantsConfigured();
  const document = settings && personalAgentDocument(settings);
  if (!document) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const moved = movedOrigin(request.headers);
  if (moved) return NextResponse.redirect(`${moved}/.well-known/poppy.json`, 308);
  recordPersonalAgentDocument(/\bMuse\b/i.test(request.headers.get('user-agent') ?? '') ? 'muse' : 'other');
  return Response.json(document, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
