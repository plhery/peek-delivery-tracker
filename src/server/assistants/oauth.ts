import 'server-only';

import { readBodyBytes, withErrorCode } from '../api';
import { logOperationalEvent } from '../observability';
import { assistantServerTitle } from '../siteSettings';
import type { SupabaseServiceClient } from '../supabase';
import type { JsonObject } from '../types';
import { clientName, clientUri, findClient, MOST_REDIRECT_URIS, redirectHost, redirectUriProblem } from './clients';
import { claimedClient, KeysUnreadable, signatureProblem, SIGNING_ALGORITHMS } from './clientSignature';
import { countPersonalAgent } from './personalAgents';
import { noteValidToken } from './recentTokens';
import {
  ACCESS_TOKEN_SECONDS,
  newClientId,
  namesResource,
  newSecret,
  pkceChallenge,
  PKCE_VERIFIER,
  REFRESH_TOKEN_DAYS,
  SCOPES,
  secretDigest,
  type AssistantSettings,
  type Scope,
} from './settings';

const NO_STORE = { 'Cache-Control': 'no-store', Pragma: 'no-cache' };
const MOST_FORM_BYTES = 8_192;

/** An OAuth error answer (RFC 6749 §5.2). Its request line names the error, as `error_code`. */
export function oauthError(error: string, description: string, status = 400): Response {
  return withErrorCode(Response.json({ error, error_description: description }, { status, headers: NO_STORE }), error);
}

/**
 * What `/.well-known/oauth-protected-resource/mcp` says of the MCP endpoint, and `/.well-known/oauth-protected-resource`
 * of the whole site (RFC 9728): each names its own address as the resource.
 */
export function protectedResourceMetadata(settings: AssistantSettings, resource = settings.resource) {
  return {
    resource,
    authorization_servers: [settings.issuer],
    scopes_supported: [...SCOPES],
    bearer_methods_supported: ['header'],
    resource_name: assistantServerTitle(),
  };
}

