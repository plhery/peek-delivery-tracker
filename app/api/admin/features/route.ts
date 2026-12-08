import { apiRoute, HttpError, json, readJsonObject, requireUser, validateAfresh, type ApiContext } from '../../../../src/server/api';
import { featureConfiguration, featurePatch, isInstanceAdmin, readInstanceFeatures, saveInstanceFeatures } from '../../../../src/server/instanceFeatures';

function requireAdmin(context: ApiContext) {
  const user = requireUser(context);
  const configuration = featureConfiguration();
  if (!configuration || !isInstanceAdmin(user.id)) throw new HttpError(403, 'Administrator access is required');
  return configuration;
}

export const GET = apiRoute(context => {
  const configuration = requireAdmin(context);
  return json(readInstanceFeatures(configuration.file));
}, { loadService: false });

export const PATCH = apiRoute(async context => {
  const configuration = requireAdmin(context);
  await validateAfresh(context, 'Authentication is required');
  const patch = featurePatch(await readJsonObject(context.request, 1024));
  if (!patch) throw new HttpError(400, 'Invalid feature flags');
  return json(saveInstanceFeatures(configuration.file, patch));
}, { loadService: false });
