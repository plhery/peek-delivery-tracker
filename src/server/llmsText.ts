import 'server-only';
import { assistantsPath } from '../assistants/paths';
import { carrierPath } from '../carriers/paths';
import { guidePath } from '../guides/paths';
import { androidTestOpen, fdroidLink, googlePlayLink } from '../lib/androidTest';
import { assistantsConfigured } from './assistants/settings';
import { guidePagesOn } from './guideSettings';
import { androidStoreApp, appStoreApp, microsoftStoreId, siteName } from './siteSettings';

/**
 * The site's `/llms.txt` (llmstxt.org): what it is, where assistants can connect, their way in, and the guides, carrier
 * pages and apps it has. Its lookups ask browsers for a check that automated ones fail, so an agent reads here that an
 * assistant connects without one.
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
  const pages = pageLines(origin, env);
  if (pages.length) lines.push('', '## Pages', '', ...pages);
  return `${lines.join('\n')}\n`;
}

/** The site's lists of guides and carrier pages, and its apps in the stores, each where the site has it. */
function pageLines(origin: URL, env: NodeJS.ProcessEnv): string[] {
  const appStore = appStoreApp(env);
  const android = androidStoreApp(env);
  const fdroid = fdroidLink(android);
  const windows = microsoftStoreId(env);
  return [
    ...guidePagesOn(env) ? [
      `- [Guides](${new URL(guidePath('en'), origin).href}): what tracking statuses mean, customs, delays, missed deliveries and returns`,
      `- [Carriers](${new URL(carrierPath('en'), origin).href}): each carrier's tracking numbers, statuses and contacts`,
    ] : [],
    ...appStore ? [`- [iPhone, iPad and Mac app](https://apps.apple.com/app/id${appStore.id})`] : [],
    ...android && !androidTestOpen(android) ? [`- [Android app](${googlePlayLink(android)})${fdroid ? `, also [on F-Droid](${fdroid})` : ''}`] : [],
    ...windows ? [`- [Windows app](https://apps.microsoft.com/detail/${windows})`] : [],
  ];
}
