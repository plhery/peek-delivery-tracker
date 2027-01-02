import { recognitionCandidates } from 'universal-parcel-scraper';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { carrierOfNumber, lateCarriers, lateUnfiled, newDeliveryPartner, rerouteAskable, rerouteCarrier } from './redetection';
import { catalogRules, opensBrowser, recognizers } from './trackingRouting';
import { universalOnlyCarrier } from '../test/universalOnlyCarrier';
import type { JsonObject } from './types';

const routing = { version: 1, configured_carrier: 'unknown', failures: {}, probe_cursor: 0, discovery_cursor: 0, rules: 'older' };
const parcel = (values: JsonObject, data: JsonObject = {}): JsonObject => ({
  carrier: 'unknown', tracking_number: '1Z999AA10123456784', current_stage: 'in_transit', ...values,
  carrier_data: { tracking_provider: 'Ship24', ...data, routing: { ...routing, ...data.routing as JsonObject } },
});

it('points an unknown parcel to the carrier its number is now detected as', () => {
  expect(rerouteCarrier(parcel({}))).toBe('ups');
  // Without a provider's history too: the carrier's own adapter is asked.
  expect(rerouteCarrier(parcel({}, { tracking_provider: undefined }))).toBe('ups');
});

// A synthetic number no rule claims and no carrier's recognition is asked about.
const UNCLAIMED = 'ABCD0000000001CN';
// A carrier tracked only through universal providers, whichever the installed release has.
const NO_ADAPTER = universalOnlyCarrier();
// The carrier recognition asks about a ten-digit DHL Express waybill after DHL Express, as the scraper orders them.
const NEXT = recognitionCandidates('1234567891')[1]!.carrier;

it('points an unknown parcel to a carrier a provider named, read with the current aliases', () => {
  expect(rerouteCarrier(parcel({ tracking_number: UNCLAIMED }, { reported_carriers: ['UPS'] }))).toBe('ups');
  // A hint the parcel already holds is asked on its next check anyway.
  expect(rerouteCarrier(parcel({ tracking_number: UNCLAIMED },
    { reported_carriers: ['UPS'], routing: { discovered_carrier: 'ups' } }))).toBeNull();
});

it('leaves a forwarder whose waybill is one letter off to the parcel\'s own checks, whatever named it', async () => {
  const named = { reported_carriers: ['Yusuda'], routing: { discovered_carrier: 'yusuda' } };
  const slip = (values: JsonObject = {}, data: JsonObject = named) => parcel({ tracking_number: 'YD9999999970YQ', ...values }, data);
  await expect(rerouteAskable(slip({ tracking_number: UNCLAIMED, current_stage: 'delivered' }))).resolves.toMatchObject({ carrier: 'yusuda' });
  await expect(rerouteAskable(slip({ current_stage: 'delivered' }))).resolves.toBeNull();
  await expect(rerouteAskable(slip({}, { reported_carriers: ['Yusuda'] }))).resolves.toBeNull();
  await expect(rerouteAskable(slip({}, { routing: { last_event_at: '2026-09-01T12:00:00Z',
    set_aside: { yusuda: { reason: 'older', newest: '2026-09-02T12:00:00Z', checked_at: '2026-09-02T12:00:00Z', count: 1 } } } }))).resolves.toBeNull();
  // Filed under it, the parcel is asked about as any other is.
  await expect(rerouteAskable(slip({ carrier: 'ydh' }, { direct_local_history: { carrier: 'ydh' } }))).resolves.toMatchObject({ carrier: 'ydh' });
  await expect(lateCarriers(slip({ created_at: '2026-08-01T12:00:00Z' }), Date.parse('2026-09-10T12:00:00Z'))).resolves.toEqual([]);
});

it('points a delivered parcel filed under no carrier to the carrier a provider named only while it never asked it', async () => {
  const finished = (stage: string, data: JsonObject = {}, values: JsonObject = {}) =>
    parcel({ tracking_number: UNCLAIMED, current_stage: stage, ...values }, { reported_carriers: ['UPS'], ...data });
  const takes = async () => false;
  await expect(rerouteAskable(finished('delivered'), 'newer', Date.now(), takes)).resolves.toEqual({ carrier: 'ups', rank: 1 });
  expect(rerouteCarrier(finished('returned'))).toBe('ups');
  // It has no next check to ask a carrier it already holds as a hint.
  expect(rerouteCarrier(finished('delivered', { routing: { discovered_carrier: 'ups' } }))).toBe('ups');
  // Asked already, even if it refused the number.
  expect(rerouteCarrier(finished('delivered', { routing: { failures: { ups: { kind: 'not_found' } } } }))).toBeNull();
  expect(rerouteCarrier(finished('delivered', { routing: { failures: { ups: { kind: 'invalid_input', user_error: 'carrier:invalid_input' } } } })))
    .toBeNull();
  // A lost connection is no answer: asked again once its wait is over.
  const lost = (retry_at: string) => finished('delivered', { routing: { failures: { ups: { kind: 'transport', count: 1, retry_at } } } });
  expect(rerouteCarrier(lost('2026-09-10T11:00:00Z'), 'newer', Date.parse('2026-09-10T12:00:00Z'))).toBe('ups');
  expect(rerouteCarrier(lost('2026-09-10T13:00:00Z'), 'newer', Date.parse('2026-09-10T12:00:00Z'))).toBeNull();
  // Nothing else is asked about it: its detected carrier, a carrier without an adapter, or one filed under a carrier.
  expect(rerouteCarrier(parcel({ current_stage: 'delivered' }))).toBeNull();
  expect(rerouteCarrier(finished('delivered', { reported_carriers: [NO_ADAPTER.name] }, { tracking_number: NO_ADAPTER.number })))
    .toBeNull();
  expect(rerouteCarrier(finished('delivered', {}, { carrier: 'dhl' }))).toBeNull();
});

