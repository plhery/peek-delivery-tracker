import type { CarrierId } from 'universal-parcel-scraper';
import { TruckTile } from './trucks';

/** What carriers write for one and the same moment. */
const SAYINGS: readonly { carrier: CarrierId; words: string; language: string }[] = [
  { carrier: 'dhl', words: 'Die Sendung wurde in das Zustellfahrzeug geladen', language: 'de' },
  { carrier: 'chronopost', words: 'Colis en cours de livraison', language: 'fr' },
  { carrier: 'poste-italiane', words: 'In consegna', language: 'it' },
  { carrier: 'inpost', words: 'Przekazano do doręczenia', language: 'pl' },
  { carrier: 'postnord', words: 'The delivery of the shipment item is in progress.', language: 'en' },
  { carrier: 'ups', words: 'Out For Delivery Today', language: 'en' },
];
/** A row's height, which the lines on their way to the status follow. */
const ROW = 56;
const MIDDLE = SAYINGS.length * ROW / 2;

/** Six carriers' words running into the one status a shop gets. */
export function OneStatus() {
  return <div className="dev-words">
    <ul>
      {SAYINGS.map(({ carrier, words, language }) => <li key={carrier} style={{ minHeight: ROW }}><TruckTile carrier={carrier} size={40} /><span lang={language}>{words}</span></li>)}
    </ul>
    <svg viewBox={`0 0 150 ${2 * MIDDLE}`} width={150} height={2 * MIDDLE} fill="none" aria-hidden="true">
      {SAYINGS.map(({ carrier }, index) => <path key={carrier} d={`M0 ${(index + .5) * ROW}C80 ${(index + .5) * ROW} 70 ${MIDDLE} 148 ${MIDDLE}`} />)}
    </svg>
    <code>out_for_delivery</code>
  </div>;
}
