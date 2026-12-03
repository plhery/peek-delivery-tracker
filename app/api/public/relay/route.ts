import { apiRoute, HttpError, json, readJsonObject, requireService } from '../../../../src/server/api';
import { pushServices } from '../../../../src/server/push';
import { LONGEST_HANDLE, relayKey, relayOrigin, sealHandle } from '../../../../src/server/pushRelay';
import { pushRelayDevice } from '../../../../src/server/validation';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Gives an app set to another server a Web Push endpoint that reaches it through this server's APNs or FCM
 * (`pushRelay.ts`). The app hands that server the endpoint as a UnifiedPush device. Nothing is stored.
 */
export const POST = apiRoute(async (context) => {
  const target = pushRelayDevice(await readJsonObject(context.request));
  const push = pushServices(requireService(context));
  const key = relayKey(target.transport);
  if (!key || !(target.transport === 'apns' ? push.native : push.fcm)) {
    throw new HttpError(503, 'This server relays no alerts to that app');
  }
  const handle = sealHandle(target, key);
  if (handle.length > LONGEST_HANDLE) throw new HttpError(400, 'Send a valid FCM registration token');
  return json({ endpoint: `${relayOrigin(context.request)}/api/public/relay/${handle}` });
}, {
  authenticated: false, serviceRequired: true, capability: true,
  publicRateLimit: { limit: 30, window: 3_600, bucket: 'public-push-relay', site: true },
});
