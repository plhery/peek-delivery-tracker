import { scanTemplate } from 'universal-parcel-scraper/app';
import { describe, expect, it, vi } from 'vitest';
import { withEventPlaces } from './eventPlaces';
import { laterLeads, lineLeads, repeatedScans } from './scanRepeats';
import { servedTemplate, STORED_WORDS } from './scanTemplates';
import { SupabaseServiceClient } from './supabase';

vi.mock('universal-parcel-scraper/app', async (original) => {
  const actual = await original<typeof import('universal-parcel-scraper/app')>();
  return { ...actual, scanTemplate: vi.fn(actual.scanTemplate) };
});

const asked = () => vi.mocked(scanTemplate).mock.calls.map(([, scan]) => scan);

describe('servedTemplate', () => {
  it("asks for the template of a scan's words at its stage", () => {
    vi.mocked(scanTemplate).mockClear();
    const scan = { provider_event_id: 'usps:1', provider_code: 'T1', description: 'Stage read here alone' };
    servedTemplate({ ...scan, stage: 'registered' });
    servedTemplate({ ...scan, stage: 'exception', [STORED_WORDS]: 'Its stored words' });
    servedTemplate(scan);
    expect(asked()).toEqual([
      { providerCode: 'T1', description: 'Stage read here alone', stage: 'registered' },
      { providerCode: 'T1', description: 'Stage read here alone', stage: 'exception' },
      { providerCode: 'T1', description: 'Its stored words', stage: 'exception' },
      { providerCode: 'T1', description: 'Stage read here alone', stage: '' },
    ]);
  });

  it('reads a parcel whose carrier nobody knows by the wordings every carrier means alike', async () => {
    const actual = await vi.importActual<typeof import('universal-parcel-scraper/app')>('universal-parcel-scraper/app');
    vi.mocked(scanTemplate).mockImplementation(actual.scanTemplate);
    const read = (description: string, parcelCarrier?: string, more = {}) =>
      servedTemplate({ provider_event_id: 'unknown:1', provider_code: 'IT', stage: 'in_transit', description, ...more }, parcelCarrier)?.id;
    expect(read('Arrived at sorting center', 'unknown')).toBe('arrived_sorting_center');
    // LEX also writes this of a parcel bound for a collection point: the parcel's carrier decides, and nobody without one.
    expect(['usps', 'unknown', undefined].map((carrier) => read('Out for delivery', carrier, { stage: 'out_for_delivery' })))
      .toEqual(['out_for_delivery', undefined, undefined]);
    // The words the scan was stored with can say what the plainer ones it is shown in don't.
    expect(read('Processed', 'unknown', { [STORED_WORDS]: 'Arrived at sorting center' })).toBe('arrived_sorting_center');
    // A row stored under a carrier stays that carrier's.
    expect(read('Out for delivery', 'unknown', { provider_event_id: 'usps:1', stage: 'out_for_delivery' })).toBe('out_for_delivery');
    vi.mocked(scanTemplate).mockReset();
  });

  it('reads a row in the words of the scan it is shown under at that scan\'s stage', () => {
    // YunExpress tells DHL's loading onto the delivery van, which DHL calls out for delivery, in English as in transit.
    vi.mocked(scanTemplate).mockImplementation((_, scan) => ({ id: `at_${(scan as { stage?: string }).stage}`, language: 'de' }));
    const row = (id: string, stage: string, description: string) =>
      ({ id, provider_event_id: `${id}:1`, occurred_at: '2026-12-10T07:59:07Z', stage, location: null, description });
    const page = withEventPlaces({ id: 'parcel', carrier: 'yunexpress', carrier_data: { original_carrier: 'yunexpress', active_tracking_carrier: 'dhl' }, tracking_events: [
      row('dhl', 'out_for_delivery', 'Die Sendung wurde in das Zustellfahrzeug geladen'), row('yunexpress', 'in_transit', 'Parcel loaded onto the delivery vehicle'),
    ] }) as { tracking_events: { id: string; relay_of?: string; template: { id: string } }[] };
    expect(page.tracking_events.map(({ id, relay_of, template }) => [id, relay_of, template.id]))
      .toEqual([['dhl', undefined, 'at_out_for_delivery'], ['yunexpress', 'dhl', 'at_out_for_delivery']]);
    vi.mocked(scanTemplate).mockReset();
  });

  // A scraper that words a carrier's receipt as the acceptance at that stage, and as an arrival at any other.
  const byStage = () => vi.mocked(scanTemplate).mockImplementation((_, scan) =>
    ({ id: (scan as { stage?: string | null }).stage === 'accepted' ? 'received_by_carrier' : 'arrived_facility', language: 'en' }));

  it('still folds one receipt told in two stages, which read apart', () => {
    byStage();
    const row = (id: string, second: string, stage: string, description: string) =>
      ({ id, provider_event_id: `imile:${id}`, occurred_at: `2026-12-01T10:15:${second}Z`, stage, location: 'Example Center', description });
    const events = [row('arrived', '40', 'in_transit', 'Your order has arrived at Example Center'), row('received', '10', 'accepted', 'Your order has been received.')];
    expect(Object.fromEntries(laterLeads(events))).toEqual({ received: 'arrived' });
    const page = withEventPlaces({ id: 'parcel', carrier: 'imile', carrier_data: {}, tracking_events: events }) as { tracking_events: { id: string; template: { id: string } }[] };
    expect(Object.fromEntries(page.tracking_events.map(({ id, template }) => [id, template.id]))).toEqual({ arrived: 'arrived_facility', received: 'received_by_carrier' });
    vi.mocked(scanTemplate).mockReset();
  });

  it('has the alerts count one announcement told twice once, as the page does, where its stage takes the words away', async () => {
    vi.mocked(scanTemplate).mockImplementation((_, scan) =>
      (scan as { stage?: string | null }).stage === 'registered' ? undefined : { id: 'arrived_facility', language: 'en' });
    const row = (id: string, second: string, description: string) => ({ id, provider_event_id: `bpost:${id}`, occurred_at: `2026-12-10T08:15:${second}Z`,
      stage: 'registered', location: 'Example Depot', description, parcel: { carrier: 'bpost' } });
    const rows = [row('b', '40', 'Arrival at international depot'), row('a', '10', 'Arrival at facilities')];
    expect(lineLeads(rows, new Set(), 'bpost').size).toBe(1);
    const client = new SupabaseServiceClient('https://database.example', 'service-key');
    vi.spyOn(client, 'request').mockReset().mockResolvedValueOnce([]).mockResolvedValueOnce(rows);
    const scans = (await client.recentScans(['parcel'])).get('parcel')!;
    expect(repeatedScans(scans.map((scan) => ({ ...scan, at: Date.parse(scan.occurredAt), location: scan.location ?? '' })))).toHaveLength(1);
    vi.mocked(scanTemplate).mockReset();
  });
});
