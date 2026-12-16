import type { Metadata } from 'next';
import { landingMetadata } from '../../src/server/landingMetadata';
import { LandingPage } from '../../src/server/LandingPage';

export async function generateMetadata(): Promise<Metadata> {
  return { ...await landingMetadata(), robots: { index: false, follow: false } };
}

/**
 * A link to a number, `/track#<number>`. The page is the one at `/`: it takes the number from the address's `#`, which
 * the server never sees, puts it in the front door's field or the deliveries' Add, and moves to `/`.
 */
export default function TrackPage() {
  return <LandingPage />;
}
