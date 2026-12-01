import type { Metadata } from 'next';
import { carrierIndexMetadata, CarrierIndexRoute } from '../../../src/server/carrierPages';

export async function generateMetadata(): Promise<Metadata> {
  return carrierIndexMetadata('uk');
}

/** The carriers with a page in Ukrainian, for anyone, whatever language the browser prefers. English is at `/carriers`. */
export default function UkrainianCarriersPage() {
  return <CarrierIndexRoute locale="uk" />;
}
