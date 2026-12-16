import 'server-only';
import { assistantsPath } from '../assistants/paths';
import { assistantsConfigured } from './assistants/settings';
import { siteName } from './siteSettings';

/**
 * The site's `/llms.txt` (llmstxt.org): what it is and, where assistants can connect, their way in. Its lookups ask
 * browsers for a check that automated ones fail, so an agent reads here that an assistant connects without one.
 */
export function llmsText(origin: URL, env: NodeJS.ProcessEnv = process.env): string {
  const name = siteName(env);
  const lines = [
    `# ${name}`,
    '',
    '> A parcel tracker: paste a tracking number, a carrier\'s link or a shipping email and follow the parcel across carriers, with no account needed.',
    '',
    'Lookups on the website ask the browser for a quick check, which automated browsers usually fail.',
    `To send someone a tracking number, link to ${new URL('/track', origin).href}#<number>, the number percent-encoded: the page opens with it filled in, and they track it from there.`,
  ];
  const assistants = assistantsConfigured(env);
  if (assistants) {
    lines.push(
      `AI assistants have their own way in, with no browser check: connect ${name} as an MCP server and sign in with an account.`,
      '',
      '## Assistants',
      '',
      `- [Connect ${name} to Claude, ChatGPT or Gemini](${new URL(assistantsPath('en'), origin).href}): how to connect an assistant, what it can see and do`,
      `- MCP server: ${assistants.resource} (Streamable HTTP, OAuth sign-in)`,
    );
  }
  return `${lines.join('\n')}\n`;
}