it('points no parcel to a carrier its provider\'s names read as at the last check too, when that check asks another', () => {
  // The names read as UPS. The provider's scans settled its answer on TransMission, which wants a postcode, and a check
  // asks that one: queued for UPS, it would leave UPS unasked and the next release would queue it again.
  for (const current_stage of ['delivered', 'in_transit']) {
    const settled = (values: JsonObject) => rerouteCarrier(parcel({ tracking_number: UNCLAIMED, current_stage },
      { reported_carriers: ['UPS'], routing: { discovered_carrier: 'transmission', ...values } }));
    expect(settled({ named: 'ups' }), current_stage).not.toBe('ups');
    // A release that reads the names otherwise, and a parcel whose last check noted nothing, get their check.
    expect(settled({ named: null }), current_stage).toBe('ups');
    expect(settled({}), current_stage).toBe('ups');
  }
  // The carrier the answer settled on is asked once it has an adapter that needs nothing more, whatever the names read as.
  expect(rerouteCarrier(parcel({ tracking_number: UNCLAIMED, current_stage: 'delivered' },
    { reported_carriers: ['TransMission'], routing: { discovered_carrier: 'ups', named: 'transmission' } }))).toBe('ups');
  // One that refused the number, which the parcel no longer holds as its hint, is still looked at (rerouteAskable).
  expect(rerouteCarrier(parcel({ tracking_number: UNCLAIMED }, { reported_carriers: ['UPS'], routing: { named: 'ups',
    failures: { ups: { kind: 'invalid_input', user_error: 'carrier:invalid_input' } } } }))).toBe('ups');
});

it('asks a delivered parcel\'s carrier again after its service failed only within a week of the newest scan', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const finished = (lastEventAt: string, failures: JsonObject = {}) => parcel({ tracking_number: UNCLAIMED, current_stage: 'delivered' },
    { reported_carriers: ['UPS'], routing: { last_event_at: lastEventAt, failures } });
  const failed = { ups: { kind: 'verification', count: 3, retry_at: '2026-09-10T11:00:00Z' } };
  expect(rerouteCarrier(finished('2026-09-04T12:00:00Z', failed), 'newer', now)).toBe('ups');
  // Past the week, a carrier that keeps failing would be asked at almost every release for the rest of the month.
  expect(rerouteCarrier(finished('2026-09-03T11:00:00Z', failed), 'newer', now)).toBeNull();
  // One it never asked is asked however long ago the parcel arrived: its first answer may still file it.
  expect(rerouteCarrier(finished('2026-08-20T12:00:00Z'), 'newer', now)).toBe('ups');
});

it('passes over a carrier that shows the number only with an input the parcel does not hold for it', () => {
  // TransMission shows a shipment only with the recipient's postcode, which the check never borrows or guesses:
  // it would not ask, and every release would queue the same check again.
  const named = { reported_carriers: ['TransMission'] };
  expect(rerouteCarrier(parcel({ tracking_number: UNCLAIMED, current_stage: 'delivered' }, named))).toBeNull();
  expect(rerouteCarrier(parcel({ tracking_number: UNCLAIMED }, named))).not.toBe('transmission');
  expect(rerouteCarrier(parcel({ carrier: 'dhl', tracking_number: UNCLAIMED }, named))).not.toBe('transmission');
  // A carrier that needs nothing more is asked as before.
  expect(rerouteCarrier(parcel({ tracking_number: UNCLAIMED, current_stage: 'delivered' }, { reported_carriers: ['UPS'] }))).toBe('ups');
});

it('points a parcel filed under no carrier to a carrier without an adapter of its own', () => {
  expect(rerouteCarrier(parcel({ tracking_number: NO_ADAPTER.number }, { reported_carriers: [NO_ADAPTER.name, 'Estafeta'] })))
    .toBe(NO_ADAPTER.id);
  // No provider has answered for it yet: its check asks them about that carrier.
  expect(rerouteCarrier(parcel({ tracking_number: NO_ADAPTER.number }, { tracking_provider: undefined }))).toBe(NO_ADAPTER.id);
  // A parcel filed under a carrier keeps it.
  expect(rerouteCarrier(parcel({ carrier: 'dhl', tracking_number: NO_ADAPTER.number }, { routing: { failures: { dhl: { kind: 'not_found' } } } })))
    .toBeNull();
});

it('checks a parcel filed under no carrier for a carrier only providers track once, not at every release', async () => {
  const unfiled = (detected?: string | null) => parcel({ tracking_number: NO_ADAPTER.number, current_stage: 'pending' },
    { tracking_provider: undefined, routing: detected === undefined ? {} : { detected } });
  const lead = (item: JsonObject) => rerouteAskable(item, 'newer', Date.now(), async () => false);
  // Its last check noted nothing, or detection named another carrier then: the release's check asks the providers about it.
  expect(await lead(unfiled())).toEqual({ carrier: NO_ADAPTER.id, rank: 1 });
  expect(await lead(unfiled(null))).toEqual({ carrier: NO_ADAPTER.id, rank: 1 });
  expect(await lead(unfiled('ups'))).toEqual({ carrier: NO_ADAPTER.id, rank: 1 });
  // Detection named it then too: that check asked them, and the parcel's own schedule asks them again.
  expect(await lead(unfiled(NO_ADAPTER.id))).toEqual({ carrier: NO_ADAPTER.id, rank: 2 });
});

