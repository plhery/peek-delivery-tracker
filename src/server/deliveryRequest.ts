import 'server-only';

import { DateTime } from 'luxon';
import { CARRIER_DEFINITIONS, isAddressProblem, isRequestAnswered } from 'universal-parcel-scraper';
import { inChinaAlone } from '../lib/carrierAnswers';
import { deliveringCarrierId, displayedCarrierId } from '../lib/carriers';
import { currentEvent, isFinal, sortEventsDesc, withRelays } from '../lib/stages';
import type { ApiDeliveryRequest, ApiPackageRow } from '../generated/apiContract';
import { toParcel } from '../store/apiRepo';
import type { CarrierId, ParcelWithEvents, TrackingEvent } from '../types';
import { returnState } from './returnState';
import { isRecord, type JsonObject } from './types';

/**
 * The carriers that take a right address from the recipient, each with the page that says so: a page of the carrier's
 * own that names no parcel. Every carrier here and in the two lists below was read at its own pages.
 */
const RECIPIENT_CORRECTS: Partial<Record<CarrierId, string>> = {
  'la-poste': 'https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete',
  'correos-express': 'https://www.correosexpress.es/es/atencion-al-cliente/seguimiento-envio/gestiona-tu-entrega',
  'correos-spain': 'https://www.correos.es/es/es/particulares/recibir/esperando-la-entrega/quiero-modificar-la-entrega',
  ecoscooting: 'https://www.ecoscooting.com/atencionCliente',
  'hermes-de': 'https://www.myhermes.de/service/fragen/empfangen/warum-kann-meine-sendung-nicht-zugestellt-werden.html',
  'gofo-it': 'https://www.gofo.com/it/contact-us/',
  'gofo-fr': 'https://www.gofo.com/fr/contact-us/',
  speedx: 'https://speedx.io/customer-service-and-support/',
  uniuni: 'https://www.uniuni.com/faqs/',
  'ctt-express': 'https://www.cttexpress.com/envios/incidencias',
  intelcom: 'https://dragonflyshipping.ca/en/faq/there-was-a-mistake-in-the-delivery-address/',
};

/**
 * The carriers that take it from the sender alone. DPD Germany leaves the recipient no choice once an address has failed,
 * and Poste Italiane asks the sender, who has three working days, and keeps such parcels out of the recipient's own page.
 */
const SENDER_CORRECTS: ReadonlySet<CarrierId> = new Set<CarrierId>([
  'dhl', 'austrian-post', 'dhl-ecommerce-nl', 'royal-mail', 'j-and-t-uk', 'posti', 'tipsa', 'mrw', 'usps', 'canada-post', 'speedpak', 'andreani',
  'dpd-de', 'poste-italiane',
]);

/**
 * The carriers that point to their customer service for it, or take a new address on a page of their own, without
 * promising a correction. The apps link the help page of any other.
 */
const CONTACT_PAGES: Partial<Record<CarrierId, string>> = {
  gofo: 'https://www.gofo.com/us/customer-service',
  'gofo-ca': 'https://www.gofo.com/ca/customer-service',
  'j-and-t-au': 'https://www.jtexpress.au/get-help',
  skypostal: 'https://www.skypostal.com/support/',
  sending: 'https://www.sending.es/formulario-contacto/cambio-direccion-datos/',
  'dpd-pl': 'https://www.dpd.com/pl/pl/odbieram-paczke/',
};

/** Lines that only pass on what the carrier delivering the parcel says: nobody to write to about an address. */
const PASSES_ON: ReadonlySet<CarrierId> = new Set<CarrierId>(['js-express', 'yanwen', 'shouwu', 'aliexpress', 'four-px']);

/** The carriers whose page serves the parcels of their own country alone: abroad, another carrier has it, or another site. */
const AT_HOME: Partial<Record<CarrierId, readonly string[]>> = {
  'la-poste': ['FR', 'BL', 'GF', 'GP', 'MC', 'MF', 'MQ', 'NC', 'PF', 'PM', 'RE', 'WF', 'YT'],
  'correos-spain': ['ES'],
  'ctt-express': ['ES'],
  intelcom: ['CA'],
};

