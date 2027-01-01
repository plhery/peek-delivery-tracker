import type { CSSProperties } from 'react';
import { CarrierMark } from '../../components/CarrierMark';
import type { CarrierInfo } from '../../lib/carriers';
import { carrierBrand } from '../../lib/carrierBrand';

/** Each truck rides a little unevenly, as on a road: four rhythms, none in step with its neighbour. */
const RHYTHMS = [.7, .83, .96, 1.09];

/** A carrier's truck and name on the ribbon's road, at its place in the line. */
export function RibbonTruck({ carrier, index }: { carrier: Pick<CarrierInfo, 'id' | 'name' | 'color'>; index: number }) {
  return <span className="door-ribbon__truck" style={{
    ...carrierBrand(carrier).style,
    animationDuration: `${RHYTHMS[index % RHYTHMS.length]}s`,
    animationDelay: `${(index * .17 % 1).toFixed(2)}s`,
  } as CSSProperties}><CarrierMark carrier={carrier} /></span>;
}
