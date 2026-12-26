import 'server-only';

import { turnstileSettings } from '../lookupVerification';
import { assistantServerTitle, siteName } from '../siteSettings';
import type { AssistantSettings } from './settings';

/** Whether the site's lookups ask browsers for a check, which an agent's browser fails: a malformed set asks for none. */
function checksBrowsers(env: NodeJS.ProcessEnv): boolean {
  try {
    return turnstileSettings(env) !== null;
  } catch {
    return false;
  }
}

/**
 * What `/.well-known/poppy.json` says (Personal Agent Protocol 1.0, https://personalagentprotocol.org/docs/1.0/spec):
 * the site's MCP server is the way in for a personal agent, and where lookups check browsers, agents are asked not to
 * browse the site. The MCP server signs people in by MCP's own way, not the protocol's, which the document says by
 * turning the protocol's sign-in off. The protocol allows HTTPS addresses only: a site without them has no document.
 */
export function personalAgentDocument(settings: AssistantSettings, env: NodeJS.ProcessEnv = process.env) {
  const { host, protocol } = new URL(settings.issuer);
  if (protocol !== 'https:') return null;
  return {
    protocol_version: '1.0',
    organization: { name: siteName(env), domain: host, logo_uri: `${settings.issuer}/icons/icon-512.png` },
    auth: { disabled: true },
    apis: [{
      type: 'mcp',
      url: settings.resource,
      description: `${assistantServerTitle(env)}: add parcels and see where each one is, across carriers. It needs the person's own `
        + `${siteName(env)} account, which is free: they add this address as a custom connector (an MCP server) and sign in. `
        + `Steps: ${settings.issuer}/assistants`,
    }],
    ...checksBrowsers(env) ? { web: { disabled: true } } : {},
  };
}