/**
 * How long a carrier takes the right address after it told of the wrong one, in days but Sundays on its own clock, before
 * it sends the parcel back: La Poste until midnight of the same day.
 */
const TAKES_IT_FOR: Partial<Record<CarrierId, { days: number; zone: string }>> = {
  'la-poste': { days: 0, zone: 'Europe/Paris' },
  ecoscooting: { days: 3, zone: 'Europe/Madrid' },
  'hermes-de': { days: 7, zone: 'Europe/Berlin' },
};

/** After so long without a scan, no carrier is known to wait for the answer still. */
const LONG_QUIET_MS = 21 * 86_400_000;

/** How long the scans of the round that failed can still follow it: back at the depot, held there. */
const SAME_ROUND_MS = 86_400_000;

/** The common scans that say the parcel left the place they were made at, or has a new round: the carrier moved on. */
const MOVED_ON: ReadonlySet<string> = new Set([
  'delivery_in_preparation', 'delivery_next_working_day', 'delivery_scheduled', 'departed_facility', 'departed_sorting_center',
  'driver_assigned', 'handed_to_local_carrier', 'loaded_on_vehicle', 'on_the_way', 'to_next_facility',
]);

/** The common scans that say the carrier has an answer: another address, another day, another place to deliver to. */
const ANSWERS: ReadonlySet<string> = new Set([
  'delivery_address_changed', 'delivery_preference_set', 'other_pickup_point', 'redelivery_booked', 'redirected_to_locker',
  'redirected_to_pickup_point',
]);

const place = (scan: TrackingEvent) => scan.location?.normalize('NFKC').trim().toLowerCase() ?? '';

/**
 * Whether a scan after the one that asks (`asking`) leaves the parcel waiting for the answer: another word on the round
 * that failed, within a day of it, or a scan where the parcel already was that doesn't say it left. Any other scan says
 * that the carrier moved on: a new round, a scan somewhere else, a pickup point, a delivery.
 */
function stillWaits(later: TrackingEvent, asking: TrackingEvent): boolean {
  if (later.stage === 'in_transit' && later.template && MOVED_ON.has(later.template.id)) return false;
  const failed = later.stage === 'failed_attempt' || later.stage === 'exception';
  if (failed && Date.parse(later.occurredAt) - Date.parse(asking.occurredAt) < SAME_ROUND_MS) return true;
  return ['exception', 'in_transit', 'accepted', 'registered'].includes(later.stage) && place(asking) !== '' && place(later) === place(asking);
}

type Asked = ApiDeliveryRequest['kind'] | 'answered' | 'returning';

/** What a scan's words ask of the recipient, or that they answered, or that the parcel goes back. */
function asked(scan: JsonObject): Asked | null {
  const words = typeof scan.description === 'string' ? scan.description : null;
  if (returnState(scan) === 'under_way') return 'returning';
  return isRequestAnswered(words) ? 'answered' : isAddressProblem(words) ? 'address' : null;
}

/** The scan that asks, while the parcel waits for the answer, among the scans the apps list. */
function askingScan(events: readonly TrackingEvent[], says: ReadonlyMap<string, Asked>): TrackingEvent | null {
  const { listed, relays } = withRelays(events.filter((event) => event.stage !== 'pending'));
  // A carrier can list a return under the failure of its own minute.
  const returnedAt = new Set(events.filter((event) => says.get(event.id) === 'returning').map((event) => Date.parse(event.occurredAt)));
  const later: TrackingEvent[] = [];
  for (const scan of sortEventsDesc(listed)) {
    const rows = [scan, ...relays.get(scan.id) ?? []];
    const words = rows.map((row) => says.get(row.id));
    if (words.includes('answered') || words.includes('returning')) return null;
    if (words.includes('address')) {
      return !isFinal(scan.stage) && !returnedAt.has(Date.parse(scan.occurredAt)) && later.every((newer) => stillWaits(newer, scan)) ? scan : null;
    }
    if (rows.some((row) => row.template && ANSWERS.has(row.template.id))) return null;
    later.push(scan);
  }
  return null;
}

