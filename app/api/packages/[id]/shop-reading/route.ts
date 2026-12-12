import {
  apiRoute,
  HttpError,
  json,
  parseUuid,
  readJsonObject,
  requireService,
  requireUser,
  requireUserClient,
  type RouteParameters,
} from '../../../../../src/server/api';
import { recordShopImportReading } from '../../../../../src/server/metrics';
import { openShopImport } from '../../../../../src/server/shopImport/access';
import { keptShopUpdates, readShopReading, shopEventRows } from '../../../../../src/server/shopImport/readings';
import { shopFollow } from '../../../../../src/server/shopImport/served';
import { shopSiteEnabled, siteShop } from '../../../../../src/server/shopImport/rules';
import { SupabaseError } from '../../../../../src/server/supabase';
import { clientInputs } from '../../../../../src/server/suggestedInputs';
import { servedOwnParcel } from '../../../../../src/server/usualPlace';

interface PackageParameters extends RouteParameters {
  id: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * What the phone read on the shop's page for a parcel it added from that shop (shopImport/readings.ts): the status,
 * the expected day and the updates list, with times and places. A parcel only the phone follows takes them as its
 * scans and summary; one the server follows from a link keeps its own summary and shows the updates among its rows; one
 * its carrier follows takes none (409). Answers the parcel as served.
 */
export const POST = apiRoute<PackageParameters>(async (context) => {
  const user = requireUser(context);
  const settings = openShopImport(user);
  const { id } = await context.route.params;
  const packageId = parseUuid(id, 'package id');
  const body = await readJsonObject(context.request);
  const client = requireUserClient(context);
  const parcel = await client.getPackage(packageId);
  const site = typeof parcel?.shop_site === 'string' ? parcel.shop_site : null;
  const rules = site ? siteShop(site) : null;
  if (!parcel || !site || !rules) {
    recordShopImportReading(rules?.shop ?? 'unknown', site ?? 'unknown', 'unknown', 'not_found');
    throw new HttpError(404, 'Package not found');
  }
  const follow = shopFollow(parcel);
  if (follow === 'carrier') {
    recordShopImportReading(rules.shop, site, follow, 'carrier');
    throw new HttpError(409, 'Its carrier tells this parcel\'s updates');
  }
  if (!shopSiteEnabled(settings, rules.shop, site)) {
    recordShopImportReading(rules.shop, site, follow, 'paused');
    throw new HttpError(409, 'Import from that site is paused', undefined, { code: 'shop_paused' });
  }
  const reading = readShopReading(body, rules, site);
  const stored = await requireService(context).applyShopReading(user.id, packageId, site, follow === 'phone' ? {
    readAt: reading.readAt,
    values: {
      ...reading.stage ? { current_stage: reading.stage } : {},
      ...reading.statusText ? { last_status_text: reading.statusText } : {},
      ...reading.expectedDelivery !== undefined ? { expected_delivery: reading.expectedDelivery } : {},
    },
    events: shopEventRows(reading),
    updates: null,
  } : { readAt: reading.readAt, values: {}, events: [], updates: keptShopUpdates(reading, parcel.shop_updates) as unknown as Array<Record<string, string>> });
  if (!stored) {
    recordShopImportReading(rules.shop, site, follow, 'not_found');
    throw new HttpError(404, 'Package not found');
  }
  recordShopImportReading(rules.shop, site, follow, 'stored');
  const saved = await client.getPackage(packageId);
  if (!saved) throw new SupabaseError('The package could not be reloaded');
  return json({ package: await servedOwnParcel(client, saved, clientInputs(context.request)) });
}, { serviceRequired: true });
