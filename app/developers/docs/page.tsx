import type { Metadata } from 'next';
import { shopDocsMetadata, ShopDocsRoute } from '../../../src/server/developerPages';

export async function generateMetadata(): Promise<Metadata> {
  return shopDocsMetadata();
}

/** How a shop uses the tracking API, from its first parcel on. */
export default function DocsPage() {
  return <ShopDocsRoute />;
}
