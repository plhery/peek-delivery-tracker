import { describe, expect, it } from 'vitest';
import { shownEvents } from './eventPlaces';
import { outdatedTimetable } from './forwarderTimetable';

let rows = 0;
const scan = (source: string, stage: string, occurred_at: string, description: string, location: string | null = null) => ({
  id: `${source}-${++rows}`, stage, occurred_at, description, location, provider_event_id: `${source}:${rows}`,
});
const parcel = (carrier: string, country: string | null, ...tracking_events: ReturnType<typeof scan>[]) => ({
  id: 'parcel', carrier: 'topyou', tracking_events,
  carrier_data: { original_carrier: 'topyou', active_tracking_carrier: carrier, ...country ? { destination_country: country } : {} },
});
const outdated = (row: ReturnType<typeof parcel>) => [...outdatedTimetable(row)];

const flown = scan('topyou', 'in_transit', '2026-12-01T10:02:00Z', 'Arrived at destination airport');
const customs = scan('topyou', 'customs', '2026-12-02T10:05:00Z', 'Shipment started the customs clearance process at destination');
const cleared = scan('topyou', 'in_transit', '2026-12-04T10:09:00Z', 'Shipment completed the customs clearance process at destination');
const timetable = [flown, customs, cleared];

describe('outdatedTimetable', () => {
  it('leaves out the forwarder\'s timed steps after the delivery carrier\'s first scan in the destination', () => {
    const received = scan('imile', 'accepted', '2026-12-03T08:13:21Z', 'Received at the sorting centre', 'Frankfurt, Germany');
    const announced = scan('imile', 'registered', '2026-11-30T08:00:00Z', 'Shipment information received', 'Frankfurt, Germany');
    const row = parcel('imile', 'DE', announced, ...timetable, received);
    expect(outdated(row)).toEqual([cleared.id]);
    expect(shownEvents(row).map((event) => event.id)).toEqual([announced.id, flown.id, customs.id, received.id]);
    // The forwarder's own scans fall at any time: they stay, as every step does while no other carrier has the parcel.
    const relayed = scan('topyou', 'in_transit', '2026-12-04T17:44:00Z', 'Shipment arrived at the sorting centre');
    expect(outdated(parcel('imile', 'DE', ...timetable, received, relayed))).toEqual([cleared.id]);
    expect(outdated(parcel('imile', 'DE', announced, ...timetable))).toEqual([]);
  });

  it('waits for the second scan of a carrier whose first says only that the parcel is on its way to it', () => {
    const coming = scan('dhl', 'in_transit', '2026-11-30T08:00:00Z', 'The shipment is on its way to DHL');
    const sorted = scan('dhl', 'in_transit', '2026-12-04T03:12:00Z', 'The shipment has been processed in the parcel center');
    expect(outdated(parcel('dhl', 'DE', coming, ...timetable))).toEqual([]);
    expect(outdated(parcel('dhl', 'DE', coming, ...timetable, sorted))).toEqual([cleared.id]);
    // The delivery round says it alone, whatever the country.
    const round = scan('dhl', 'out_for_delivery', '2026-12-04T07:30:00Z', 'Out for delivery');
    expect(outdated(parcel('dhl', null, ...timetable, round))).toEqual([cleared.id]);
  });

  it('keeps them while the delivery carrier tells of customs, and beside a provider\'s copies or Peek\'s own rows', () => {
    const posted = scan('correios-br', 'accepted', '2026-11-30T08:00:00Z', 'Objeto postado');
    const declared = scan('correios-br', 'in_transit', '2026-12-01T18:00:00Z', 'Informações enviadas para análise da autoridade aduaneira',
      'Curitiba, PR, BR');
    expect(outdated(parcel('correios-br', 'BR', posted, declared, ...timetable))).toEqual([]);
    expect(outdated(parcel('imile', 'DE', ...timetable,
      scan('unknown', 'in_transit', '2026-12-01T12:00:00Z', 'In transit', 'Frankfurt, Germany'),
      scan('app', 'in_transit', '2026-12-01T12:00:00Z', 'In transit', 'Frankfurt, Germany')))).toEqual([]);
  });
});
