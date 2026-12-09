import 'server-only';

import type { NextRequest } from 'next/server';
import { apiRoute, HttpError, requireService, type ApiContext, type RouteContext, type RouteParameters } from '../api';
import { recordAssistantToolCall } from '../metrics';
import type { SupabaseServiceClient } from '../supabase';
import { tokenOwner } from './mcp';
import { assistantsConfigured, type Scope } from './settings';
import type { AssistantCaller } from './tools';

type Route<Parameters extends RouteParameters> = (request: NextRequest, route: RouteContext<Parameters>) => Promise<Response>;

/** Peek's own tokens (settings.ts): an assistant's access token, or a personal token. A session's never starts so. */
const PEEK_TOKEN = /^Bearer\s+peek_(?:at|pat)_/i;

/** Whether a request carries one of Peek's own tokens rather than the app's session. */
export function carriesPeekToken(request: Request): boolean {
  return PEEK_TOKEN.test(request.headers.get('authorization') ?? '');
}

/**
 * A route that a Peek token reaches as well as the app's session, as a script or an integration calls it: a request
 * with a Peek token is answered by `byToken` for the account behind the token (tokenOwner, with the allowance of its
 * grant `/mcp` shares) once the token holds `scope`, and counted as `name` by the kind of assistant and how it ended,
 * as `GET /api/parcels` is; any other request goes to the session's route. Without assistants, a Peek token is unknown.
 */
export function withPeekToken<Parameters extends RouteParameters>(
  bySession: Route<Parameters>,
  { scope, name }: { scope: Scope; name: string },
  byToken: (context: ApiContext<Parameters>, service: SupabaseServiceClient, caller: AssistantCaller) => Promise<Response>,
): Route<Parameters> {
  const tokenRoute = apiRoute<Parameters>(async (context) => {
    const settings = assistantsConfigured();
    if (!settings) throw new HttpError(401, 'The token is unknown, expired or revoked');
    const service = requireService(context);
    const owner = await tokenOwner(settings, service, context.request, context.token);
    if (owner instanceof Response) return owner;
    if (!owner.scopes.includes(scope)) {
      recordAssistantToolCall(owner.assistant, name, 'scope');
      return Response.json({ error: `The token may not ${scope === 'parcels:read' ? 'read' : 'add'} parcels` }, {
        status: 403,
        headers: { 'WWW-Authenticate': `Bearer error="insufficient_scope", scope="${scope}"` },
      });
    }
    let outcome: 'ok' | 'refused' | 'failed' = 'failed';
    try {
      const response = await byToken(context, service, {
        userId: owner.userId, grantId: owner.grantId, scopes: owner.scopes, assistant: owner.assistant,
      });
      outcome = response.ok ? 'ok' : 'refused';
      return response;
    } catch (error) {
      if (error instanceof HttpError && error.status < 500) outcome = 'refused';
      throw error;
    } finally {
      recordAssistantToolCall(owner.assistant, name, outcome);
    }
  }, { authenticated: false, serviceRequired: true, capability: true });
  return (request, route) => (carriesPeekToken(request) ? tokenRoute(request, route) : bySession(request, route));
}
