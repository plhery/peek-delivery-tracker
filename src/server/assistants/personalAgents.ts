import 'server-only';

import { turnstileSettings } from '../lookupVerification';
import { recordPersonalAgentSignIn, type PersonalAgentStep } from '../metrics';
import { assistantServerTitle, siteName } from '../siteSettings';
import { assistantFamily } from './family';
import type { AssistantSettings, Scope } from './settings';

/** Whether the site's lookups ask browsers for a check, which an agent's browser fails: a malformed set asks for none. */
function checksBrowsers(env: NodeJS.ProcessEnv): boolean {
  try {
    return turnstileSettings(env) !== null;
  } catch {
    return false;
  }
}

/** What each scope opens, in the words a personal agent chooses by, and how much harm it could do. */
const SCOPE_NOTES: Record<Scope, { description: string; changes: 'none' | 'reversible' | 'irreversible' }> = {
  'parcels:read': {
    description: 'See your parcels: where each one is, when it is expected, its history and your notes. Needed to say where a parcel is or when it arrives.',
    changes: 'none',
  },
  'parcels:write': {
    description: 'Follow new parcels from tracking numbers, tracking links or shipping emails, and keep orders not shipped yet. '
      + 'Needed to track a parcel your account doesn\'t follow yet.',
    changes: 'reversible',
  },
  'parcels:edit': {
    description: 'Change a parcel\'s name, note, carrier or notifications, share it with a link, archive it or delete it. '
      + 'Not needed to track parcels. A deleted parcel can\'t be brought back.',
    changes: 'irreversible',
  },
};

/**
 * What `/.well-known/poppy.json` says (Personal Agent Protocol 1.0, https://personalagentprotocol.org/docs/1.0/spec):
 * the site's MCP server is the way in for a personal agent, which signs its person in to their account by the same
 * OAuth server as any assistant, and where lookups check browsers, agents are asked not to browse the site. The
 * protocol allows HTTPS addresses only: a site without them has no document.
 */
export function personalAgentDocument(settings: AssistantSettings, env: NodeJS.ProcessEnv = process.env) {
  const { host, protocol } = new URL(settings.issuer);
  if (protocol !== 'https:') return null;
  const scopes = Object.entries(SCOPE_NOTES);
  return {
    protocol_version: '1.0',
    organization: { name: siteName(env), domain: host, logo_uri: `${settings.issuer}/icons/icon-512.png` },
    auth: {
      scopes: Object.fromEntries(scopes.map(([scope, { description }]) => [scope, description])),
      scope_hints: Object.fromEntries(scopes.map(([scope, { changes }]) => [scope, { changes, personal_data: true }])),
    },
    apis: [{
      type: 'mcp',
      url: settings.resource,
      description: `${assistantServerTitle(env)}: add parcels and see where each one is, across carriers. Every call needs the person `
        + `signed in to their own ${siteName(env)} account; signing in for the first time creates one, for free.`,
    }],
    ...checksBrowsers(env) ? { web: { disabled: true } } : {},
  };
}

/** Counts a step of the sign-in of a client that signs its requests, as personal agents do: Meta's Muse, or another. */
export function countPersonalAgent(clientId: string, step: PersonalAgentStep): void {
  recordPersonalAgentSignIn(assistantFamily('access', new URL(clientId).hostname) === 'muse' ? 'muse' : 'other', step);
}
