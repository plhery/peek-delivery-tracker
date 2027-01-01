import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { CarrierMark } from '../../components/CarrierMark';
import { ProgressTrack } from '../../components/ProgressTrack';
import { carrierInfo, isCatalogCarrier } from '../../lib/carriers';
import type { Stage } from '../../types';
import type { RouteScan } from '../types';
import { carrierStyle } from './pieces';

// The map's drawing and the world's outlines, for a parcel with a place to show.
const ParcelMap = dynamic(() => import('./ParcelMap'), { ssr: false });

/** A parcel as Peek shows it to its readers: its carrier, its way on the map, and where it stands. */
export function JourneyCard({ carrier, status, title, about, route, whole = route, bad = false, large = false, children }: {
  carrier: string | null; status: Stage; title: string; about: string;
  route: readonly RouteScan[];
  /** Where it went in the end, when an earlier step of it shows. */
  whole?: readonly RouteScan[];
  /** Its carrier waits for something. */
  bad?: boolean;
  large?: boolean;
  children?: ReactNode;
}) {
  const known = carrier && isCatalogCarrier(carrier) ? carrierInfo(carrier) : null;
  return <div className={`shop-journey${large ? ' shop-journey--large' : ''}`} style={carrierStyle(carrier)}>
    {known && <div className="shop-journey__carrier"><CarrierMark carrier={known} /></div>}
    {route.length > 0 && <div className="shop-journey__map"><ParcelMap route={route} whole={whole} /></div>}
    <div className="shop-journey__text">
      <div aria-live="polite"><strong className={bad ? 'shop-bad' : undefined}>{title}</strong>{about && <span>{about}</span>}</div>
      {children}
      <ProgressTrack stage={status} />
    </div>
  </div>;
}
