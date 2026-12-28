import { apiRoute, json, readJsonObject, requireService } from '../../../../../src/server/api';
import { nativePushDevice } from '../../../../../src/server/validation';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Takes a phone off the notifications of whichever account it was left on: one that signed out while the server could
 * not be reached has no sign-in to say so with later. Knowing the device token is the right to: only the phone and the
 * server have it. The alerts the phone holds on parcel links stay, except on parcels that are in that account since, and
 * the answer is the same when no account had it.
 */
export const DELETE = apiRoute(async (context) => {
  const { token, transport } = nativePushDevice(await readJsonObject(context.request), false);
  await requireService(context).forgetNativePushDevice(token, transport);
  return json({ ok: true });
}, {
  authenticated: false, serviceRequired: true, capability: true,
  publicRateLimit: { limit: 20, window: 60, bucket: 'public-push-devices' },
});
