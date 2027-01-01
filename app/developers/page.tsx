import type { Metadata } from 'next';
import { shopLandingMetadata, ShopLandingRoute } from '../../src/server/developerPages';

export async function generateMetadata(): Promise<Metadata> {
  return shopLandingMetadata();
}

/** What the tracking API for shops does and costs. */
export default function DevelopersPage() {
  return <ShopLandingRoute />;
}