it('points an unknown parcel to the first carrier its check would ask again, asked before or not', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const probe = (retry: string) => ({ count: 3, retry_at: retry });
  const unseen = (data: JsonObject) => parcel({ tracking_number: '1234567891', current_stage: 'pending' }, { tracking_provider: undefined, ...data });
  expect(rerouteCarrier(unseen({}), 'newer', now)).toBe('dhl-express');
  // A release may have taught its adapter the number since it was asked.
  expect(rerouteCarrier(unseen({ routing: { candidate_probes: { 'dhl-express': probe('2026-09-10T08:00:00Z') } } }), 'newer', now))
    .toBe('dhl-express');
  // One still waiting is asked when its wait is over, and the next one now.
  expect(rerouteCarrier(unseen({ routing: { candidate_probes: { 'dhl-express': probe('2026-09-10T18:00:00Z') } } }), 'newer', now))
    .toBe(NEXT);
  // Not for a parcel filed under a carrier.
  expect(rerouteCarrier(parcel({ carrier: 'dhl', tracking_number: '1234567891' }, { routing: { failures: { dhl: { kind: 'not_found' } } } }),
    'newer', now)).toBeNull();
});

it('asks an unknown parcel\'s detected carrier again once its wait is over, asked before or not', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const failed = (retry: string) => parcel({}, { routing: { failures: { ups: { kind: 'rate_limited', count: 1, retry_at: retry } } } });
  expect(rerouteCarrier(failed('2026-09-10T11:00:00Z'), 'newer', now)).toBe('ups');
  expect(rerouteCarrier(failed('2026-09-10T13:00:00Z'), 'newer', now)).toBeNull();
});

it('asks the detected carrier of a parcel filed under another again after a release when its service failed', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const failed = (kind: string, retry_at = '2026-09-10T11:00:00Z') =>
    parcel({ carrier: 'dhl' }, { routing: { failures: { dhl: { kind: 'not_found' }, ups: { kind, count: 1, retry_at } } } });
  // A maintenance page, a lost connection, a bot check or an answer its adapter could not read.
  for (const kind of ['transport', 'verification', 'rate_limited', 'schema']) expect(rerouteCarrier(failed(kind), 'newer', now)).toBe('ups');
  // Not while its wait lasts, which the check would keep.
  expect(rerouteCarrier(failed('transport', '2026-09-10T13:00:00Z'), 'newer', now)).toBeNull();
  // A carrier that answered without tracking the number was asked.
  expect(rerouteCarrier(failed('not_found'), 'newer', now)).toBeNull();
  expect(rerouteCarrier(failed('no_history'), 'newer', now)).toBeNull();
});

it('leaves a carrier that says nothing without the phone digits to the parcel\'s schedule, not to every release', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const failure = { kind: 'transport', count: 20, retry_at: '2026-09-10T11:00:00Z' };
  const filed = (failed: object) => parcel({ carrier: 'jd-logistics', tracking_number: 'JDVA00000000001' }, { routing: { failures: { 'jd-logistics': failed } } });
  expect(rerouteCarrier(filed(failure), 'newer', now)).toBe('jd-logistics');
  expect(rerouteCarrier(filed({ ...failure, phone_asked: true }), 'newer', now)).toBeNull();
  // Filed under no carrier, its check asks the carrier detection names again: no release queues one for it.
  const unfiled = (failed: object) => rerouteAskable(parcel({ carrier: 'unknown', tracking_number: 'JDVA00000000001', current_stage: 'pending' },
    { tracking_provider: undefined, routing: { detected: 'jd-logistics', failures: { 'jd-logistics': failed } } }), 'newer', now, async () => false);
  return Promise.all([
    expect(unfiled(failure)).resolves.toEqual({ carrier: 'jd-logistics', rank: 1 }),
    expect(unfiled({ ...failure, phone_asked: true })).resolves.toEqual({ carrier: 'jd-logistics', rank: 2 }),
  ]);
});

it('points a parcel a provider tracks back to its own carrier when that carrier was never asked', () => {
  const filed = { carrier: 'royal-mail', tracking_number: 'RR123456785GB' };
  expect(rerouteCarrier(parcel(filed))).toBe('royal-mail');
  expect(rerouteCarrier(parcel(filed, { routing: { failures: { 'royal-mail': { kind: 'not_found' } } } }))).toBeNull();
  // An outage is no answer: asked once its wait is over.
  const now = Date.parse('2026-09-10T12:00:00Z');
  const outage = (retry_at: string) => parcel(filed, { routing: { failures: { 'royal-mail': { kind: 'transport', count: 2, retry_at } } } });
  expect(rerouteCarrier(outage('2026-09-10T11:00:00Z'), 'newer', now)).toBe('royal-mail');
  expect(rerouteCarrier(outage('2026-09-10T13:00:00Z'), 'newer', now)).toBeNull();
  // The carrier answers it directly.
  expect(rerouteCarrier(parcel(filed, { tracking_provider: undefined }))).toBeNull();
});

it('points a parcel a provider tracks back to its own carrier when only recognition asked it before it was filed', () => {
  const filed = { carrier: 'royal-mail', tracking_number: 'RR123456785GB' };
  const probes = { candidate_probes: { 'royal-mail': { count: 1, retry_at: '2999-01-01T00:00:00Z' } } };
  expect(rerouteCarrier(parcel(filed, { routing: probes }))).toBe('royal-mail');
  expect(rerouteCarrier(parcel(filed, { routing: { ...probes, confirmed_carrier: 'royal-mail' } }))).toBeNull();
});