/**
 * GLS has a company of its own in each country, and the one a parcel is bound for delivers it, while the one that took it
 * in goes on tracking it: GLS Germany's help page serves nobody whose parcel GLS Spain holds. A company can serve a
 * neighbour too, as GLS Spain does Portugal and Andorra. None for a country whose GLS is in no catalog.
 */
function glsOf(country: string): CarrierId | null {
  return GLS_COMPANIES.find((id) => (CARRIER_DEFINITIONS[id].countries as readonly string[] | undefined)?.includes(country)) ?? null;
}
const GLS_COMPANIES = (Object.keys(CARRIER_DEFINITIONS) as CarrierId[]).filter((id) => id.startsWith('gls-'));

/** Who delivers the parcel, for its reader to turn to: none for a line that only sends it off or passes scans on. */
function carrierToAsk(parcel: ParcelWithEvents): CarrierId | null {
  const carrier = deliveringCarrierId(parcel) ?? displayedCarrierId(parcel);
  const destination = parcel.destinationCountry;
  if (carrier.startsWith('gls-') && destination) return glsOf(destination);
  const abroad = !!destination && destination !== 'CN';
  return carrier === 'unknown' || PASSES_ON.has(carrier) || (abroad && inChinaAlone(carrier)) ? null : carrier;
}

/** The last moment a carrier takes the right address, where its own page gives one. */
function lastMoment(scan: TrackingEvent, carrier: CarrierId): DateTime | null {
  const limit = TAKES_IT_FOR[carrier];
  if (!limit) return null;
  let day = DateTime.fromISO(scan.occurredAt, { zone: limit.zone }).endOf('day');
  for (let left = limit.days; left > 0; left -= day.weekday === 7 ? 0 : 1) day = day.plus({ days: 1 });
  return day;
}

/** Who can give the carrier the right address, and where: `quietFor` is how long the parcel has had no scan. */
function addressAnswer(
  scan: TrackingEvent, carrier: CarrierId | null, destination: string | undefined, quietFor: number, now: number,
): Omit<ApiDeliveryRequest, 'kind' | 'scan'> {
  if (!carrier) return { who: 'contact' };
  if (SENDER_CORRECTS.has(carrier)) return { who: 'sender', carrier };
  const url = RECIPIENT_CORRECTS[carrier];
  const abroad = Boolean(destination && AT_HOME[carrier] && !AT_HOME[carrier].includes(destination));
  const last = lastMoment(scan, carrier);
  if (url && !abroad && quietFor < LONG_QUIET_MS && (!last || now <= last.toMillis())) {
    // The apps read `until` as midnight tonight.
    return { who: 'recipient', carrier, url, ...last && TAKES_IT_FOR[carrier]?.days === 0 ? { until: last.toUTC().toISO()! } : {} };
  }
  return { who: 'contact', carrier, ...CONTACT_PAGES[carrier] ? { url: CONTACT_PAGES[carrier] } : {} };
}

/**
 * What the carrier delivering the parcel waits for before it can deliver it (`delivery_request`), read over the scans the
 * apps list (`served`, the row as withEventPlaces serves it) and the words of their stored rows (`shown`): the right
 * address, with who can give it. None for a parcel that is archived, delivered or on its way back, nor once the carrier
 * has its answer.
 */
export function deliveryRequest(row: JsonObject, served: JsonObject, shown: readonly JsonObject[], now = Date.now()): ApiDeliveryRequest | null {
  if (row.archived_at || !Array.isArray(served.tracking_events)) return null;
  const says = new Map(shown.flatMap((scan) => {
    const said = asked(scan);
    return said ? [[String(scan.id), said] as const] : [];
  }));
  if (![...says.values()].includes('address')) return null;
  const parcel = toParcel({ ...served, tracking_events: served.tracking_events.filter(isRecord) } as unknown as ApiPackageRow);
  const current = currentEvent(parcel.events, parcel.returnHeld);
  if (!current || isFinal(current.stage)) return null;
  const asking = askingScan(parcel.events, says);
  if (!asking) return null;
  return { kind: 'address', scan: asking.id, ...addressAnswer(asking, carrierToAsk(parcel), parcel.destinationCountry, now - Date.parse(current.occurredAt), now) };
}
