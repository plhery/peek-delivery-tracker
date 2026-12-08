import { apiRoute, json } from '../../../../src/server/api';
import { DEFAULT_INSTANCE_FEATURES } from '../../../../src/lib/instanceFeatures';
import { featureConfiguration, readInstanceFeatures } from '../../../../src/server/instanceFeatures';

/** Public presentation flags only; no account IDs or filesystem paths. */
export const GET = apiRoute(() => {
  const configuration = featureConfiguration();
  return json(configuration ? readInstanceFeatures(configuration.file) : DEFAULT_INSTANCE_FEATURES);
}, { authenticated: false, loadService: false, quiet: true, publicRateLimit: { limit: 120, window: 60 } });