it('points a parcel a provider dates back to its own carrier once the catalog dates that carrier\'s scans', () => {
  // Tianhui Hengyuan's scans are dated now; BRT's clocks are still local.
  const answered = (carrier: string, tracking_number: string) => parcel({ carrier, tracking_number }, {
    tracking_provider: '17TRACK', carrier_answered: true,
    direct_local_history: { carrier, number: tracking_number, events: [] },
    routing: { configured_carrier: carrier, confirmed_carrier: carrier, confirmed_number: tracking_number, preferred_provider: '17TRACK' },
  });
  expect(rerouteCarrier(answered('thhy', 'AT0000000001TH'))).toBe('thhy');
  // Checked within half a day.
  expect(rerouteCarrier({ ...answered('brt', '000000000001'), last_synced_at: new Date().toISOString() })).toBeNull();
  // The carrier already answers it directly.
  expect(rerouteCarrier(parcel({ carrier: 'thhy', tracking_number: 'AT0000000001TH' },
    { tracking_provider: undefined, routing: { confirmed_carrier: 'thhy' } }))).toBeNull();
});

it('asks a parcel\'s own carrier again after a release once its answer on local clocks is half a day old', async () => {
  // The catalog still gives BRT's clocks as local; the release's adapter may date its scans all the same.
  const now = Date.parse('2026-09-10T12:00:00Z');
  const answered = (last_synced_at: string, failures: JsonObject = {}) =>
    parcel({ carrier: 'brt', tracking_number: '000000000001', last_synced_at }, {
      tracking_provider: '17TRACK', carrier_answered: true,
      direct_local_history: { carrier: 'brt', number: '000000000001', events: [] },
      routing: { configured_carrier: 'brt', confirmed_carrier: 'brt', confirmed_number: '000000000001', preferred_provider: '17TRACK', failures },
    });
  const lead = (item: JsonObject) => rerouteAskable(item, 'newer', now, async () => false);
  expect(await lead(answered('2026-09-10T08:00:00Z'))).toBeNull();
  expect(await lead(answered('2026-09-09T20:00:00Z'))).toEqual({ carrier: 'brt', rank: 2 });
  // A passing failure's wait holds; a refusal under the older release does not.
  const failure = (kind: string) => ({ brt: { kind, count: 1, retry_at: '2026-09-10T13:00:00Z' } });
  expect(await lead(answered('2026-09-09T20:00:00Z', failure('transport')))).toBeNull();
  expect(await lead(answered('2026-09-09T20:00:00Z', failure('invalid_input')))).toEqual({ carrier: 'brt', rank: 2 });
  // Not once the release's rules have routed it.
  expect(await rerouteAskable(answered('2026-09-09T20:00:00Z'), 'older', now, async () => false)).toBeNull();
});

it.each<[string, JsonObject, JsonObject]>([
  ['routed with the current rules', {}, { routing: { rules: catalogRules() } }],
  ['delivered', { current_stage: 'delivered' }, {}],
  ['returned', { current_stage: 'returned' }, {}],
  ['corrected from another carrier', {}, { original_carrier: 'dhl' }],
  ['whose carrier failed and is waiting', {}, { routing: { failures: { ups: { kind: 'not_found', count: 1, retry_at: '2999-01-01T00:00:00Z' } } } }],
  ['whose carrier was probed and is waiting', {}, { routing: { candidate_probes: { ups: { count: 1, retry_at: '2999-01-01T00:00:00Z' } } } }],
  ['whose carrier is confirmed', {}, { routing: { confirmed_carrier: 'ups' } }],
])('leaves alone a parcel %s', (_name, values, data) => {
  expect(rerouteCarrier(parcel(values, data))).toBeNull();
});

it('asks an unknown parcel\'s carrier again once a deferred check cleared its confirmation and its wait is over', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const cleared = (retry: string) => parcel({}, { routing: { cleared_confirmation: { carrier: 'ups', number: '1Z999AA10123456784' },
    failures: { ups: { kind: 'no_history', count: 1, retry_at: retry } } } });
  expect(rerouteCarrier(cleared('2026-09-10T11:00:00Z'), 'newer', now)).toBe('ups');
  expect(rerouteCarrier(cleared('2026-09-10T13:00:00Z'), 'newer', now)).toBeNull();
});

it('points a parcel to a carrier that refused its number under an older release', async () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const refusal = { kind: 'schema', count: 5, retry_at: '2026-09-09T06:00:00Z', user_error: 'carrier:invalid_input' };
  // The provider's name the parcel already holds, which its next check would ask, but there is none.
  const named = parcel({ tracking_number: UNCLAIMED }, { reported_carriers: ['UPS'],
    routing: { discovered_carrier: 'ups', failures: { ups: refusal } } });
  expect(rerouteCarrier(named, 'newer', now)).toBe('ups');
  // The filed carrier, and the one detection names for a parcel filed under another.
  expect(rerouteCarrier(parcel({ carrier: 'royal-mail', tracking_number: 'RR123456785GB' },
    { routing: { failures: { 'royal-mail': refusal } } }), 'newer', now)).toBe('royal-mail');
  expect(rerouteCarrier(parcel({ carrier: 'dhl' }, { routing: { failures: { ups: refusal } } }), 'newer', now)).toBe('ups');
  // Today's adapter refuses it too.
  expect(await rerouteAskable(named, 'newer', now, async () => true)).toBeNull();
});

