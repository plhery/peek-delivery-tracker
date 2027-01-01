import type { CSSProperties } from 'react';
import type { CarrierId } from 'universal-parcel-scraper';
import { CarrierTruck } from '../../components/CarrierMark';
import { carrierBrand } from '../../lib/carrierBrand';
import { carrierInfo } from '../../lib/carriers';

/** A carrier's truck on a tile of its own colours. */
export function TruckTile({ carrier, size }: { carrier: CarrierId; size: number }) {
  const info = carrierInfo(carrier);
  return <span className="dev-truck" style={{ ...carrierBrand(info).style, '--dev-truck': `${size}px` } as CSSProperties}><CarrierTruck carrier={info} /></span>;
}
