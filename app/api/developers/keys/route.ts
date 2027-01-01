import { apiRoute, HttpError, json, readJsonObject, requireRecentSignIn } from '../../../../src/server/api';
import { answeringRefusals, makeKey, ownShop } from '../../../../src/server/shopApi/account';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Makes a key, `{"mode": "live"}` or `"test"`. A live one is shown this once and outlasts the session, so it needs a sign-in from the last ten minutes. */
export const POST = apiRoute(async (context) => answeringRefusals(async () => {
  const { store, customer } = await ownShop(context);
  const { mode } = await readJsonObject(context.request);
  if (mode !== 'live' && mode !== 'test') throw new HttpError(400, 'mode must be live or test');
  if (mode === 'live') await requireRecentSignIn(context, 'Sign in again to make a live key');
  return json(await makeKey(store, customer.id, mode), 201);
}), { serviceRequired: true });