it('passes over a carrier whose adapter refuses the number, until a release whose adapter may take it', async () => {
  const refuses = (refusing: string[]) => async (carrier: string) => refusing.includes(carrier);
  // A provider's name the check could not ask, and nothing else to ask.
  const named = parcel({ tracking_number: UNCLAIMED }, { reported_carriers: ['UPS'] });
  expect(await rerouteAskable(named, 'newer', Date.now(), refuses(['ups']))).toBeNull();
  expect(await rerouteAskable(named, 'newer', Date.now(), refuses([]))).toEqual({ carrier: 'ups', rank: 1 });
  // The next carrier the check would ask instead.
  const now = Date.parse('2026-09-10T12:00:00Z');
  const unseen = parcel({ tracking_number: '1234567891', current_stage: 'pending' }, { tracking_provider: undefined });
  expect(await rerouteAskable(unseen, 'newer', now, refuses(['dhl-express']))).toEqual({ carrier: NEXT, rank: 2 });
  // The adapters' own checks, which send nothing: DPD France's takes no 18 digits.
  const dpd = parcel({ tracking_number: '123456789012345678' }, { reported_carriers: ['DPD France'] });
  expect(rerouteCarrier(dpd, 'newer', now)).toBe('dpd-fr');
  expect((await rerouteAskable(dpd, 'newer', now))?.carrier).not.toBe('dpd-fr');
  // A number detection gives XYL-Ships, which its adapter refused and still refuses: no release checks it again.
  const mistyped = parcel({ tracking_number: 'NUDE00000000001EX', current_stage: 'pending' }, { tracking_provider: undefined,
    routing: { detected: 'xyl-ships', failures: { 'xyl-ships': { kind: 'schema', count: 1, retry_at: '2026-09-09T06:00:00Z',
      user_error: 'carrier:invalid_input' } } } });
  expect(rerouteCarrier(mistyped, 'newer', now)).toBe('xyl-ships');
  expect((await rerouteAskable(mistyped, 'newer', now))?.carrier).not.toBe('xyl-ships');
});

it('ranks the checks most likely to change the answer first', async () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const lead = (values: JsonObject, data: JsonObject = {}) => rerouteAskable(parcel(values, data), 'newer', now, async () => false);
  const refusal = { kind: 'schema', count: 5, retry_at: '2026-09-09T06:00:00Z', user_error: 'carrier:invalid_input' };
  // The carrier's own answer is now dated, or the number it refused may be taken now.
  expect(await lead({ carrier: 'thhy', tracking_number: 'AT0000000001TH' }, { tracking_provider: '17TRACK',
    direct_local_history: { carrier: 'thhy', number: 'AT0000000001TH', events: [] }, routing: { confirmed_carrier: 'thhy' } }))
    .toEqual({ carrier: 'thhy', rank: 0 });
  expect(await lead({}, { routing: { failures: { ups: refusal } } })).toEqual({ carrier: 'ups', rank: 0 });
  // A carrier never asked.
  expect(await lead({})).toEqual({ carrier: 'ups', rank: 1 });
  // Or one whose service failed, once its wait is over: it has not answered.
  expect(await lead({}, { routing: { failures: { ups: { kind: 'rate_limited', count: 1, retry_at: '2026-09-10T11:00:00Z' } } } }))
    .toEqual({ carrier: 'ups', rank: 1 });
  // A carrier asked again once the wait after its answer is over, and recognition's first guess.
  expect(await lead({}, { routing: { failures: { ups: { kind: 'not_found', count: 1, retry_at: '2026-09-10T11:00:00Z' } } } }))
    .toEqual({ carrier: 'ups', rank: 2 });
  expect(await lead({ tracking_number: '1234567891', current_stage: 'pending' }, { tracking_provider: undefined }))
    .toEqual({ carrier: 'dhl-express', rank: 2 });
});

it('points a parcel filed under no carrier to a carrier the release taught to recognize its number', async () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const asked = { 'dhl-express': { count: 3, retry_at: '2026-09-10T11:00:00Z' } };
  const unfiled = (routing: JsonObject) => parcel({ tracking_number: '1234567891', current_stage: 'pending' },
    { tracking_provider: undefined, routing: { candidate_probes: asked, ...routing } });
  const lead = (item: JsonObject, refusing: string[] = []) => rerouteAskable(item, 'newer', now, async (carrier) => refusing.includes(carrier));
  // The older release's recognition did not list the next carrier.
  const before = recognizers('1234567891').filter((carrier) => carrier !== NEXT);
  expect(await lead(unfiled({ recognizers: before }))).toEqual({ carrier: NEXT, rank: 1 });
  // Unless its adapter refuses the number.
  expect(await lead(unfiled({ recognizers: before }), [NEXT])).toEqual({ carrier: 'dhl-express', rank: 2 });
  // The same carriers, or a check that noted none: recognition's first guess, asked again.
  expect(await lead(unfiled({ recognizers: recognizers('1234567891') }))).toEqual({ carrier: 'dhl-express', rank: 2 });
  expect(await lead(unfiled({}))).toEqual({ carrier: 'dhl-express', rank: 2 });
});

it('points a parcel filed under no carrier to a carrier the release taught to recognize its number when looked up from its country', async () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  // Nine digits starting with 188 are iMile's only when they are looked up from Brazil.
  const number = '188123456';
  const here = recognizers(number, 'BR');
  const elsewhere = recognizers(number);
  const [local] = here.filter((carrier) => !elsewhere.includes(carrier));
  expect(local).toBeDefined();
  const unfiled = (country: string | undefined, routing: JsonObject) => parcel({ tracking_number: number, current_stage: 'pending' },
    { tracking_provider: undefined, ...(country ? { lookup_country_hint: country } : {}), routing });
  const lead = (item: JsonObject) => rerouteAskable(item, 'newer', now, async () => false);
  const probed = { count: 1, retry_at: '2026-09-10T11:00:00Z' };
  const before = here.filter((carrier) => carrier !== local);
  expect(await lead(unfiled('BR', { recognizers: before }))).toEqual({ carrier: local, rank: 1 });
  // Looked up from elsewhere, or once a check noted it, it is no news.
  expect(await lead(unfiled(undefined, { recognizers: before }))).not.toMatchObject({ rank: 1 });
  expect(await lead(unfiled('BR', { recognizers: here }))).not.toMatchObject({ rank: 1 });
  // Nor when the parcel asked it already: an older check noted its carriers without the country.
  expect(await lead(unfiled('BR', { recognizers: before, candidate_probes: { [String(local)]: probed } }))).not.toMatchObject({ rank: 1 });
});

