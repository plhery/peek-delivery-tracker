import { apiRoute, json, parseUuid, readJsonObject, requireService } from '../../../../../src/server/api';
import type { ApiLeavePushSubscriptionResponse } from '../../../../../src/generated/apiContract';
import { pushEndpoint } from '../../../../../src/server/validation';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Takes a browser off the notifications of an account that is no longer signed in there: its sign-in expired, or another
 * account's replaced it, so it has none to say so with. Knowing the subscription's address is the right to: only the
 * browser and the server have it.
 */
export const DELETE = apiRoute(async (context) => {
  const body = await readJsonObject(context.request);
  const had = await requireService(context)
    .leavePushSubscription(parseUuid(String(body.userId), 'account'), pushEndpoint(body.endpoint), body.replaced === true);
  return json({ had } satisfies ApiLeavePushSubscriptionResponse);
}, {
  authenticated: false, serviceRequired: true, capability: true,
  publicRateLimit: { limit: 20, window: 60, bucket: 'public-push-subscriptions' },
});
