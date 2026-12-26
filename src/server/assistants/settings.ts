import 'server-only';

import { createHash, randomBytes } from 'node:crypto';
import { canonicalOrigin } from '../siteHosts';
import { SettingError } from '../settingError';

/**
 * Connecting assistants (Claude, ChatGPT, Gemini and other MCP clients) and scripts to an account, open to every
 * account. Peek is its own OAuth authorization server at the site's origin, and serves the MCP endpoint at `/mcp`.
 */
export interface AssistantSettings {
  /** The OAuth issuer: the site's canonical origin. */
  issuer: string;
  /** The MCP endpoint, the one resource tokens are issued for. */
  resource: string;
}

/**
 * What a grant may do: see parcels, add them, or edit them (rename, change the carrier, mute, archive, restore).
 * Editing came after the first two, so a grant made before it never holds it: the owner allows it in a new consent.
 */
export const SCOPES = ['parcels:read', 'parcels:write', 'parcels:edit'] as const;
export type Scope = (typeof SCOPES)[number];

/** Where a client learns how to sign in to `/mcp`: its protected resource metadata (RFC 9728). */
export function resourceMetadataUrl(settings: Pick<AssistantSettings, 'issuer'>): string {
  return `${settings.issuer}/.well-known/oauth-protected-resource/mcp`;
}

/**
 * Whether a `resource` a client names (RFC 8707) is the one tokens are issued for: the MCP endpoint, or the whole site,
 * which holds it and which the site's own protected resource metadata names. A trailing slash changes nothing.
 */
export function namesResource(settings: AssistantSettings, value: string): boolean {
  const named = value.replace(/\/$/, '');
  return named === settings.resource || named === settings.issuer;
}

export const ACCESS_TOKEN_SECONDS = 3_600;
export const REFRESH_TOKEN_DAYS = 60;

/**
 * Reads the settings. Assistants connect wherever the site has a `CANONICAL_ORIGIN`, the OAuth issuer, unless
 * `ASSISTANTS` is `off`; elsewhere none can and this returns null. `ASSISTANTS=on` without the origin, or any other
 * value, throws, so a deployment fails at startup.
 */
export function assistantSettings(env: NodeJS.ProcessEnv = process.env): AssistantSettings | null {
  const switched = env.ASSISTANTS?.trim().toLowerCase() ?? '';
  if (switched && switched !== 'on' && switched !== 'off') throw new SettingError('ASSISTANTS must be on or off');
  if (switched === 'off') return null;
  const issuer = canonicalOrigin(env);
  if (!issuer && switched === 'on') throw new SettingError('ASSISTANTS needs CANONICAL_ORIGIN');
  if (!issuer) return null;
  return { issuer, resource: `${issuer}/mcp` };
}

/** The same reading for request handling: a malformed set connects nothing, and startup reports it. */
export function assistantsConfigured(env: NodeJS.ProcessEnv = process.env): AssistantSettings | null {
  try {
    return assistantSettings(env);
  } catch {
    return null;
  }
}

/**
 * Whether personal tokens work: off unless `PERSONAL_TOKENS` is `on`. Settings has no screen that makes one, so while
 * they are off, making one answers 404, and `/mcp` and `GET /api/parcels` take none: an assistant's access token still
 * reads both.
 */
export function personalTokensOpen(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.PERSONAL_TOKENS?.trim() === 'on';
}

/** The scopes named in a space-separated list, in Peek's order; others are left out. */
export function knownScopes(value: string | null | undefined): Scope[] {
  const named = new Set((value ?? '').split(/\s+/));
  return SCOPES.filter((scope) => named.has(scope));
}

export type SecretKind = 'access' | 'refresh' | 'personal' | 'code';
const PREFIXES: Record<SecretKind, string> = { access: 'peek_at_', refresh: 'peek_rt_', personal: 'peek_pat_', code: 'peek_ac_' };

/** A new token or code: 256 random bits, after a prefix that says what it is. */
export function newSecret(kind: SecretKind): string {
  return PREFIXES[kind] + randomBytes(32).toString('base64url');
}

/** How a token or code is stored: its SHA-256, never itself. */
export function secretDigest(secret: string): string {
  return createHash('sha256').update(secret).digest('hex');
}

/** A self-registered client's id. */
export function newClientId(): string {
  return `peek_c_${randomBytes(16).toString('base64url')}`;
}

/** PKCE S256: the challenge a verifier answers. */
export function pkceChallenge(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url');
}

export const PKCE_VERIFIER = /^[A-Za-z0-9._~-]{43,128}$/;
export const PKCE_CHALLENGE = /^[A-Za-z0-9_-]{43}$/;