it('asks a parcel filed under no carrier once more for a carrier the release\'s detection now names, asked before or not', async () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const asked = { ups: { kind: 'not_found', count: 1, retry_at: '2026-09-10T11:00:00Z' } };
  const unfiled = (detected?: string | null) => parcel({ current_stage: 'pending' },
    { tracking_provider: undefined, routing: { failures: asked, ...detected === undefined ? {} : { detected } } });
  const lead = (item: JsonObject) => rerouteAskable(item, 'newer', now, async () => false);
  // Detection named nothing, or another carrier, under the rules that last routed it.
  expect(await lead(unfiled(null))).toEqual({ carrier: 'ups', rank: 1 });
  expect(await lead(unfiled('dhl-express'))).toEqual({ carrier: 'ups', rank: 1 });
  // It named the same carrier, or the check noted nothing: asked again like any carrier asked before.
  expect(await lead(unfiled('ups'))).toEqual({ carrier: 'ups', rank: 2 });
  expect(await lead(unfiled())).toEqual({ carrier: 'ups', rank: 2 });
});

it('asks a carrier the parcel already asked that can open a browser again only once the parcel has gone half a day without a check', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const probe = { count: 7, retry_at: '2026-09-10T11:00:00Z' };
  const unseen = (checked: string, probes: JsonObject) => parcel({ tracking_number: '1234567891', current_stage: 'pending',
    last_synced_at: checked }, { tracking_provider: undefined, routing: { candidate_probes: probes } });
  // DHL Express, whose lookup can open a browser, asked an hour ago: the next carrier its
  // recognition would ask, never asked yet.
  expect(rerouteCarrier(unseen('2026-09-10T11:00:00Z', { 'dhl-express': probe }), 'newer', now)).toBe(NEXT);
  // That one opens none: asked an hour ago, it is asked again at once.
  expect(opensBrowser(NEXT)).toBe(false);
  expect(rerouteCarrier(unseen('2026-09-10T11:00:00Z', { 'dhl-express': probe, [NEXT]: probe }), 'newer', now)).toBe(NEXT);
  // Half a day later, DHL Express is asked again.
  expect(rerouteCarrier(unseen('2026-09-09T23:00:00Z', { 'dhl-express': probe }), 'newer', now)).toBe('dhl-express');
  // So is a detected carrier whose failure's wait is over.
  const failed = (checked: string) => parcel({ last_synced_at: checked },
    { routing: { failures: { ups: { kind: 'not_found', count: 3, retry_at: '2026-09-10T11:30:00Z' } } } });
  expect(rerouteCarrier(failed('2026-09-10T11:00:00Z'), 'newer', now)).not.toBe('ups');
  expect(rerouteCarrier(failed('2026-09-09T23:00:00Z'), 'newer', now)).toBe('ups');
});

describe('a carrier whose answer was set aside as older than the parcel', () => {
  const now = Date.parse('2026-10-08T12:00:00Z');
  // An S10 item the catalog now points to Australia Post, a provider's misread clock ahead of its scans.
  const aside = { 'australia-post': { checked_at: '2026-10-08T11:00:00.000Z', newest: '2026-10-07T23:01:00.000Z',
    watermark: '2026-10-08T05:46:00.000Z', count: 3 } };
  const item = (watermark: string, values: JsonObject = {}) => parcel({ carrier: 'intl-post', tracking_number: 'EY123456785AU',
    last_synced_at: '2026-10-08T11:00:00Z', ...values }, { routing: { configured_carrier: 'intl-post', last_event_at: watermark, set_aside: aside } });

  it('is asked again once the same answer would no longer be set aside', async () => {
    const lead = (watermark: string, values?: JsonObject) => rerouteAskable(item(watermark, values), 'newer', now, async () => false);
    // The same answer would be set aside again within the hour.
    expect(await lead('2026-10-08T05:46:00.000Z')).toBeNull();
    expect(await lead('2026-10-08T05:46:00.000Z', { last_synced_at: '2026-10-07T23:00:00Z' })).toEqual({ carrier: 'australia-post', rank: 2 });
    // The provider's corrected clock brought the parcel's newest scan back to the carrier's.
    expect(await lead('2026-10-07T23:01:00.000Z')).toEqual({ carrier: 'australia-post', rank: 0 });
    // Or to the same minute, read to the second.
    expect(await lead('2026-10-07T23:01:42.318Z')).toEqual({ carrier: 'australia-post', rank: 0 });
  });

  it('counts as asked for a parcel filed under a carrier', () => {
    const filed = (routing: JsonObject) => rerouteCarrier(parcel({ carrier: 'dhl' }, { routing: { failures: { dhl: { kind: 'not_found' } }, ...routing } }), 'newer', now);
    expect(filed({})).toBe('ups');
    expect(filed({ last_event_at: '2026-09-10T11:00:00.000Z',
      set_aside: { ups: { checked_at: '2026-10-08T11:00:00.000Z', newest: '2026-09-10T03:00:00.000Z', watermark: '2026-09-10T11:00:00.000Z', count: 1 } } }))
      .toBeNull();
    // So does one set aside without movement.
    expect(filed({ set_aside: { ups: { reason: 'no_movement', checked_at: '2026-10-08T11:00:00.000Z', count: 1 } } })).toBeNull();
  });
});

