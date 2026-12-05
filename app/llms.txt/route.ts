import { llmsText } from '../../src/server/llmsText';
import { siteOrigin } from '../../src/server/requestOrigin';

// Written at each request: it names the site and says whether assistants connect, settings the server reads at runtime.
export const dynamic = 'force-dynamic';

/** What the site is for language models and the agents that read it first, and where an assistant gets in (llmstxt.org). */
export async function GET() {
  return new Response(llmsText(await siteOrigin()), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