/** What `/.well-known/oauth-authorization-server` says (RFC 8414). */
export function authorizationServerMetadata(settings: AssistantSettings) {
  const { issuer } = settings;
  return {
    issuer,
    authorization_endpoint: `${issuer}/oauth/authorize`,
    token_endpoint: `${issuer}/oauth/token`,
    registration_endpoint: `${issuer}/oauth/register`,
    revocation_endpoint: `${issuer}/oauth/revoke`,
    scopes_supported: [...SCOPES],
    response_types_supported: ['code'],
    response_modes_supported: ['query'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    token_endpoint_auth_methods_supported: ['none', 'private_key_jwt'],
    token_endpoint_auth_signing_alg_values_supported: SIGNING_ALGORITHMS,
    revocation_endpoint_auth_methods_supported: ['none', 'private_key_jwt'],
    revocation_endpoint_auth_signing_alg_values_supported: SIGNING_ALGORITHMS,
    code_challenge_methods_supported: ['S256'],
    client_id_metadata_document_supported: true,
    authorization_response_iss_parameter_supported: true,
    // The site's own address is how a personal agent checks that this server speaks for the site (personalAgents.ts).
    protected_resources: [issuer, settings.resource],
  };
}

/** Where Peek serves the Client ID Metadata Document of its Home Assistant integration. */
export function homeAssistantClientId(settings: Pick<AssistantSettings, 'issuer'>): string {
  return `${settings.issuer}/oauth/clients/home-assistant.json`;
}

/**
 * The Home Assistant integration's metadata document. Every Home Assistant answers at the same redirect, its own
 * `my.home-assistant.io`, so Peek publishes the document the integration names as its client id. An authorization
 * request reads that client from here (`readAuthorizationRequest`), not through Peek's public address.
 */
export function homeAssistantClientDocument(settings: Pick<AssistantSettings, 'issuer'>) {
  return {
    client_id: homeAssistantClientId(settings),
    client_name: 'Home Assistant',
    client_uri: `${settings.issuer}/assistants`,
    redirect_uris: ['https://my.home-assistant.io/redirect/oauth'],
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
    scope: SCOPES.join(' '),
  };
}

export class OAuthRequestError extends Error {
  constructor(readonly error: string, message: string) {
    super(message);
  }
}

/** Reads a form body (`application/x-www-form-urlencoded`), each parameter at most once. */
export async function readForm(request: Request): Promise<URLSearchParams> {
  if (!/^application\/x-www-form-urlencoded\s*(?:;|$)/i.test(request.headers.get('content-type') ?? '')) {
    throw new OAuthRequestError('invalid_request', 'Send the request as application/x-www-form-urlencoded');
  }
  const form = new URLSearchParams(Buffer.from(await readBodyBytes(request, MOST_FORM_BYTES)).toString('utf8'));
  const repeated = [...new Set(form.keys())].find((name) => form.getAll(name).length > 1);
  if (repeated) throw new OAuthRequestError('invalid_request', `${repeated} is given more than once`);
  return form;
}

function tokenAnswer(access: string, expires: Date, refresh: string | null, scopes: Scope[]): Response {
  noteValidToken(secretDigest(access), expires.getTime());
  return Response.json({
    access_token: access,
    token_type: 'Bearer',
    expires_in: ACCESS_TOKEN_SECONDS,
    ...(refresh ? { refresh_token: refresh } : {}),
    scope: scopes.join(' '),
  }, { headers: NO_STORE });
}

/**
 * Asks the database for a grant's tokens. It answers `invalid_client`, spending nothing, for a grant whose client signs
 * its requests: the signature is checked then, and the database asked again. A public client's signature, which ChatGPT
 * sends wherever a server takes one, is never read, so no client's document or keys stand between it and its tokens.
 */
async function askForTokens<Issue>(
  settings: AssistantSettings,
  service: SupabaseServiceClient,
  form: URLSearchParams,
  clientId: string,
  now: number,
  ask: (signatureChecked: boolean) => Promise<Issue | 'invalid_client'>,
): Promise<Issue | Response> {
  const issued = await ask(false);
  if (issued !== 'invalid_client') return issued;
  const refused = (step: 'refused' | 'unreadable', reason: string) => {
    countPersonalAgent(clientId, step);
    logOperationalEvent('client_signature_refused', { client: clientId, step, reason }, 'warning');
    return step === 'refused' ? oauthError('invalid_client', `The client's signature is refused: ${reason}`, 401)
      : oauthError('temporarily_unavailable', reason, 503);
  };
  const client = await findClient(service, clientId);
  if (!client) return refused('unreadable', 'The client\'s metadata document can\'t be read');
  if (!client.keysUrl) return refused('refused', 'its metadata document names no keys');
  let problem: string | null;
  try {
    problem = await signatureProblem(settings.issuer, clientId, client.keysUrl, form, now);
  } catch (error) {
    if (!(error instanceof KeysUnreadable)) throw error;
    return refused('unreadable', 'The client\'s keys can\'t be read');
  }
  const answer = problem === null ? await ask(true) : 'invalid_client';
  if (answer === 'invalid_client') return refused('refused', problem ?? 'its grant takes none');
  if (answer && form.get('grant_type') === 'authorization_code') countPersonalAgent(clientId, 'connected');
  return answer;
}

/**
 * The token endpoint: a code (with its PKCE verifier) or a refresh token, for a public client or one that signs its
 * requests. An account the setting is no longer open to gets no token, so its grants lapse rather than renew.
 */
export async function exchangeToken(
  settings: AssistantSettings,
  service: SupabaseServiceClient,
  form: URLSearchParams,
  now = Date.now(),
): Promise<Response> {
  // A client that signs may name itself in the signature alone (RFC 7521 §4.2). Its grant says whether that is checked.
  const clientId = form.get('client_id') ?? claimedClient(form);
  if (!clientId) return oauthError('invalid_request', 'client_id is required');
  // A parameter sent without a value is one left out (RFC 6749 §3.2).
  const resource = form.get('resource') || null;
  if (resource !== null && !namesResource(settings, resource)) {
    return oauthError('invalid_target', `Tokens are only issued for ${settings.resource}`);
  }
  const access = newSecret('access');
  const refresh = newSecret('refresh');
  const accessExpires = new Date(now + ACCESS_TOKEN_SECONDS * 1_000);
  const refreshExpires = new Date(now + REFRESH_TOKEN_DAYS * 86_400_000);
  switch (form.get('grant_type')) {
    case 'authorization_code': {
      const code = form.get('code');
      const redirectUri = form.get('redirect_uri');
      const verifier = form.get('code_verifier') ?? '';
      if (!code || !redirectUri) return oauthError('invalid_request', 'code and redirect_uri are required');
      if (!PKCE_VERIFIER.test(verifier)) return oauthError('invalid_request', 'A PKCE code_verifier is required');
      const issued = await askForTokens(settings, service, form, clientId, now, (signatureChecked) => service.redeemAssistantCode({
        codeDigest: secretDigest(code), clientId, redirectUri, challenge: pkceChallenge(verifier), signatureChecked,
        accessDigest: secretDigest(access), accessExpires, refreshDigest: secretDigest(refresh), refreshExpires,
      }));
      if (issued instanceof Response) return issued;
      if (!issued) return oauthError('invalid_grant', 'The code is unknown, expired, already used, or not this client\'s');
      return tokenAnswer(access, accessExpires, refresh, issued.scopes);
    }
    case 'refresh_token': {
      const presented = form.get('refresh_token');
      if (!presented) return oauthError('invalid_request', 'refresh_token is required');
      const scope = form.get('scope')?.trim() || null;
      const scopes = scope === null ? undefined : [...new Set(scope.split(/\s+/))];
      if (scopes?.some((s) => !SCOPES.includes(s as Scope))) return oauthError('invalid_scope', 'Unsupported refresh scope');
      const issued = await askForTokens(settings, service, form, clientId, now, (signatureChecked) => service.refreshAssistantTokens({
        ...(scopes ? { scopes } : {}),
        refreshDigest: secretDigest(presented), clientId, accessDigest: secretDigest(access), accessExpires, signatureChecked,
        newRefreshDigest: secretDigest(refresh), refreshExpires,
      }));
      if (issued instanceof Response) return issued;
      if (issued === 'invalid_scope') return oauthError('invalid_scope', 'Scope exceeds the original grant');
      if (!issued) return oauthError('invalid_grant', 'The refresh token is unknown, expired or revoked');
      return tokenAnswer(access, accessExpires, issued.rotated ? refresh : null, issued.scopes);
    }
    default:
      return oauthError('unsupported_grant_type', 'Use authorization_code or refresh_token');
  }
}

/** Dynamic client registration (RFC 7591), for public clients: every client is given `none` as its auth method. */
export async function registerClient(service: SupabaseServiceClient, body: JsonObject, now = Date.now()): Promise<Response> {
  const uris = body.redirect_uris;
  if (!Array.isArray(uris) || !uris.length || uris.length > MOST_REDIRECT_URIS) {
    return oauthError('invalid_redirect_uri', `Give between 1 and ${MOST_REDIRECT_URIS} redirect_uris`);
  }
  for (const uri of uris) {
    const problem = typeof uri === 'string' ? redirectUriProblem(uri) : 'is not text';
    if (problem) return oauthError('invalid_redirect_uri', `A redirect URI ${problem}`);
  }
  const redirectUris = uris as string[];
  const client = {
    id: newClientId(),
    name: clientName(body.client_name) ?? redirectHost(redirectUris[0]!),
    uri: clientUri(body.client_uri),
    redirectUris,
  };
  await service.registerAssistantClient(client);
  return Response.json({
    client_id: client.id,
    client_id_issued_at: Math.floor(now / 1_000),
    client_name: client.name,
    ...(client.uri ? { client_uri: client.uri } : {}),
    redirect_uris: client.redirectUris,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
  }, { status: 201, headers: NO_STORE });
}

/** Token revocation (RFC 7009): always 200, whether the token was known or not. */
export async function revokeToken(service: SupabaseServiceClient, form: URLSearchParams): Promise<Response> {
  const token = form.get('token');
  if (!token) return oauthError('invalid_request', 'token is required');
  await service.revokeAssistantToken(secretDigest(token), form.get('client_id'));
  return new Response(null, { status: 200, headers: NO_STORE });
}