describe('a carrier whose answer was set aside without movement or on local clocks', () => {
  const now = Date.parse('2026-10-08T12:00:00Z');
  const item = (carrier: string, reason: string, values: JsonObject = {}) => parcel({ carrier: 'intl-post', tracking_number: 'EY123456785AU',
    last_synced_at: '2026-10-08T11:00:00Z', ...values }, { routing: { configured_carrier: 'intl-post', last_event_at: '2026-10-08T05:46:00.000Z',
    set_aside: { [carrier]: { reason, checked_at: '2026-10-08T11:00:00.000Z', count: 2 } } } });
  const lead = (parcel: JsonObject) => rerouteAskable(parcel, 'newer', now, async () => false);

  it('waits half a day like any carrier asked that can open a browser, whatever the watermark', async () => {
    expect(await lead(item('australia-post', 'no_movement'))).toBeNull();
    expect(await lead(item('australia-post', 'no_movement', { last_synced_at: '2026-10-07T23:00:00Z' }))).toEqual({ carrier: 'australia-post', rank: 2 });
  });

  it('goes first, without waiting, once the catalog dates the carrier\'s scans', async () => {
    // Poste Italiane's clocks aren't local: an answer set aside on them would now be dated.
    expect(await lead(item('poste-italiane', 'local_clock', { tracking_number: 'EY123456785IT' }))).toEqual({ carrier: 'poste-italiane', rank: 0 });
    // YunExpress's still are.
    expect(await lead(item('yunexpress', 'local_clock'))).not.toEqual({ carrier: 'yunexpress', rank: 0 });
  });
});

describe('the delivery partner a release hands a parcel over to', () => {
  // A synthetic Emirates Post parcel bound for Algeria, whose stored answer named no partner before Algérie Poste took such parcels.
  const bound = (values: JsonObject = {}, data: JsonObject = {}): JsonObject => ({ carrier: 'emirates-post',
    tracking_number: 'CP123456785AE', current_stage: 'in_transit', ...values, carrier_data: { destination_country: 'DZ', ...data } });

  it('is the partner its last answer now names, while the parcel never asked it', () => {
    expect(newDeliveryPartner(bound())).toBe('algerie-poste');
    expect(newDeliveryPartner(bound({}, { delivery_probe: { carrier: 'algerie-poste', at: '2026-11-01T10:00:00Z', misses: 3 } }))).toBeNull();
    expect(newDeliveryPartner(bound({}, { delivery_probe: { carrier: 'another-post', at: '2026-11-01T10:00:00Z', misses: 3 } })))
      .toBe('algerie-poste');
  });

  it('is none for a finished parcel, one handed over already, or one no partner takes', () => {
    expect(newDeliveryPartner(bound({ current_stage: 'delivered' }))).toBeNull();
    expect(newDeliveryPartner(bound({}, { original_carrier: 'emirates-post', active_tracking_carrier: 'algerie-poste' }))).toBeNull();
    expect(newDeliveryPartner(bound({ tracking_number: 'RR123456785AE' }))).toBeNull();
  });
});

describe('the carrier a release files a parcel of no carrier under', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  const silent = (values: JsonObject = {}, data: JsonObject = {}) => parcel({ current_stage: 'pending', created_at: '2026-09-01T12:00:00Z', ...values },
    { tracking_provider: undefined, ...data });
  const named = (values?: JsonObject, data?: JsonObject) => carrierOfNumber(silent(values, data), now, async () => true);

  it('is the one its number names, whoever was asked, with an adapter of its own or without', async () => {
    await expect(named()).resolves.toBe('ups');
    await expect(named({ last_synced_at: '2026-09-02T12:00:00Z' }, { routing: { detected: 'ups', discovered_carrier: 'ups',
      failures: { ups: { kind: 'not_found', count: 2 } }, late_asks: ['ups'],
      candidate_probes: { ups: { count: 1, known: true }, fedex: { count: 1 } } } })).resolves.toBe('ups');
    await expect(named({ tracking_number: NO_ADAPTER.number })).resolves.toBe(NO_ADAPTER.id);
    await expect(named({ tracking_number: UNCLAIMED })).resolves.toBeNull();
    // Ten digits fit several carriers.
    await expect(named({ tracking_number: '1234567891' })).resolves.toBeNull();
  });

  it('is none that the parcel\'s checks would send the number to, asked already or not', async () => {
    const answer = (tracking_number: string, routing: JsonObject = {}) => carrierOfNumber(silent({ tracking_number }, { routing }), now);
    await expect(answer('1Z999AA10123456784')).resolves.toBeNull();
    // SF Express's tracker opens a slider.
    await expect(answer('SF6319999999990', { failures: { 'sf-express': { kind: 'no_history', count: 1 } } })).resolves.toBeNull();
    // Nobody but the universal providers tracks the first; the adapters of the others refuse the number, or want the phone digits.
    await expect(answer(NO_ADAPTER.number)).resolves.toBe(NO_ADAPTER.id);
    await expect(answer('XLWL99999999980EXP')).resolves.toBe('xyl-ships');
    await expect(answer('JPE999999999980')).resolves.toBe('j-and-t-pe');
  });

  it.each<[string, JsonObject, JsonObject?]>([
    ['filed under a carrier', { carrier: 'dhl' }],
    ['added within the hour', { created_at: '2026-09-10T11:30:00Z' }],
    ['archived', { archived_at: '2026-09-05T12:00:00Z' }],
    ['under way', { current_stage: 'in_transit' }],
    ['imported from a shop', { shop_site: 'ebay.de' }],
    ['marked as delivered', { marked_delivered_at: '2026-09-05T12:00:00Z' }],
    // Detection names both Amazon's own deliveries and Amazon Shipping's numbers amazon-logistics.
    ['Amazon carries for its own shop', { tracking_number: 'FR9999999980' }],
    ['Amazon Shipping may carry', { tracking_number: 'TBA999999999980' }],
    ['of a post detection does not name', { tracking_number: 'RR123456785LT' }],
    ['a provider lists', {}, { tracking_provider: 'Ship24' }],
    ['handed over', {}, { original_carrier: 'dhl' }],
    ['a carrier confirmed', {}, { routing: { confirmed_carrier: 'dhl' } }],
    ['with a scan', {}, { routing: { last_event_at: '2026-09-02T12:00:00Z' } }],
    ['whose answer was set aside', {}, { routing: { set_aside: { ups: { reason: 'older', count: 1 } } } }],
    ['whose reader is owed an answer', {}, { routing: { awaits_reader: { ups: '2026-09-02T12:00:00Z' } } }],
    ['a provider names another carrier for', {}, { routing: { discovered_carrier: 'dhl' } }],
    ['another carrier knows', {}, { routing: { candidate_probes: { dhl: { count: 1, known: true } } } }],
  ])('is none for one %s', async (_label, values, data) => {
    await expect(named(values, data)).resolves.toBeNull();
  });
});

