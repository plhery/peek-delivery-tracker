import { apiRoute, HttpError, json, readJsonObject, requireService, type RouteParameters } from '../../../../../../src/server/api';
import { isParcelLinkId, ownerKeyHash, PARCEL_UNAVAILABLE, parcelAlerts, publicParcelResponse } from '../../../../../../src/server/publicParcels';
import { openShopImport } from '../../../../../../src/server/shopImport/access';
import { checkedShopReading, checkShopNumber } from '../../../../../../src/server/shopImport/routes';
import { clientInputs } from '../../../../../../src/server/suggestedInputs';
import type { ApiPublicParcelResponse } from '../../../../../../src/generated/apiContract';

interface LinkParameters extends RouteParameters {
  linkId: string;
}

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * What a guest's phone read on the shop's page for a parcel it imported from that shop, through the parcel's link and
 * for the holder of its owner key alone (`X-Parcel-Key`): stored as an account's reading is
 * (POST /api/packages/{id}/shop-reading), on the link's own parcel. A parcel only the phone follows takes the updates as
 * its scans and summary, one the server follows from Amazon's share link shows them among its rows and is checked at
 * once with the carrier's number the page shows, and one its carrier follows takes none (409). Any of them takes what the
 * shop's orders page says of its return. Any other link, or a wrong key, is unavailable (404). Answers the parcel as its
 * owner sees it.
 */
export const POST = apiRoute<LinkParameters>(async (context) => {
  const settings = openShopImport();
  const { linkId } = await context.route.params;
  const keyHash = ownerKeyHash(context.request.headers.get('x-parcel-key'));
  const body = await readJsonObject(context.request);
  const service = requireService(context);
  const found = isParcelLinkId(linkId) && keyHash ? await service.publicParcel(linkId, keyHash, false) : null;
  const parcel = found && found !== 'stopped' && found.link.owner === true && found.package.one_off === true ? found.package : null;
  let reading;
  try {
    reading = checkedShopReading(context.request, parcel, settings, body, 'guest');
  } catch (error) {
    // One answer for every link that cannot take a reading, as for every link that cannot be shown.
    if (error instanceof HttpError && error.status === 404) return json(PARCEL_UNAVAILABLE, 404);
    throw error;
  }
  if (reading.write && !await service.applyLinkShopReading(linkId, keyHash!, reading.site, reading.write)) {
    reading.count('not_found');
    return json(PARCEL_UNAVAILABLE, 404);
  }
  reading.count('stored');
  if (reading.number) await checkShopNumber(service, String(parcel!.id), null);
  const saved = await service.publicParcel(linkId, keyHash, false);
  if (!saved || saved === 'stopped') return json(PARCEL_UNAVAILABLE, 404);
  return json(publicParcelResponse(saved, parcelAlerts(service), { inputs: clientInputs(context.request) }) satisfies ApiPublicParcelResponse);
}, {
  authenticated: false,
  serviceRequired: true,
  capability: true,
  publicRateLimit: { limit: 30, window: 60, bucket: 'public-shop-reading' },
});
