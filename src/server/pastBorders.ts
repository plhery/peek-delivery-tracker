import 'server-only';

import { destinationOf } from './privateDetails';
import { listedScans } from './returnInProgress';
import type { JsonObject } from './types';

/** The common scans that still have a flight or customs before the parcel, wherever they were made. */
const BORDER_AHEAD: ReadonlySet<string> = new Set([
  'to_airport', 'arrived_origin_airport', 'security_check', 'awaiting_flight', 'flight_booked', 'handed_to_airline', 'flight_documents_received',
  'flight_delayed', 'flight_departed', 'flight_landed', 'arrived_transit_airport', 'departed_transit_airport', 'arrived_destination_airport',
  'awaiting_terminal_pickup', 'collected_from_terminal', 'awaiting_departure', 'leaving_origin_country', 'departed_origin_country',
  'arrived_transit_country', 'leaving_transit_country', 'departed_transit_country', 'to_destination_country', 'arrived_destination_country',
  'international_not_received', 'held_at_exchange_office', 'arrived_border', 'export_customs', 'export_customs_started', 'export_customs_cleared',
  'import_customs_started', 'in_customs', 'customs_warehouse', 'customs_data_sent', 'customs_preparing', 'customs_inspection',
  'customs_document_check', 'customs_documents_missing', 'customs_delayed', 'customs_status_updated', 'duties_due',
]);
/** The common scans of a label, which can name where the parcel goes before it left. */
const LABEL: ReadonlySet<string> = new Set([
  'shipment_info_received', 'awaiting_delivery_company', 'shipment_data_received', 'order_confirmed', 'shipment_data_updated', 'tracking_number_changed',
  'label_created', 'sender_preparing', 'awaiting_sender', 'awaiting_carrier_pickup', 'to_delivery_company', 'acceptance_pending',
]);

/**
 * Whether a parcel on its way has no flight and no customs ahead (`past_borders`): its newest scan with a place was made in
 * the country it goes to, whether it came from abroad or never left, and no scan since its last common one is at an airport,
 * at customs or on the way across. Read over the scans the apps list (`served`, the row as withEventPlaces serves it, and
 * `shown`, its stored rows). False while its destination or its place is unknown.
 */
export function pastBorders(row: JsonObject, served: JsonObject, shown: readonly JsonObject[]): boolean {
  const destination = destinationOf(row.carrier_data);
  if (!destination) return false;
  const { scans, stage } = listedScans(served, shown);
  if (stage !== 'in_transit' && stage !== 'accepted') return false;
  const moved = scans.filter((scan) => scan.stage !== 'pending' && scan.stage !== 'registered' && !(scan.template && LABEL.has(scan.template.id)));
  // Words that are no common scan's don't say that the border told before them is behind.
  const told = moved.find((scan) => scan.stage === 'customs' || scan.template);
  if (told && (told.stage === 'customs' || BORDER_AHEAD.has(told.template!.id))) return false;
  return moved.find((scan) => scan.place)?.place?.country === destination;
}
