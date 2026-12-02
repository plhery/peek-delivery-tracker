import { siteAuthConfig } from '../../../../src/auth/siteAuth';
import { apiRoute, json } from '../../../../src/server/api';
import { instanceDescription } from '../../../../src/server/instance';
import { pushServices } from '../../../../src/server/push';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** What an app set to this server reads before it signs in: the API version, sign-in and the apps it sends alerts to. */
export const GET = apiRoute(async (context) => json(instanceDescription(
  siteAuthConfig,
  context.service ? pushServices(context.service) : null,
)), { authenticated: false, publicRateLimit: { limit: 60, window: 60, bucket: 'public-instance' } });