describe('an open parcel filed under no carrier for more than a month', () => {
  afterEach(() => vi.unstubAllEnvs());
  const now = Date.parse('2026-09-10T12:00:00Z');
  const added = '2026-08-01T12:00:00Z';
  const old = (data: JsonObject = {}, values: JsonObject = {}) => parcel({ created_at: added, ...values }, data);
  // A ten-digit waybill several carriers' recognition takes.
  const shared = (state: JsonObject = {}, values: JsonObject = {}) => old({ routing: state }, { tracking_number: '1234567891', ...values });
  const takes = async () => false;
  const late = (item: JsonObject, refuses: (carrier: string, number: string) => Promise<boolean> = takes) => lateCarriers(item, now, refuses);

  it('is asked for the carrier its number is detected as, or a provider named, that it never asked', async () => {
    expect(await late(old())).toEqual(['ups']);
    expect(await late(old({ routing: { discovered_carrier: 'ups' } }, { tracking_number: UNCLAIMED }))).toEqual(['ups']);
    // Nothing takes the number, or only a carrier without an adapter of its own does.
    expect(await late(old({}, { tracking_number: UNCLAIMED }))).toEqual([]);
    expect(await late(old({}, { tracking_number: NO_ADAPTER.number }))).not.toContain(NO_ADAPTER.id);
  });

  it('is asked for the carriers whose recognition took its number up since its month ended', async () => {
    const all = recognizers('1234567891');
    expect(all.length).toBeGreaterThan(1);
    expect(await late(shared({ recognizers: all.filter((carrier) => carrier !== NEXT) }))).toEqual([NEXT]);
    expect(await late(shared({ recognizers: all }))).toEqual([]);
    // Without a note of those it could ask then: each it never asked.
    expect(await late(shared({ candidate_probes: { [NEXT]: { count: 3, retry_at: added } } }))).not.toContain(NEXT);
    expect(await late(shared())).toContain(NEXT);
  });

  it('leaves out a carrier recognition only asks as a last resort for the country it is looked up from', async () => {
    // Nine digits are a collection code of Jadlog's, a Brazilian carrier that has given most of them out.
    const nine = (country?: string) => old({ ...(country ? { lookup_country_hint: country } : {}), routing: { recognizers: [] } },
      { tracking_number: '123456789' });
    expect(await late(nine('BR'))).toContain('jadlog');
    expect(await late(nine('IT'))).not.toContain('jadlog');
    expect(await late(nine())).not.toContain('jadlog');
  });

  it('asks each carrier once, whatever it answered', async () => {
    expect(await late(old({ routing: { late_asks: ['ups'] } }))).toEqual([]);
    expect(await late(old({ routing: { failures: { ups: { kind: 'transport', count: 1, retry_at: added } } } }))).toEqual([]);
    expect(await late(old({ routing: { set_aside: { ups: { reason: 'older', count: 1, checked_at: added } } } }))).toEqual([]);
    // One that refused the number's shape under an older release has not said whether it knows it.
    expect(await late(old({ routing: { failures: { ups: { kind: 'schema', count: 1, retry_at: added, user_error: 'carrier:invalid_input' } } } })))
      .toEqual(['ups']);
  });

  it('leaves out a carrier that refuses the number, wants an input the parcel lacks, or is asked through a metered line', async () => {
    expect(await late(old(), async (carrier) => carrier === 'ups')).toEqual([]);
    expect(await late(old({ routing: { discovered_carrier: 'transmission' } }, { tracking_number: UNCLAIMED }))).toEqual([]);
    vi.stubEnv('TRACKING_METERED_CARRIERS', 'fedex, ups');
    expect(await late(old())).toEqual([]);
  });

  it.each([
    ['added within the month', { created_at: '2026-08-20T12:00:00Z' }],
    ['filed under a carrier', { carrier: 'dhl' }],
    ['delivered', { current_stage: 'delivered' }],
    ['returned', { current_stage: 'returned' }],
    ['archived', { archived_at: '2026-09-01T12:00:00Z' }],
  ])('is not one %s', async (_label, values) => {
    expect(lateUnfiled(old({}, values), now)).toBe(false);
    expect(await late(old({}, values))).toEqual([]);
  });
});
