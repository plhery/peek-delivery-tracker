import { apiRoute, HttpError, json, readJsonBody, requireService } from '../../../../src/server/api';
import { REREAD_RECIPIENT, rereadKeptMail } from '../../../../src/server/inboundEmail/reread';
import { inboundEmailConfigured, verifyInboundSignature } from '../../../../src/server/inboundEmail/settings';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * The maintainer's re-read of a kept email, `{"id": <kept id>, "apply": <boolean>}`, signed with the inbound secret
 * over the recipient `reread` (scripts/reread-kept-email.mjs, from inside the app's container). Answers what it read,
 * and what it added (reread.ts).
 */
export const POST = apiRoute(async (context) => {
  const settings = inboundEmailConfigured();
  if (!settings) throw new HttpError(404, 'Not found');
  const { raw, value } = await readJsonBody(context.request, 200);
  if (!verifyInboundSignature(settings.secret, context.request.headers.get('x-peek-signature'), REREAD_RECIPIENT, raw)) {
    throw new HttpError(401, 'Invalid signature');
  }
  const { id, apply } = value;
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1 || (apply !== undefined && typeof apply !== 'boolean')) {
    throw new HttpError(400, 'Expected {"id": <kept email id>, "apply": <boolean>}');
  }
  const report = await rereadKeptMail(requireService(context), settings, id, apply === true);
  if (!report) throw new HttpError(404, 'No kept email has that id');
  return json(report);
}, {
  authenticated: false,
  serviceRequired: true,
  // Only the maintainer posts here, from inside the container.
});
