import { describe, expect, it } from 'vitest';
import { carrierQuestion } from './carrierQuestion';
import type { JsonObject } from './types';

// Synthetic numbers, each of a shape the comment names.
const DPD_CH = '06080000000002'; // DPD Switzerland's depot range, among the fourteen digits other carriers use too.
const FOURTEEN = '48210937562814'; // Fourteen digits, which a dozen carriers use and none owns.
const NO_KIND = 'XQ7Z2KQ9WP';
const checked = (tracking_number: string, values: JsonObject = {}, metadata: JsonObject = {}): JsonObject => ({
  id: 'p1', tracking_number, carrier: 'unknown', current_stage: 'pending', last_synced_at: '2026-11-23T08:00:00Z',
  tracking_events: [{ id: 'e0', stage: 'pending', provider_event_id: 'app:pending' }], carrier_data: metadata, ...values,
});
const carriersOf = (question: ReturnType<typeof carrierQuestion>) => question?.choices.map(({ carriers }) => carriers[0]);

describe('carrierQuestion', () => {
  it('offers the carrier a number points to first, then the others it fits, three at most', () => {
    const question = carrierQuestion(checked(DPD_CH));
    expect(question?.kind).toBe('guess');
    expect(question?.choices).toHaveLength(3);
    expect(carriersOf(question)?.[0]).toBe('dpd');
    expect(new Set(carriersOf(question)).size).toBe(3);
    // The one routing already named comes first too.
    expect(carriersOf(carrierQuestion(checked(FOURTEEN, {}, { routing: { likely_carrier: { carrier: 'brt', since: '2026-11-22T08:00:00Z' } } })))?.[0]).toBe('brt');
  });

  it('says a number that only fits carriers points to none', () => {
    const question = carrierQuestion(checked(FOURTEEN));
    expect(question?.kind).toBe('several');
    expect(question!.choices.length).toBeGreaterThan(1);
  });

  it('offers a name several companies share once, with the one of the reader’s country alone', () => {
    const shared = (country?: string) => carrierQuestion(checked(FOURTEEN, {}, country ? { lookup_country_hint: country } : {}))!
      .choices.find(({ name, carriers }) => name === 'DPD' || carriers.some((carrier) => carrier.startsWith('dpd')));
    expect(shared()).toMatchObject({ name: 'DPD' });
    expect(shared()!.carriers.length).toBeGreaterThan(1);
    expect(shared('DE')).toEqual({ carriers: ['dpd-de'] });
  });

  it('puts the carrier that needs a postcode for the number first', () => {
    const first = (routing: JsonObject) => carriersOf(carrierQuestion(checked('4821093756', {}, { routing })))?.[0];
    expect(first({})).not.toBe('mondial-relay');
    expect(first({ input_suggested: { carrier: 'mondial-relay', field: 'dpdPostcode' } })).toBe('mondial-relay');
  });

  it('puts a carrier that said it knows the number first, before the one its format points to', () => {
    const known = (...carriers: string[]) => carrierQuestion(checked(DPD_CH, {}, { routing: { candidate_probes: {
      brt: { count: 1, retry_at: '2026-11-24T08:00:00Z' },
      ...Object.fromEntries(carriers.map((carrier) => [carrier, { count: 2, known: true, retry_at: '2026-11-24T08:00:00Z' }])) } } }));
    expect(known('seur')?.kind).toBe('guess');
    expect(carriersOf(known('seur'))?.slice(0, 2)).toEqual(['seur', 'dpd']);
    expect(carriersOf(known('seur', 'ciblex'))).toEqual(['seur', 'ciblex', 'dpd']);
    // Even about a number whose shape would have its own note.
    expect(carriersOf(carrierQuestion(checked('10293', {}, { routing: { candidate_probes: { jadlog: { count: 1, known: true } } } })))).toEqual(['jadlog']);
  });

  it('offers no name for a number no carrier’s numbers look like', () => {
    expect(carrierQuestion(checked(NO_KIND))).toEqual({ kind: 'none', choices: [] });
  });

  it('asks nothing before the first check, once anyone answered, once it is over, or while a carrier asks for a postcode', () => {
    for (const row of [
      checked(DPD_CH, { last_synced_at: null }),
      checked(DPD_CH, { carrier: 'dpd' }),
      checked(DPD_CH, { current_stage: 'delivered' }),
      checked(DPD_CH, { current_stage: 'returned' }),
      checked(DPD_CH, { tracking_events: [{ id: 'e1', stage: 'in_transit', provider_event_id: 'dpd:1' }] }),
      checked(DPD_CH, {}, { original_carrier: 'dpd' }),
      checked(DPD_CH, {}, { routing: { last_event_at: '2026-11-22T08:00:00Z' } }),
      checked(DPD_CH, {}, { routing: { confirmed_carrier: 'dpd' } }),
      checked(DPD_CH, {}, { routing: { discovered_carrier: 'dpd' } }),
      checked(DPD_CH, {}, { routing: { input_needed: { carrier: 'dhl', field: 'dpdPostcode' } } }),
    ]) expect(carrierQuestion(row)).toBeUndefined();
  });

  it('asks during a first check that has run ten seconds, whoever is still being asked', () => {
    const added = '2026-11-23T08:00:00Z';
    const at = (seconds: number, values: JsonObject = {}) => carrierQuestion(
      checked(DPD_CH, { last_synced_at: null, sync_status: 'syncing', created_at: added, ...values }), undefined, Date.parse(added) + seconds * 1_000);
    expect(at(9.9)).toBeUndefined();
    expect(at(10)).toEqual(carrierQuestion(checked(DPD_CH)));
    // One still waiting its turn too, but not a check that failed before it asked anyone.
    expect(at(10, { sync_status: 'pending' })).toEqual(at(10));
    expect(at(10, { sync_status: 'error' })).toBeUndefined();
    expect(at(10, { created_at: null })).toBeUndefined();
    expect(at(10, { carrier: 'dpd' })).toBeUndefined();
  });

  it('leaves a number that is no tracking number to its own note', () => {
    // An Amazon order number without its hyphens, a number too short, one a page shows as an example, and IKEA's order
    // number and Taobao's, which only an unanswered parcel's note tells from tracking numbers.
    for (const number of ['30245719832294617', '10293', '1234567890', 'IKEA1592863459', '5113812345678906727']) expect(carrierQuestion(checked(number))).toBeUndefined();
  });
});
