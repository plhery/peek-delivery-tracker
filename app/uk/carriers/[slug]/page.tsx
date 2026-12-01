import type { Metadata } from 'next';
import { carrierMetadata, CarrierRoute } from '../../../../src/server/carrierPages';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return carrierMetadata('uk', (await params).slug);
}

/**
 * A carrier's page in Ukrainian, for anyone, whatever language the browser prefers. Any other slug, and a
 * carrier not written in Ukrainian, is the site's 404.
 */
export default async function UkrainianCarrierPage({ params }: { params: Promise<{ slug: string }> }) {
  return <CarrierRoute locale="uk" slug={(await params).slug} />;
}
