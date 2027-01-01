import type { Metadata } from 'next';
import { shopCarriersMetadata, ShopCarriersRoute } from '../../../src/server/developerPages';

export async function generateMetadata(): Promise<Metadata> {
  return shopCarriersMetadata();
}

/** The carriers the tracking API reads, and what to send for each. */
export default function CarriersPage() {
  return <ShopCarriersRoute />;
}
