import { apiRoute, clientIp, HttpError, json, readJsonBody, requireService } from '../../../../src/server/api';
import { detectCarrier } from '../../../../src/server/carrierDetection';
import { verifyLookupRequest } from '../../../../src/server/lookupVerification';
import { recordPublicDetection } from '../../../../src/server/metrics';
import { claimDetection, secondsUntilUtcMidnight } from '../../../../src/server/publicParcels';
import { lookupCountry, withLookupCountry } from '../../../../src/server/lookupCountry';
import { clientInputs, detectionWithInputs } from '../../../../src/server/suggestedInputs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * The front door detects the carrier before anyone signs in. A number whose
 * shape names its carrier is answered at once. Asking carriers about one is
 * counted against the day's allowances first, the client's and everyone's:
 * past them the answer is a refusal, and the lookup works without it.
 */
export const POST = apiRoute(async (context) => {
  const { raw, value: body } = await readJsonBody(context.request);
  const country = lookupCountry(context.request, body.lookupCountryHint);
  const answer = await detectCarrier(body, async () => {
    const verified = await verifyLookupRequest(context.request, requireService(context), raw,
      typeof body.trackingNumber === 'string' ? body.trackingNumber : undefined);
    const now = new Date();
    const allowance = await claimDetection(requireService(context), clientIp(context.request), now, verified);
    if (!allowance.allowed) {
      recordPublicDetection(allowance.scope === 'global' ? 'limited_global' : 'limited_daily');
      throw new HttpError(429, 'No carrier checks are left for today.', { 'Retry-After': String(secondsUntilUtcMidnight(now)) });
    }
    recordPublicDetection('asked');
  }, context.request.signal, requireService(context), country);
  return json(withLookupCountry(detectionWithInputs(answer, clientInputs(context.request)), country));
}, {
  authenticated: false,
  capability: true,
  publicRateLimit: { limit: 20, window: 60, onLimited: () => recordPublicDetection('limited_burst') },
});
