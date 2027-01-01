import 'server-only';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { packedCarriers } from '../developers/site/packedCarriers';
import { CarriersPage } from '../developers/site/CarriersPage';
import { docsSections } from '../developers/site/docs';
import { DocsPage } from '../developers/site/DocsPage';
import { Landing } from '../developers/site/Landing';
import { SAMPLE_NUMBER } from '../developers/site/samples';
import { carrierInfo } from '../lib/carriers';
import type { CarrierId } from '../types';
import { appStoreRating } from './appStoreRating';
import { siteOrigin } from './requestOrigin';
import { shopCarriers } from './shopApi/carriers';
import { possibleCarriers } from './shopApi/parcel';
import { MOST_PARCELS_A_SHOP, shopApiMode, shopApiUrl } from './shopApi/settings';
import { siteName, siteSettings } from './siteSettings';

/*
 * The public pages on the tracking API for shops (docs/SHOP_API.md). They are in English, whatever the browser asks for, and
 * say so to nobody: no page, sitemap or search engine names them. Where the API is off they are the site's 404 page: the
 * proxy answers it, and reached anyway, each is still a 404.
 */

function metadata(title: string, description: string): Metadata {
  if (shopApiMode() === 'off') return {};
  return { title: `${title} — ${siteName()}`, description, robots: { index: false, follow: false } };
}

/** Waits for the request, and for the API to be on. */
async function opened(): Promise<void> {
  await connection();
  if (shopApiMode() === 'off') notFound();
}

export const shopLandingMetadata = (): Metadata => metadata(
  'Parcel tracking API for shops', 'Give Peek a tracking number. It follows the parcel and tells your server when something changes.',
);

/** How many carriers the API reads, counted down to the hundred: the figure stands while a few come and go. */
const carrierCount = () => (Math.floor(shopCarriers().length / 100) * 100).toLocaleString('en-GB');

export async function ShopLandingRoute() {
  await opened();
  const origin = await siteOrigin();
  return <Landing site={siteSettings()} api={shopApiUrl(origin)} home={origin} carriers={carrierCount()} rating={appStoreRating()} />;
}

export const shopDocsMetadata = (): Metadata => metadata('Tracking API docs', 'You send a tracking number. Peek calls your server when the parcel moves.');

const sectionsFor = (api: string) => docsSections({ api, carriers: possibleCarriers(SAMPLE_NUMBER), mostAMonth: MOST_PARCELS_A_SHOP });

export async function ShopDocsRoute() {
  await opened();
  const origin = await siteOrigin();
  const api = shopApiUrl(origin);
  return <DocsPage site={siteSettings()} api={api} home={origin} sections={sectionsFor(api)} />;
}

export const shopCarriersMetadata = (): Metadata => metadata('What each carrier needs', 'The carriers Peek’s tracking API reads, and what to send for each.');

/** The list is the same for every reader until the server starts anew. */
let packed: string | undefined;

export async function ShopCarriersRoute() {
  await opened();
  packed ??= packedCarriers(shopCarriers().map((carrier) => ({ ...carrier, color: carrierInfo(carrier.id as CarrierId).color })));
  const sections = sectionsFor(shopApiUrl(await siteOrigin())).map(({ id, title }) => ({ id, title }));
  return <CarriersPage site={siteSettings()} packed={packed} count={carrierCount()} sections={sections} />;
}
