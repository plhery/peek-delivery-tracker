import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChallengeError, InvalidInputError, NoHistoryError, NotFoundError, RateLimitedError, SchemaError, TransportError } from 'universal-parcel-scraper';
import * as scraper from 'universal-parcel-scraper';
import { UpstreamHttpError } from 'universal-parcel-scraper/node';
import { askedProviders } from './providerPolicy';
import { catalogRules, minimumInterval, quietUntil, RoutingDeferred, routingState, TrackingRouter } from './trackingRouting';
import type { JsonObject } from './types';
import * as metrics from './metrics';
import * as monitoring from './observability';

// Keep the published plan configurable without changing the scraper's other exports.
vi.mock(import('universal-parcel-scraper'), async importOriginal => ({ ...await importOriginal() }));

const HOUR = 3_600_000;
const success = '2026-09-10T10:00:00.000Z';
const parcel = (routing: JsonObject = {}): JsonObject => ({
  id: 'hourly', carrier: 'la-poste', tracking_number: 'TEST1234', current_stage: 'in_transit',
  sync_status: 'ok', last_synced_at: success,
  carrier_data: { routing: { version: 1, configured_carrier: 'la-poste', last_success_at: success, ...routing } },
});
function setup(time = '2026-09-10T11:00:00.000Z') {
  vi.spyOn(monitoring, 'reportRoutingEvent').mockImplementation(() => undefined);
  let now = new Date(time);
  const direct = vi.fn().mockRejectedValue(new Error('carrier down'));
  const universal = vi.fn().mockRejectedValue(new Error('provider down'));
  const health = {
    acquireTrackingProvider: vi.fn().mockResolvedValue({ token: 'lease', retry_at: time }),
    finishTrackingProvider: vi.fn().mockResolvedValue(undefined),
  };
  const router = () => new TrackingRouter({ direct, universal, health, now: () => now, providers: askedProviders() });
  return { direct, universal, health, router, advance: (ms: number) => { now = new Date(now.getTime() + ms); } };
}
async function missed(router: TrackingRouter, snapshot: JsonObject, scheduled = false): Promise<RoutingDeferred> {
  try { await router.fetch(snapshot, scheduled); }
  catch (error) { if (error instanceof RoutingDeferred) return error; throw error; }
  throw new Error('Expected every source to fail');
}
afterEach(() => vi.restoreAllMocks());
// These checks count La Poste and the providers its evidence names: Ordertracker, 17TRACK and Ship24, whatever release
// the app runs.
beforeEach(() => {
  const plan = scraper.universalPlan;
  vi.spyOn(scraper, 'universalPlan').mockImplementation((options) => {
    const planned = plan(options);
    return { ...planned, sources: planned.sources.filter((source) => ['Ordertracker', '17TRACK', 'Ship24', 'Track123', 'Postal Ninja'].includes(source)) };
  });
});

it('notes when the carrier last answered by listing the parcel without a scan, and keeps that through a failed check', async () => {
  const run = setup();
  run.direct.mockRejectedValue(new NoHistoryError('La Poste', 'La Poste lists the parcel without a scan', { reason: 'listed' }));
  const listed = await missed(run.router(), parcel());
  expect(listed.routing).toMatchObject({ last_success_at: success, listed_at: '2026-09-10T11:00:00.000Z' });
  run.advance(HOUR);
  run.direct.mockRejectedValue(new TransportError('La Poste'));
  const failed = await missed(run.router(), parcel(listed.routing));
  expect(failed.routing).toMatchObject({ last_success_at: success, listed_at: '2026-09-10T11:00:00.000Z' });
  expect((await missed(setup().router(), parcel())).routing).not.toHaveProperty('listed_at');
});

it('keeps an hourly parcel clear after one missed check, shows the chip after two, and clears on recovery', async () => {
  const run = setup();
  const first = await missed(run.router(), parcel());
  expect(first).toMatchObject({ stale: false, attempted: 4, routing: { consecutive_failures: 1, last_success_at: success } });
  run.advance(HOUR);
  const second = await missed(run.router(), parcel(first.routing));
  expect(second).toMatchObject({ stale: true, routing: { consecutive_failures: 2, last_success_at: success } });
  run.advance(HOUR);
  run.direct.mockResolvedValue({ result: { status: 'in_transit', current_stage: 'in_transit' },
    sourceCarrierId: 'la-poste', swissPostReady: null, handoffFallbackErrorType: null });
  const recovered = await run.router().fetch(parcel(second.routing), false);
  expect(recovered.result.routing).toMatchObject({ consecutive_failures: 0, last_success_at: '2026-09-10T13:00:00.000Z' });
  run.advance(HOUR);
  run.direct.mockRejectedValue(new Error('carrier down'));
  expect(await missed(run.router(), parcel(recovered.result.routing as JsonObject)))
    .toMatchObject({ stale: false, routing: { consecutive_failures: 1 } });
});

it.each([
  ['2026-09-10T10:15:00Z', '2026-09-10T10:00:00Z', HOUR],
  ['2026-09-10T23:15:00Z', '2026-09-10T23:00:00Z', HOUR],
])('keeps the freshness window for frequently checked parcels at %s', async (start, lastSuccess, window) => {
  const run = setup(start);
  let snapshot = parcel({ last_success_at: lastSuccess });
  for (let elapsed = 15 * 60_000; elapsed < window; elapsed += 15 * 60_000) {
    // Clear provider cooldowns so this models actual checks at the chosen cadence.
    const error = await missed(run.router(), snapshot);
    expect(error.stale).toBe(false);
    snapshot = parcel({ ...error.routing, failures: {} });
    run.advance(15 * 60_000);
  }
  expect(await missed(run.router(), snapshot)).toMatchObject({ stale: true });
});

it.each([0, 1, 2])('leaves a streak of %s unchanged when no source is contacted', async (streak) => {
  const run = setup();
  const failures = Object.fromEntries(['la-poste', 'Ordertracker', 'Ship24', '17TRACK'].map(source => [source,
    { count: 1, kind: 'transport', retry_at: '2026-09-10T13:00:00Z' }]));
  expect(await missed(run.router(), parcel({ consecutive_failures: streak, failures })))
    .toMatchObject({ stale: streak >= 2, attempted: 0, routing: { consecutive_failures: streak } });
  expect(run.direct).not.toHaveBeenCalled();
  expect(run.universal).not.toHaveBeenCalled();
});

it('counts an early rate-limit deferral and resets the streak when a fallback succeeds', async () => {
  const run = setup('2026-09-10T10:15:00Z');
  run.direct.mockRejectedValue(new UpstreamHttpError('La Poste', 429));
  const first = await missed(run.router(), parcel());
  expect(first).toMatchObject({ stale: false, attempted: 1, routing: { consecutive_failures: 1 } });
  expect(run.universal).not.toHaveBeenCalled();
  run.advance(HOUR);
  run.universal.mockResolvedValue({ status: 'in_transit', current_stage: 'in_transit' });
  expect((await run.router().fetch(parcel(first.routing), false)).result.routing)
    .toMatchObject({ consecutive_failures: 0 });
});

it('gives a parcel with no previous success one missed check of grace', async () => {
  const run = setup();
  expect(await missed(run.router(), { id: 'new', carrier: 'la-poste', tracking_number: 'TEST1234', current_stage: 'pending' }))
    .toMatchObject({ stale: false, routing: { consecutive_failures: 1 } });
});

it.each([undefined, -1, 1.5, '2', Number.MAX_SAFE_INTEGER + 1])('starts malformed or absent streaks from zero: %s', (streak) => {
  expect(routingState(parcel({ consecutive_failures: streak })).consecutive_failures).toBe(0);
});

it('resets a streak when the configured carrier changes', () => {
  expect(routingState(parcel({ configured_carrier: 'dhl', consecutive_failures: 2 })).consecutive_failures).toBe(0);
});

it('defers a check our own pacing refused to when the next search frees up, asking no provider and counting no failure', async () => {
  const run = setup('2026-09-10T10:40:00.000Z');
  run.direct.mockRejectedValue(new RateLimitedError('Poste Italiane', 40 * 60_000, 'Searched as often as an hour allows',
    { reason: 'self_paced' }));
  const paced = await missed(run.router(), parcel({ consecutive_failures: 1 }));
  expect(paced).toMatchObject({ stale: false, attempted: 0,
    routing: { consecutive_failures: 1, next_check_at: '2026-09-10T11:20:00.000Z', slot_minute: 20, paced_turn: true } });
  expect(paced.routing.failures).toEqual({});
  expect(run.direct).toHaveBeenCalledTimes(1);
  expect(run.universal).not.toHaveBeenCalled();
  expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('paced_deferred', expect.objectContaining({ provider: 'la-poste' }));
  // The carrier's own rate limit, which carries no reason, is a failed check that providers answer for.
  run.advance(20 * 60_000);
  run.direct.mockRejectedValue(new RateLimitedError('Poste Italiane', 20 * 60_000, 'Too many requests'));
  const limited = await missed(run.router(), parcel({ consecutive_failures: 1, paced_turn: true }));
  expect(limited).toMatchObject({ attempted: 4, routing: { consecutive_failures: 2, failures: { 'la-poste': { kind: 'rate_limited' } } } });
  expect(limited.routing.slot_minute).toBeUndefined();
  expect(limited.routing.paced_turn).toBeUndefined();
  expect(run.universal).toHaveBeenCalled();
});

it('brings a check our own pacing refused back at the turn it is given, its later hours at that minute', async () => {
  const run = setup('2026-09-10T10:40:00.000Z');
  run.direct.mockRejectedValue(new RateLimitedError('Poste Italiane', 8 * 60_000, 'Searched as often as an hour allows',
    { reason: 'self_paced' }));
  const pacedTurn = vi.fn().mockReturnValue(Date.parse('2026-09-10T10:52:00.000Z'));
  const router = new TrackingRouter({ direct: run.direct, universal: run.universal, health: run.health,
    now: () => new Date('2026-09-10T10:40:00.000Z'), pacedTurn });
  const paced = await missed(router, parcel());
  expect(pacedTurn).toHaveBeenCalledWith('la-poste', Date.parse('2026-09-10T10:48:00.000Z'));
  expect(paced.routing).toMatchObject({ next_check_at: '2026-09-10T10:52:00.000Z', slot_minute: 52, paced_turn: true });
});

describe('a parcel our own pacing refuses once nothing has answered for an hour', () => {
  const owned = (routing: JsonObject = {}): JsonObject => ({ ...parcel(routing), user_id: 'owner', one_off: false });
  const outage = () => new RateLimitedError('USPS', 5 * 60_000, 'Outage page on both routes; no read until the pause ends',
    { reason: 'self_paced' });

  it('asks the providers meanwhile, counting no failure of the carrier', async () => {
    const run = setup();
    run.direct.mockRejectedValue(outage());
    run.universal.mockResolvedValue({ status: 'in_transit', current_stage: 'in_transit' });
    const answered = await run.router().fetch(owned(), true);
    expect(run.direct).toHaveBeenCalledTimes(1);
    expect(run.universal).toHaveBeenCalled();
    expect(answered.result.routing).toMatchObject({ consecutive_failures: 0, last_success_at: '2026-09-10T11:00:00.000Z' });
    expect((answered.result.routing as JsonObject).failures).not.toHaveProperty('la-poste');
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('paced_fallback', expect.objectContaining({ provider: 'la-poste' }));
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('paced_deferred', expect.anything());
  });

  it('comes back when the carrier frees up if no provider answers', async () => {
    const run = setup();
    run.direct.mockRejectedValue(outage());
    const unanswered = await missed(run.router(), owned({ consecutive_failures: 1 }), true);
    expect(run.universal).toHaveBeenCalled();
    expect(unanswered).toMatchObject({ attempted: 3, routing: { consecutive_failures: 2, next_check_at: '2026-09-10T11:05:00.000Z' } });
    expect(unanswered.routing.failures).not.toHaveProperty('la-poste');
  });

  it('leaves a parcel looked up without an account waiting for the carrier until the pauses have lasted an hour', async () => {
    const run = setup();
    run.direct.mockRejectedValue(outage());
    const looked = (routing: JsonObject = {}) => ({ ...owned(routing), user_id: null, one_off: true });
    const paced = await missed(run.router(), looked(), true);
    expect(paced).toMatchObject({ attempted: 0, routing: { next_check_at: '2026-09-10T11:05:00.000Z', paced_since: '2026-09-10T11:00:00.000Z' } });
    run.advance(59 * 60_000);
    const still = await missed(run.router(), looked(paced.routing), true);
    expect(still.routing.paced_since).toBe('2026-09-10T11:00:00.000Z');
    expect(run.universal).not.toHaveBeenCalled();
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('paced_deferred', expect.objectContaining({ provider: 'la-poste' }));
    run.advance(60_000);
    run.universal.mockResolvedValue({ status: 'in_transit', current_stage: 'in_transit' });
    const answered = await run.router().fetch(looked(still.routing), true);
    expect(run.universal).toHaveBeenCalled();
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('paced_fallback', expect.objectContaining({ provider: 'la-poste' }));
    // An answer ends the wait: the next pause starts another.
    expect(answered.result.routing).toMatchObject({ consecutive_failures: 0, last_success_at: '2026-09-10T12:00:00.000Z' });
    expect(answered.result.routing).not.toHaveProperty('paced_since');
  });

  it('asks the providers at once for a first check someone waits for, without an account too', async () => {
    const run = setup();
    run.direct.mockRejectedValue(outage());
    run.universal.mockResolvedValue({ status: 'in_transit', current_stage: 'in_transit' });
    const added = { id: 'new', user_id: null, one_off: true, carrier: 'la-poste', tracking_number: 'TEST1234', current_stage: 'pending' };
    const answered = await run.router().fetch(added, false);
    expect(run.universal).toHaveBeenCalled();
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('paced_fallback', expect.objectContaining({ provider: 'la-poste' }));
    // The carrier is asked again once its pause ends.
    expect(answered.result.routing).toMatchObject({ direct_retry_at: '2026-09-10T11:05:00.000Z' });
    expect(answered.result.routing).not.toHaveProperty('paced_since');
  });

  it('leaves such a parcel to the carrier\'s turn on a scheduled check, and once something has answered', async () => {
    const run = setup();
    run.direct.mockRejectedValue(outage());
    const looked = { user_id: null, one_off: true };
    await missed(run.router(), { ...looked, id: 'new', carrier: 'la-poste', tracking_number: 'TEST1234', current_stage: 'pending' }, true);
    await missed(run.router(), { ...parcel(), ...looked }, false);
    expect(run.universal).not.toHaveBeenCalled();
  });
});

describe('the carrier that answers for a parcel failing in passing', () => {
  const answered = (routing: JsonObject = {}, values: JsonObject = {}): JsonObject => {
    const base = parcel({ confirmed_carrier: 'la-poste', confirmed_number: 'TEST1234', ...routing });
    return { ...base, ...values, carrier_data: { ...(base.carrier_data as JsonObject), ...(values.carrier_data as JsonObject | undefined) } };
  };

  it('waits for its retry on scheduled checks, and asks the providers once its last answer is an hour old', async () => {
    const run = setup('2026-09-10T10:20:00.000Z');
    const first = await missed(run.router(), answered(), true);
    expect(first).toMatchObject({ stale: false, attempted: 1, awaitsCarrier: true, routing: { consecutive_failures: 1,
      next_check_at: '2026-09-10T10:35:00.000Z', failures: { 'la-poste': { kind: 'transport' } } } });
    expect(monitoring.reportRoutingEvent).toHaveBeenCalledWith('carrier_retry_awaited', expect.objectContaining({ provider: 'la-poste' }));
    run.advance(15 * 60_000);
    // Its second wait would outlast the hour: the check comes back when the answer is an hour old.
    const second = await missed(run.router(), answered(first.routing), true);
    expect(second).toMatchObject({ stale: false, attempted: 1, routing: { consecutive_failures: 2, next_check_at: '2026-09-10T11:00:00.000Z' } });
    expect(run.universal).not.toHaveBeenCalled();
    run.advance(25 * 60_000);
    expect(await missed(run.router(), answered(second.routing), true)).toMatchObject({ awaitsCarrier: false });
    expect(run.direct).toHaveBeenCalledTimes(2);
    expect(run.universal).toHaveBeenCalled();
  });

  it('spares an hourly parcel the providers for one missed check, not for a second', async () => {
    const run = setup();
    const first = await missed(run.router(), answered(), true);
    expect(first).toMatchObject({ stale: false, attempted: 1, routing: { consecutive_failures: 1, next_check_at: '2026-09-10T11:15:00.000Z' } });
    expect(run.universal).not.toHaveBeenCalled();
    run.advance(HOUR);
    expect(await missed(run.router(), answered(first.routing), true)).toMatchObject({ stale: true, routing: { consecutive_failures: 2 } });
    expect(run.direct).toHaveBeenCalledTimes(2);
    expect(run.universal).toHaveBeenCalled();
  });

  it.each([
    ['a refresh by hand', {}, false],
    ['a parcel out for delivery', { current_stage: 'out_for_delivery' }, true],
    ['a parcel a provider answers for', { carrier_data: { tracking_provider: 'Ordertracker' } }, true],
  ])('asks the providers at once on %s', async (_name, values, scheduled) => {
    const run = setup('2026-09-10T10:20:00.000Z');
    await missed(run.router(), answered({}, values), scheduled);
    expect(run.universal).toHaveBeenCalled();
    expect(monitoring.reportRoutingEvent).not.toHaveBeenCalledWith('carrier_retry_awaited', expect.anything());
  });

  it('asks the providers at once when the carrier cannot read its own answer', async () => {
    const run = setup('2026-09-10T10:20:00.000Z');
    run.direct.mockRejectedValue(new TypeError('Unexpected answer'));
    await missed(run.router(), answered(), true);
    expect(run.universal).toHaveBeenCalled();
  });
});

describe('a check every source sits out', () => {
  const waiting = (turns: Record<string, string>, kind = 'no_history') => Object.fromEntries(Object.entries(turns)
    .map(([source, retry]) => [source, { count: 3, kind, retry_at: retry }]));
  const turns = { 'la-poste': '2026-09-10T15:00:00Z', Ordertracker: '2026-09-10T17:00:00Z', Ship24: '2026-09-11T11:00:00Z', '17TRACK': '2026-09-10T14:30:00Z' };

  it('holds the scheduled checks until the earliest turn, a day at most', async () => {
    const run = setup();
    const held = await missed(run.router(), parcel({ failures: waiting(turns) }), true);
    expect(held).toMatchObject({ attempted: 0, routing: { next_check_at: '2026-09-10T12:00:00.000Z', quiet_until: '2026-09-10T14:30:00.000Z' } });
    expect(quietUntil(parcel(held.routing))).toBe(Date.parse('2026-09-10T14:30:00Z'));
    const later = Object.fromEntries(Object.keys(turns).map((source) => [source, '2026-09-13T00:00:00Z']));
    expect((await missed(run.router(), parcel({ failures: waiting(later) }), true)).routing.quiet_until).toBe('2026-09-11T11:00:00.000Z');
  });

  it.each([
    ['whose turn comes by the next check', { '17TRACK': '2026-09-10T11:40:00Z' }],
    ['the check asks', {}],
  ])('leaves the hourly check, and drops an earlier hold, beside a source %s', async (_, own) => {
    const run = setup();
    const others = Object.fromEntries(Object.entries(turns).filter(([source]) => source !== '17TRACK'));
    const free = await missed(run.router(), parcel({ rules: catalogRules(), quiet_until: '2026-09-10T14:30:00.000Z',
      failures: waiting({ ...others, ...own }) }), true);
    expect(free.routing.quiet_until).toBeUndefined();
    expect(quietUntil(parcel(free.routing))).toBe(0);
  });

  it.each([
    ['its failure', { failures: { 'la-poste': { count: 1, kind: 'transport', retry_at: '2026-09-10T13:00:00Z' } } }],
    ['its own wait while a provider serves the parcel', { preferred_provider: 'Ship24', preferred_number: 'TEST1234', direct_retry_at: '2026-09-10T13:00:00Z' }],
  ])('counts the filed carrier\'s turn after %s, and no provider waiting for a postcode the parcel lacks', async (_, carrier: JsonObject) => {
    const run = setup();
    const failures = { ...waiting({ Ship24: '2026-09-10T16:00:00Z', '17TRACK': '2026-09-10T16:00:00Z' }),
      ...waiting({ Ordertracker: '2026-09-10T10:00:00Z' }, 'input_required'), ...carrier.failures as JsonObject };
    const held = await missed(run.router(), parcel({ rules: catalogRules(), ...carrier, failures }), true);
    expect(held).toMatchObject({ attempted: 0, routing: { quiet_until: '2026-09-10T13:00:00.000Z' } });
    expect(run.direct).not.toHaveBeenCalled();
    expect(run.universal).not.toHaveBeenCalled();
  });

  it('ends when the owner\'s input or a new carrier drops the next check, or a release ends a carrier\'s wait', () => {
    const held = { rules: catalogRules(), next_check_at: '2026-09-10T12:00:00.000Z', quiet_until: '2026-09-10T14:30:00.000Z',
      failures: waiting(turns) };
    const until = Date.parse('2026-09-10T14:30:00Z');
    expect(quietUntil(parcel(held))).toBe(until);
    expect(quietUntil(parcel({ ...held, next_check_at: undefined }))).toBe(0);
    expect(quietUntil({ ...parcel(held), carrier: 'dhl' })).toBe(0);
    // A release keeps it, unless it ends a carrier's wait.
    expect(quietUntil(parcel({ ...held, rules: 'older' }))).toBe(until);
    expect(quietUntil(parcel({ ...held, rules: 'older', failures: { ...held.failures, ...waiting({ 'la-poste': '2026-09-10T15:00:00Z' }, 'schema') } }))).toBe(0);
    // The carrier's own wait while a provider serves the parcel ends, down to its failure's turn.
    const served = { ...held, rules: 'older', preferred_provider: 'Ship24', direct_retry_at: '2026-09-10T16:00:00Z' };
    expect(quietUntil(parcel(served))).toBe(Date.parse('2026-09-10T14:30:00Z'));
    expect(quietUntil(parcel({ ...served, failures: { ...held.failures, ...waiting({ 'la-poste': '2026-09-10T12:30:00Z' }) } })))
      .toBe(Date.parse('2026-09-10T12:30:00Z'));
    expect(quietUntil(parcel({ ...served, failures: { ...held.failures, 'la-poste': undefined } }))).toBe(0);
    // A wait that no turn counted, or one a carrier opening a browser keeps, holds.
    expect(quietUntil(parcel({ ...held, rules: 'older', direct_retry_at: '2026-09-10T15:00:00Z' }))).toBe(until);
    expect(quietUntil({ ...parcel({ ...served, configured_carrier: 'fedex' }), carrier: 'fedex' })).toBe(until);
  });

  it('holds a carrier\'s failed number through a release while every provider waits its turn', async () => {
    // A FedEx parcel no source has answered for two days: FedEx's own lookup cannot place the
    // number and every provider waits after finding nothing. Releases come between the checks.
    const run = setup();
    const router = new TrackingRouter({ direct: run.direct, universal: run.universal, health: run.health, providers: askedProviders(),
      now: () => new Date('2026-09-10T11:00:00.000Z'), enablePostalNinja: true, enableTrack123: true });
    const failures = {
      fedex: { count: 12, kind: 'transport', user_error: 'carrier:indeterminate', retry_at: '2026-09-10T15:00:00Z' },
      ...Object.fromEntries(Object.entries({ Ordertracker: '2026-09-10T15:00:00Z', Track123: '2026-09-10T14:00:00Z',
        '17TRACK': '2026-09-10T16:00:00Z', 'Postal Ninja': '2026-09-10T16:00:00Z' })
        .map(([source, retry]) => [source, { count: 12, kind: 'no_history', retry_at: retry }])),
      Ship24: { count: 3, kind: 'not_found', retry_at: '2026-09-11T09:00:00Z' },
    };
    const fedex = (routing: JsonObject): JsonObject => ({ id: 'fedex', carrier: 'fedex', tracking_number: 'TEST1234',
      current_stage: 'registered', sync_status: 'ok', last_synced_at: '2026-09-10T10:00:00.000Z',
      carrier_data: { routing: { version: 1, configured_carrier: 'fedex', last_success_at: '2026-09-08T11:00:00.000Z',
        consecutive_failures: 20, ...routing } } });
    const held = await missed(router, fedex({ rules: catalogRules(), failures, direct_retry_at: '2026-09-10T15:00:00Z' }), true);
    expect(held).toMatchObject({ attempted: 0, routing: { quiet_until: '2026-09-10T14:00:00.000Z' } });
    expect(run.direct).not.toHaveBeenCalled();
    expect(run.universal).not.toHaveBeenCalled();
    expect(quietUntil(fedex({ ...held.routing, rules: 'older' }))).toBe(Date.parse('2026-09-10T14:00:00Z'));
  });
});

it.each([
  ['the number alone', {}, {}, [1, 2, 4, 24, 24]],
  ['the number with a postcode', { dpd_postcode: '75001' }, {}, [1, 2, 4, 6, 6]],
  // Its first refusal after five checks that found nothing waits as long as a sixth failure in a row.
  ['the number after finding nothing for it', {}, { failures: { Ship24: { count: 5, kind: 'no_history', retry_at: '2026-09-10T11:00:00Z' } } },
    [6, 24]],
])('backs a provider off to a day after it refused %s again', async (_, input: JsonObject, earlier: JsonObject, hours) => {
  const run = setup();
  run.universal.mockImplementation(async (source: string) => { throw new InvalidInputError(source, `Invalid ${source} tracking number`); });
  let routing: JsonObject = earlier;
  let at = Date.parse('2026-09-10T11:00:00Z');
  const waits: number[] = [];
  for (let check = 0; check < hours.length; check++) {
    const snapshot = { ...parcel({ configured_carrier: 'unknown', last_success_at: undefined, ...routing }), carrier: 'unknown',
      current_stage: 'pending', ...input };
    routing = (await missed(run.router(), snapshot)).routing;
    const failure = (routing.failures as Record<string, { kind: string; retry_at: string }>).Ship24!;
    expect(failure.kind).toBe('invalid_input');
    const wait = Date.parse(failure.retry_at) - at;
    waits.push(wait / HOUR);
    // The next check comes at the provider's turn.
    run.advance(wait);
    at += wait;
  }
  expect(waits).toEqual(hours);
});

it.each([
  ['transport', false],
  ['rate_limited', false],
  ['not_found', true],
])('ends an earlier %s failure of the carrier a handoff asked when it answers in the same lookup: kept %s', async (kind, kept) => {
  const run = setup();
  const scan = { stage: 'in_transit', status: 'in_transit', timestamp: '2026-09-10T10:30:00Z' };
  run.direct.mockResolvedValue({ result: { status: 'in_transit', current_stage: 'in_transit', events: [scan] },
    sourceCarrierId: 'dhl', swissPostReady: null, handoffFallbackErrorType: null,
    earlierResult: { status: 'in_transit', current_stage: 'in_transit', events: [] }, earlierCarrierId: 'jrt' });
  const dhl = { count: 3, kind, retry_at: '2026-09-10T10:30:00.000Z' };
  const filed = { ...parcel({ configured_carrier: 'jrt', failures: { jrt: { count: 1, kind: 'transport', retry_at: success }, dhl } }),
    carrier: 'jrt' };
  const { result } = await run.router().fetch(filed, true);
  const failures = (result.routing as JsonObject).failures as JsonObject;
  expect(failures.jrt).toBeUndefined();
  expect(failures.dhl).toEqual(kept ? dhl : undefined);
});

describe('the first missed check of a parcel nothing has answered for over 3 h', () => {
  // Four hours before the checks below, at 11:00.
  const old = '2026-09-10T07:00:00.000Z';
  const answer = { result: { status: 'in_transit', current_stage: 'in_transit' },
    sourceCarrierId: 'la-poste', swissPostReady: null, handoffFallbackErrorType: null };
  const at = (routing: JsonObject) => Date.parse(String(routing.next_check_at));

  it('brings the next check forward, within the hour, and shows no chip when that check answers', async () => {
    const run = setup();
    const first = await missed(run.router(), parcel({ last_success_at: old, slot_minute: 40 }), true);
    expect(first).toMatchObject({ stale: false, attempted: 4, routing: { consecutive_failures: 1, early_recheck: true, slot_minute: 40 } });
    const wait = at(first.routing) - Date.parse('2026-09-10T11:00:00Z');
    expect(wait).toBeGreaterThan(0);
    expect(wait).toBeLessThanOrEqual(HOUR);
    run.advance(wait);
    run.direct.mockResolvedValue(answer);
    const { result } = await run.router().fetch(parcel(first.routing), true);
    expect(result.routing).toMatchObject({ consecutive_failures: 0, slot_minute: 40 });
    expect(result.routing).not.toHaveProperty('early_recheck');
  });

  it('shows the chip when that check fails too, and brings no later check forward', async () => {
    const run = setup();
    const first = await missed(run.router(), parcel({ last_success_at: old }), true);
    run.advance(at(first.routing) - Date.parse('2026-09-10T11:00:00Z'));
    const second = await missed(run.router(), parcel({ ...first.routing, failures: {} }), true);
    expect(second).toMatchObject({ stale: true, routing: { consecutive_failures: 2 } });
    expect(second.routing).not.toHaveProperty('early_recheck');
    run.advance(3 * HOUR);
    const third = await missed(run.router(), parcel({ ...second.routing, failures: {} }), true);
    expect(third).toMatchObject({ stale: true, routing: { consecutive_failures: 3 } });
    expect(third.routing).not.toHaveProperty('early_recheck');
  });

  it.each([
    ['answered within 3 h', { last_success_at: '2026-09-10T09:00:00.000Z' }],
    ['never answered', { last_success_at: undefined }],
    ['already missing checks', { last_success_at: old, consecutive_failures: 1 }],
  ])('leaves a parcel %s to its cadence', async (_, routing: JsonObject) => {
    const run = setup();
    const snapshot = parcel(routing);
    if (routing.last_success_at === undefined) snapshot.sync_status = 'waiting';
    const missedCheck = await missed(run.router(), snapshot, true);
    expect(missedCheck.routing).not.toHaveProperty('early_recheck');
  });

  it('waits for the earliest turn a source is free when every source waits past the next check', async () => {
    const run = setup();
    // The providers are free at 11:40, La Poste at 11:50: the check waits for La Poste rather than ask a provider alone.
    run.direct.mockRejectedValue(new RateLimitedError('La Poste', 50 * 60_000, 'Too many requests'));
    run.universal.mockRejectedValue(new RateLimitedError('Provider', 40 * 60_000, 'Too many requests'));
    const held = await missed(run.router(), parcel({ last_success_at: old }), true);
    expect(held).toMatchObject({ stale: false, routing: { consecutive_failures: 1, early_recheck: true,
      next_check_at: '2026-09-10T11:40:00.000Z', quiet_until: '2026-09-10T11:50:00.000Z' } });
  });

  it('shows the chip at once when no source is free within the hour', async () => {
    const run = setup();
    run.direct.mockRejectedValue(new RateLimitedError('La Poste', 3 * HOUR, 'Too many requests'));
    run.universal.mockRejectedValue(new RateLimitedError('Provider', 3 * HOUR, 'Too many requests'));
    const held = await missed(run.router(), parcel({ last_success_at: old }), true);
    expect(held).toMatchObject({ stale: true, routing: { consecutive_failures: 1, quiet_until: '2026-09-10T14:00:00.000Z' } });
    expect(held.routing).not.toHaveProperty('early_recheck');
  });
});

describe('a new parcel whose own carrier refuses its first ask with a 429, or fails in passing', () => {
  const FIRST = Date.parse('2026-09-10T11:00:00Z');
  const added = (routing: JsonObject = {}, changes: JsonObject = {}): JsonObject => ({ id: 'added', carrier: 'royal-mail',
    tracking_number: 'TEST1234', current_stage: 'pending', sync_status: 'pending', last_synced_at: null, user_id: 'owner', one_off: false,
    created_at: '2026-09-10T10:59:00.000Z', carrier_data: { routing }, ...changes });
  const later = (routing: JsonObject) => added(routing, { sync_status: 'waiting', last_synced_at: '2026-09-10T11:00:10.000Z' });
  const at = (routing: JsonObject) => Date.parse(String(routing.next_check_at));
  const answer = (stage: string) => ({ result: { status: stage, current_stage: stage }, sourceCarrierId: 'royal-mail', swissPostReady: null,
    handoffFallbackErrorType: null });
  const refusing = (waitMs = 0) => {
    const run = setup();
    run.direct.mockRejectedValue(new RateLimitedError('Royal Mail', waitMs));
    const counted = vi.spyOn(metrics, 'recordFirstRefusal').mockImplementation(() => undefined);
    return { ...run, counted };
  };

  it.each([
    ['15 minutes', 0, 15],
    ['the wait it names', 40 * 60_000, 40],
  ])('asks the carrier again once after %s, then keeps to the usual schedule', async (_, waitMs, minutes) => {
    const run = refusing(waitMs);
    const first = await missed(run.router(), added());
    expect(first.routing.first_refused).toEqual({ carrier: 'royal-mail', due: true });
    expect(at(first.routing) - FIRST).toBe(minutes * 60_000);
    run.advance(minutes * 60_000);
    const second = await missed(run.router(), later(first.routing), true);
    expect(run.direct).toHaveBeenCalledTimes(2);
    expect(second.routing.first_refused).toEqual({ carrier: 'royal-mail', due: false });
    // Once per parcel: no later refusal brings a check forward.
    run.advance(HOUR);
    const third = await missed(run.router(), later(second.routing), true);
    expect(run.direct).toHaveBeenCalledTimes(3);
    expect(third.routing.first_refused).toEqual({ carrier: 'royal-mail', due: false });
    expect(run.counted.mock.calls).toEqual([['royal-mail', 'rate_limit', 'due'], ['royal-mail', 'rate_limit', 'refused']]);
  });

  it.each([
    ['scans', 'in_transit', true, 'scans'],
    ['its label', 'registered', true, 'no_scans'],
    ['scans to someone who asked first', 'in_transit', false, 'sooner'],
  ])('counts the second ask that gives %s', async (_, stage, scheduled, outcome) => {
    const run = refusing();
    const first = await missed(run.router(), added());
    run.advance(15 * 60_000);
    run.direct.mockResolvedValue(answer(stage));
    const { result } = await run.router().fetch(later(first.routing), scheduled);
    expect(result.routing).toMatchObject({ first_refused: { carrier: 'royal-mail', due: false } });
    expect(run.counted.mock.calls).toEqual([['royal-mail', 'rate_limit', 'due'], ['royal-mail', 'rate_limit', outcome]]);
  });

  it('keeps the turn through a refresh made before the wait is over, and through the carrier\'s rest', async () => {
    const run = refusing();
    const first = await missed(run.router(), added());
    run.advance(5 * 60_000);
    const refreshed = await missed(run.router(), later(first.routing));
    expect(run.direct).toHaveBeenCalledOnce();
    expect(refreshed.routing.first_refused).toEqual({ carrier: 'royal-mail', due: true });
    expect(at(refreshed.routing)).toBeGreaterThanOrEqual(at(first.routing));
    run.advance(at(refreshed.routing) - FIRST - 5 * 60_000);
    const restEnd = at(refreshed.routing) + 2 * 60_000;
    const resting = new TrackingRouter({ direct: run.direct, universal: run.universal, health: run.health, providers: askedProviders(),
      now: () => new Date(at(refreshed.routing)), restsUntil: () => restEnd });
    const rested = await missed(resting, later(refreshed.routing), true);
    expect(run.direct).toHaveBeenCalledOnce();
    expect(rested.routing).toMatchObject({ first_refused: { due: true }, paced_turn: true, next_check_at: new Date(restEnd).toISOString() });
    expect(run.counted.mock.calls).toEqual([['royal-mail', 'rate_limit', 'due']]);
  });

  it.each([
    ['a wait over an hour', new RateLimitedError('Royal Mail', 2 * HOUR), {}],
    ['another failure', new UpstreamHttpError('Royal Mail', 502), {}],
    ['a carrier that failed for it before', new RateLimitedError('Royal Mail'),
      { failures: { 'royal-mail': { count: 1, kind: 'not_found', retry_at: '2026-09-10T10:00:00.000Z' } } }],
    ['a parcel something answered for', new RateLimitedError('Royal Mail'), { last_success_at: '2026-09-10T09:00:00.000Z' }],
  ])('brings no check forward for %s', async (_, error, routing: JsonObject) => {
    const run = refusing();
    run.direct.mockRejectedValue(error);
    const first = await missed(run.router(), added({ version: 1, configured_carrier: 'royal-mail', ...routing }));
    expect(run.direct).toHaveBeenCalledOnce();
    expect(first.routing.first_refused).toBeUndefined();
    expect(run.counted).not.toHaveBeenCalled();
  });

  const lost = (carrier = 'la-poste', routing: JsonObject = {}) => added(routing, { carrier });
  const lostLater = (routing: JsonObject) => ({ ...later(routing), carrier: 'la-poste' });

  it.each([
    ['its site does not answer', new TransportError('La Poste'), [10, 20, 30, 60]],
    ['its site answers 503', new UpstreamHttpError('La Poste', 503), [10, 20, 30, 60]],
    ['it shows a bot check', new ChallengeError('La Poste', 'a bot check'), [10, 20, 30, 60]],
    ['it names a longer wait', new UpstreamHttpError('La Poste', 503, 25 * 60_000), [25, 25, 30, 60]],
  ])('asks a carrier again four times over two hours while %s', async (_, error, waits) => {
    const run = refusing();
    run.direct.mockRejectedValue(error);
    let passed = 0;
    let check = await missed(run.router(), lost());
    const asked = run.universal.mock.calls.length;
    for (const [repeat, minutes] of waits.entries()) {
      expect(check.routing.first_refused).toEqual({ carrier: 'la-poste', due: true, no_answer: true, ...(repeat ? { asks: repeat } : {}) });
      expect(at(check.routing) - FIRST).toBe((passed + minutes) * 60_000);
      run.advance(minutes * 60_000);
      passed += minutes;
      check = await missed(run.router(), lostLater(check.routing), true);
      expect(run.direct).toHaveBeenCalledTimes(repeat + 2);
      // The providers are left alone: each still waits its own turn.
      if (passed === 10) expect(run.universal).toHaveBeenCalledTimes(asked);
    }
    // Then the parcel keeps its usual cadence, after the wait of a second failure.
    expect(check.routing.first_refused).toMatchObject({ carrier: 'la-poste', due: false, no_answer: true });
    expect(check.routing.failures['la-poste']).toMatchObject({ count: 2 });
    expect(at(check.routing) - FIRST).toBeGreaterThanOrEqual((passed + 15) * 60_000);
    run.advance(HOUR);
    expect((await missed(run.router(), lostLater(check.routing), true)).routing.first_refused).toMatchObject({ due: false });
    expect(run.counted.mock.calls).toEqual([['la-poste', 'no_answer', 'due'], ['la-poste', 'no_answer', 'failed']]);
  });

  it.each([
    ['refuses with a 429', new RateLimitedError('La Poste'), 'refused'],
    ['does not know the number', new NotFoundError('La Poste'), 'no_scans'],
    ['refuses for an hour', Object.assign(new Error('Refused'), { status: 403 }), 'failed'],
  ])('stops once the carrier %s', async (_, error, outcome) => {
    const run = refusing();
    run.direct.mockRejectedValue(new TransportError('La Poste'));
    const first = await missed(run.router(), lost());
    run.advance(10 * 60_000);
    run.direct.mockRejectedValue(error);
    const second = await missed(run.router(), lostLater(first.routing), true);
    expect(second.routing.first_refused).toMatchObject({ due: false });
    expect(run.counted.mock.calls).toEqual([['la-poste', 'no_answer', 'due'], ['la-poste', 'no_answer', outcome]]);
  });

  it('counts the scans a carrier that had failed gives ten minutes later', async () => {
    const run = refusing();
    run.direct.mockRejectedValue(new TransportError('La Poste'));
    const first = await missed(run.router(), lost());
    // A refresh made sooner asks nobody anew and keeps the turn.
    run.advance(4 * 60_000);
    const refreshed = await missed(run.router(), lostLater(first.routing));
    expect(run.direct).toHaveBeenCalledOnce();
    expect(refreshed.routing).toMatchObject({ first_refused: { due: true }, next_check_at: first.routing.next_check_at });
    run.advance(6 * 60_000);
    run.direct.mockResolvedValue({ ...answer('in_transit'), sourceCarrierId: 'la-poste' });
    const { result } = await run.router().fetch(lostLater(refreshed.routing), true);
    expect(result.routing).toMatchObject({ first_refused: { carrier: 'la-poste', due: false } });
    expect(run.counted.mock.calls).toEqual([['la-poste', 'no_answer', 'due'], ['la-poste', 'no_answer', 'scans']]);
  });

  it.each([
    ['a refusal that waits an hour', Object.assign(new Error('Refused'), { status: 403 }), 'la-poste', {}, false],
    ['a page Peek cannot read', new SchemaError('La Poste', 'no list'), 'la-poste', {}, false],
    ['a number the carrier does not know', new NotFoundError('La Poste'), 'la-poste', {}, false],
    ['a carrier that refuses as a rule', new ChallengeError('Royal Mail', 'a bot check'), 'royal-mail', {}, false],
    ['a carrier that is resting', new ChallengeError('USPS', 'a bot check'), 'usps', {}, true],
    ['a parcel something answered for', new TransportError('La Poste'), 'la-poste', { last_success_at: '2026-09-10T09:00:00.000Z' }, false],
  ])('brings no check forward after a failure for %s', async (_, error, carrier, routing: JsonObject, rested) => {
    const run = refusing();
    run.direct.mockRejectedValue(error);
    const router = new TrackingRouter({ direct: run.direct, universal: run.universal, health: run.health, providers: askedProviders(),
      now: () => new Date(FIRST), resting: () => rested });
    const first = await missed(router, lost(carrier, { version: 1, configured_carrier: carrier, ...routing }));
    expect(run.direct).toHaveBeenCalled();
    expect(first.routing.first_refused).toBeUndefined();
    expect(run.counted).not.toHaveBeenCalled();
  });
});

describe('a new parcel filed under no carrier, when one recognition asks fails in passing', () => {
  const FIRST = Date.parse('2026-09-10T11:00:00Z');
  // Fifteen digits from 434: Yunda's, which BRT's and Ozon's parcels share.
  const unowned = (routing: JsonObject = {}, checked = false, number = '434000000000001'): JsonObject => ({ id: 'unowned', carrier: 'unknown',
    tracking_number: number, current_stage: 'pending', sync_status: checked ? 'waiting' : 'pending',
    last_synced_at: checked ? '2026-09-10T11:00:10.000Z' : null, user_id: 'owner', one_off: false,
    created_at: '2026-09-10T10:59:00.000Z', carrier_data: { routing } });
  const asking = (failing: Record<string, unknown>) => {
    const run = setup();
    const counted = vi.spyOn(metrics, 'recordFirstRefusal').mockImplementation(() => undefined);
    const recognize = vi.fn(async (carrier: string) => {
      if (failing[carrier]) throw failing[carrier];
      return { known: false };
    });
    const at = { now: FIRST };
    const router = () => new TrackingRouter({ direct: run.direct, universal: run.universal, health: run.health, providers: askedProviders(),
      now: () => new Date(at.now), recognize });
    const asked = () => recognize.mock.calls.map(([carrier]) => carrier).splice(0);
    return { ...run, router, recognize, counted, asked, failing, advance: (minutes: number) => { at.now += minutes * 60_000; } };
  };

  it('asks that carrier alone again, four times over two hours, then as before', async () => {
    const run = asking({ yunda: new TransportError('Yunda Express') });
    let check = await missed(run.router(), unowned());
    expect(run.asked()).toContain('yunda');
    const providers = run.universal.mock.calls.length;
    let passed = 0;
    for (const [repeat, minutes] of [10, 20, 30, 60].entries()) {
      expect(check.routing.first_refused).toEqual({ carrier: 'yunda', due: true, no_answer: true, ...(repeat ? { asks: repeat } : {}) });
      passed += minutes;
      expect(Date.parse(check.routing.next_check_at!) - FIRST).toBe(passed * 60_000);
      run.advance(minutes);
      run.recognize.mockClear();
      check = await missed(run.router(), unowned(check.routing, true), true);
      expect(run.asked()).toContain('yunda');
      if (repeat === 0) {
        expect(run.asked()).toEqual(['yunda']);
        expect(run.universal).toHaveBeenCalledTimes(providers);
      }
    }
    expect(check.routing.first_refused).toMatchObject({ carrier: 'yunda', due: false });
    expect(check.routing.candidate_probes!.yunda).toMatchObject({ count: 2, unanswered: true,
      retry_at: new Date(FIRST + (passed + 120) * 60_000).toISOString() });
    expect(run.counted.mock.calls).toEqual([['yunda', 'no_answer', 'due'], ['yunda', 'no_answer', 'failed']]);
  });

  it('asks it again before its interval ends, and leaves its usual turn when a provider has the parcel', async () => {
    const run = asking({ 'gls-de': new TransportError('GLS') });
    const number = '12345678901';
    expect(minimumInterval('gls-de')).toBe(HOUR);
    const first = await missed(run.router(), unowned({}, false, number));
    run.advance(10);
    run.recognize.mockClear();
    const second = await missed(run.router(), unowned(first.routing, true, number), true);
    expect(run.asked()).toEqual(['gls-de']);
    expect(second.routing.first_refused).toMatchObject({ carrier: 'gls-de', due: true, asks: 1 });
    run.universal.mockResolvedValue({ status: 'in_transit', current_stage: 'in_transit',
      events: [{ time: '2026-09-10T09:00:00.000Z', description: 'In transit' }] });
    const { result } = await run.router().fetch(unowned({}, false, number), false);
    expect(result.routing).not.toHaveProperty('first_refused');
    expect((result.routing as JsonObject).candidate_probes).toMatchObject({ 'gls-de': { count: 1, retry_at: '2026-09-10T12:10:00.000Z' } });
  });

  it('files the parcel under it once it answers', async () => {
    const run = asking({ yunda: new ChallengeError('Yunda Express', 'a bot check') });
    const first = await missed(run.router(), unowned());
    run.advance(10);
    run.recognize.mockResolvedValue({ known: true, lastActivityAt: '2026-09-10T09:00:00.000Z' } as never);
    run.direct.mockResolvedValue({ result: { status: 'in_transit', current_stage: 'in_transit',
      events: [{ time: '2026-09-10T09:00:00.000Z', description: 'In transit' }] }, sourceCarrierId: 'yunda', swissPostReady: null, handoffFallbackErrorType: null });
    const { result } = await run.router().fetch(unowned(first.routing, true), true);
    expect(result.routing).toMatchObject({ confirmed_carrier: 'yunda', first_refused: { due: false } });
    expect(run.counted.mock.calls).toEqual([['yunda', 'no_answer', 'due'], ['yunda', 'no_answer', 'scans']]);
  });

  it('keeps the turn through a refresh made sooner, and ends once the carrier does not know the number', async () => {
    const run = asking({ yunda: new TransportError('Yunda Express') });
    const first = await missed(run.router(), unowned());
    run.advance(4);
    run.recognize.mockClear();
    const refreshed = await missed(run.router(), unowned(first.routing, true));
    expect(run.asked()).not.toContain('yunda');
    expect(refreshed.routing).toMatchObject({ first_refused: { due: true }, next_check_at: first.routing.next_check_at });
    run.advance(6);
    delete run.failing.yunda;
    const second = await missed(run.router(), unowned(refreshed.routing, true), true);
    expect(second.routing.first_refused).toMatchObject({ due: false });
    expect(run.counted.mock.calls).toEqual([['yunda', 'no_answer', 'due'], ['yunda', 'no_answer', 'no_scans']]);
  });

  it.each([
    ['an answer without history', new NoHistoryError('Yunda Express')],
    ['a page Peek cannot read', new SchemaError('Yunda Express', 'no list')],
    ['a refusal that waits an hour', Object.assign(new Error('Refused'), { status: 403 })],
  ])('brings no check forward after %s', async (_, error) => {
    const run = asking({ yunda: error });
    const first = await missed(run.router(), unowned());
    expect(run.asked()).toContain('yunda');
    expect(first.routing.first_refused).toBeUndefined();
    expect(run.counted).not.toHaveBeenCalled();
  });
});

describe('a refresh by hand of a parcel its carrier does not know yet', () => {
  const HELD = '2026-09-10T15:00:00.000Z';
  const pending = (failure: JsonObject = {}, carrier = 'la-poste'): JsonObject => ({
    id: 'pending', carrier, tracking_number: 'TEST1234', current_stage: 'pending', sync_status: 'waiting',
    last_synced_at: success, created_at: '2026-09-09T10:00:00.000Z',
    carrier_data: { routing: { version: 1, configured_carrier: carrier, rules: catalogRules(), consecutive_failures: 4,
      failures: { [carrier]: { count: 4, kind: 'not_found', retry_at: HELD, ...failure },
        ...Object.fromEntries(['Ordertracker', 'Ship24', '17TRACK', 'Track123', 'Postal Ninja'].map((source) => [source,
          { count: 1, kind: 'not_found', retry_at: '2026-09-11T10:00:00.000Z' }])) } } },
  });
  const refresh = (run: ReturnType<typeof setup>, refreshed = true) => new TrackingRouter({
    direct: run.direct, universal: run.universal, health: run.health, providers: askedProviders(), now: () => new Date('2026-09-10T11:00:00.000Z'), refreshed });
  const kept = (error: RoutingDeferred) => error.routing.failures['la-poste'];

  // DHL's lookup can open a browser, La Poste's never does.
  it.each(['la-poste', 'dhl'])('asks %s before its wait is over, and shows what it now has', async (carrier) => {
    const run = setup();
    run.direct.mockResolvedValue({ result: { status: 'in_transit', current_stage: 'in_transit' },
      sourceCarrierId: carrier, swissPostReady: null, handoffFallbackErrorType: null });
    const found = await refresh(run).fetch(pending({}, carrier), false);
    expect(run.direct).toHaveBeenCalledTimes(1);
    expect(run.universal).not.toHaveBeenCalled();
    expect(found.result.current_stage).toBe('in_transit');
    expect((found.result.routing as JsonObject).failures).not.toHaveProperty(carrier);
  });

  it('leaves the wait, its count and the streak as they were when the carrier still finds nothing', async () => {
    const run = setup();
    run.direct.mockRejectedValue(new UpstreamHttpError('La Poste', 404));
    const missedCheck = await missed(refresh(run), pending());
    expect(run.direct).toHaveBeenCalledTimes(1);
    expect(kept(missedCheck)).toMatchObject({ count: 4, kind: 'not_found', retry_at: HELD });
    expect(missedCheck.routing.consecutive_failures).toBe(4);
  });

  it.each<[string, () => Error, string]>([
    ['a rate limit', () => new UpstreamHttpError('La Poste', 429), 'rate_limited'],
    ['a bot check', () => new ChallengeError('La Poste', 'challenged'), 'verification'],
    ['a lost connection', () => new Error('reset'), 'not_found'],
  ])('leaves them as they were when it meets %s, which says nothing of the number', async (_, error, kind) => {
    for (const streak of [4, 0]) {
      const run = setup();
      run.direct.mockRejectedValue(error());
      const parcel = pending();
      ((parcel.carrier_data as JsonObject).routing as JsonObject).consecutive_failures = streak;
      const missedCheck = await missed(refresh(run), parcel);
      expect(run.direct).toHaveBeenCalledTimes(1);
      expect(kept(missedCheck)).toMatchObject({ count: 4, kind, retry_at: HELD });
      expect(missedCheck.routing.consecutive_failures).toBe(streak);
    }
  });

  it.each<[string, () => Error, number]>([
    ['again after a lost connection', () => new Error('reset'), 2],
    ['not again after a bot check', () => new ChallengeError('La Poste', 'challenged'), 1],
    ['not again after a rate limit', () => new UpstreamHttpError('La Poste', 429), 1],
  ])('the next refresh asks the carrier %s', async (_, error, asks) => {
    const run = setup();
    run.direct.mockRejectedValue(error());
    const first = await missed(refresh(run), pending());
    const parcel = { ...pending(), carrier_data: { routing: JSON.parse(JSON.stringify(first.routing)) as JsonObject } };
    const second = await missed(refresh(run), parcel);
    expect(run.direct).toHaveBeenCalledTimes(asks);
    expect(kept(second)).toMatchObject({ count: 4, retry_at: HELD });
    expect(second.routing.consecutive_failures).toBe(4);
  });

  it('waits longer when the carrier asks for it', async () => {
    const run = setup();
    run.direct.mockRejectedValue(new RateLimitedError('La Poste', 6 * HOUR, 'busy'));
    expect(kept(await missed(refresh(run), pending()))).toMatchObject({ count: 4, retry_at: '2026-09-10T17:00:00.000Z' });
  });

  it('records what the carrier says of the number as usual', async () => {
    const run = setup();
    run.direct.mockRejectedValue(new InvalidInputError('La Poste', 'Invalid La Poste tracking number'));
    const refused = await missed(refresh(run), pending());
    expect(kept(refused)).toMatchObject({ count: 5, kind: 'invalid_input' });
    expect(refused.routing.consecutive_failures).toBe(5);
  });

  it.each([
    ['a check nobody refreshed', {}, false],
    ['a carrier that failed otherwise', { kind: 'verification' }, true],
    ['a carrier that withholds the scans of a parcel it knows', { kind: 'no_history', withheld: true }, true],
  ])('waits as before for %s', async (_, failure, refreshed) => {
    const run = setup();
    expect(kept(await missed(refresh(run, refreshed), pending(failure)))).toMatchObject({ count: 4, retry_at: HELD });
    expect(run.direct).not.toHaveBeenCalled();
  });
});

describe('a new parcel nobody had while a provider was resting', () => {
  const FIRST = Date.parse('2026-09-10T11:00:00Z');
  const MINUTE = 60_000;
  const added = (routing: JsonObject = {}, changes: JsonObject = {}): JsonObject => ({ id: 'added', carrier: 'la-poste',
    tracking_number: 'TEST1234', current_stage: 'pending', sync_status: 'pending', last_synced_at: null, user_id: 'owner', one_off: false,
    created_at: '2026-09-10T10:59:00.000Z', carrier_data: { routing }, ...changes });
  const later = (routing: JsonObject, changes: JsonObject = {}) => added(routing, { sync_status: 'waiting', last_synced_at: '2026-09-10T11:00:10.000Z', ...changes });
  const at = (routing: JsonObject) => (Date.parse(String(routing.next_check_at)) - FIRST) / MINUTE;
  /** `provider` rests until `minutes` after the first check; everyone asked knows nothing of the parcel. */
  const resting = (minutes: number, provider = '17TRACK') => {
    const run = setup();
    const state = { until: FIRST + minutes * MINUTE, now: FIRST, held: false };
    run.direct.mockRejectedValue(new NotFoundError('La Poste'));
    run.universal.mockImplementation(async (source: string) => { throw new NoHistoryError(source); });
    run.health.acquireTrackingProvider.mockImplementation(async (source: string) => source === provider && state.until > state.now
      ? { token: null, retry_at: new Date(state.until).toISOString(), ...(state.held ? { limited: true } : {}) }
      : { token: 'lease', retry_at: new Date(state.now).toISOString() });
    const counted = vi.spyOn(metrics, 'recordFirstRefusal').mockImplementation(() => undefined);
    const asked = () => run.universal.mock.calls.map(([source]) => source).splice(0);
    return { ...run, counted, asked, state,
      to: (minute: number) => { run.advance(FIRST + minute * MINUTE - state.now); state.now = FIRST + minute * MINUTE; run.universal.mockClear(); run.direct.mockClear(); } };
  };

  it.each([
    ['as its rest ends', 4, 4],
    ['a minute later when its rest ends sooner', 0.3, 1],
  ])('asks that provider alone %s, once', async (_, minutes, turn) => {
    const run = resting(minutes);
    const first = await missed(run.router(), added());
    expect(run.asked()).toContain('Ship24');
    expect(run.asked()).not.toContain('17TRACK');
    expect(first.routing.first_refused).toEqual({ carrier: '17TRACK', due: true, rested: true });
    expect(at(first.routing)).toBe(turn);
    run.to(turn);
    const second = await missed(run.router(), later(first.routing), true);
    expect(run.asked()).toEqual(['17TRACK']);
    expect(run.direct).not.toHaveBeenCalled();
    expect(second.routing.first_refused).toMatchObject({ carrier: '17TRACK', due: false });
    // The ask belongs to the first check: no second check was missed.
    expect(second.routing.consecutive_failures).toBe(first.routing.consecutive_failures);
    expect(at(second.routing)).toBeGreaterThanOrEqual(turn + 15);
    // A later rest brings no check forward.
    run.state.until = FIRST + 26 * 60 * MINUTE;
    run.to(25 * 60);
    expect((await missed(run.router(), later(second.routing), true)).routing.first_refused).toMatchObject({ due: false });
    expect(run.counted.mock.calls).toEqual([['17TRACK', 'rested', 'due'], ['17TRACK', 'rested', 'no_scans']]);
  });

  it('asks it too when its rest ended while the check asked the others', async () => {
    const run = resting(0.3);
    run.universal.mockImplementation(async (source: string) => { if (source === 'Ship24') run.advance(MINUTE); throw new NoHistoryError(source); });
    const { routing } = await missed(run.router(), added());
    expect(routing.first_refused).toEqual({ carrier: '17TRACK', due: true, rested: true });
    expect(at(routing)).toBe(2);
  });

  it.each([
    ['the scans it has', true, undefined, 'scans'],
    ['the scans it has to someone who asked first', false, undefined, 'sooner'],
    ['its failure', true, new TransportError('17TRACK'), 'failed'],
  ])('counts %s', async (_, scheduled, error, outcome) => {
    const run = resting(2);
    const first = await missed(run.router(), added());
    run.to(2);
    run.universal.mockImplementation(async () => { if (error) throw error; return { status: 'in_transit', current_stage: 'in_transit' }; });
    if (error) await missed(run.router(), later(first.routing), scheduled);
    else expect((await run.router().fetch(later(first.routing), scheduled)).result.routing).toMatchObject({ first_refused: { due: false } });
    expect(run.counted.mock.calls).toEqual([['17TRACK', 'rested', 'due'], ['17TRACK', 'rested', outcome]]);
  });

  it('keeps the turn while the provider rests again or other checks hold it, until a rest over an hour', async () => {
    const run = resting(2);
    const first = await missed(run.router(), added());
    // A refresh before the rest ends asks nobody and keeps the turn.
    run.to(1);
    const refreshed = await missed(run.router(), later(first.routing));
    expect(run.asked()).toEqual([]);
    expect(refreshed.routing).toMatchObject({ first_refused: { due: true }, next_check_at: first.routing.next_check_at });
    // Another parcel's read failed as the rest ended.
    run.state.until = FIRST + 6 * MINUTE;
    run.to(2);
    const again = await missed(run.router(), later(refreshed.routing), true);
    expect(again.routing.first_refused).toEqual({ carrier: '17TRACK', due: true, rested: true, asks: 1 });
    expect(at(again.routing)).toBe(6);
    // Its lookups for the hour are spent.
    Object.assign(run.state, { until: FIRST + 9 * MINUTE, held: true });
    run.to(6);
    const spent = await missed(run.router(), later(again.routing), true);
    expect(at(spent.routing)).toBe(9);
    Object.assign(run.state, { until: FIRST + 80 * MINUTE, held: false });
    run.to(9);
    const long = await missed(run.router(), later(spent.routing), true);
    expect(run.asked()).toEqual([]);
    expect(long.routing.first_refused).toMatchObject({ due: false });
    expect(at(long.routing)).toBeGreaterThanOrEqual(24);
    expect(run.counted.mock.calls).toEqual([['17TRACK', 'rested', 'due'], ['17TRACK', 'rested', 'failed']]);
  });

  it('gives up the turn after four checks that could not ask it', async () => {
    const run = resting(15);
    let { routing } = await missed(run.router(), added());
    for (const minute of [15, 30, 45]) {
      run.state.until = FIRST + (minute + 15) * MINUTE;
      run.to(minute);
      ({ routing } = await missed(run.router(), later(routing), true));
      expect(routing.first_refused).toMatchObject({ carrier: '17TRACK', due: true });
      expect(at(routing)).toBe(minute + 15);
    }
    run.state.until = FIRST + 75 * MINUTE;
    run.to(60);
    ({ routing } = await missed(run.router(), later(routing), true));
    // The last of them asks the parcel's carrier too, whose own turn has come: that settles nothing.
    expect(run.direct).toHaveBeenCalled();
    expect(routing.first_refused).toMatchObject({ due: false });
    expect(run.counted.mock.calls).toEqual([['17TRACK', 'rested', 'due'], ['17TRACK', 'rested', 'failed']]);
  });

  it('is not kept waiting for a provider that rests longer than another source', async () => {
    const run = resting(55);
    run.universal.mockImplementation(async (source: string) => { throw source === 'Ship24' ? new TransportError(source) : new NoHistoryError(source); });
    const { routing } = await missed(run.router(), added());
    expect(routing.first_refused).toEqual({ carrier: '17TRACK', due: true, rested: true });
    expect(at(routing)).toBe(15);
  });

  it.each(['17TRACK', 'Ship24'])('waits for the first of two resting providers to be free: %s', async (soonest) => {
    const run = resting(50);
    run.health.acquireTrackingProvider.mockImplementation(async (source: string) => ['17TRACK', 'Ship24'].includes(source)
      ? { token: null, retry_at: new Date(FIRST + (source === soonest ? 2 : 50) * MINUTE).toISOString() } : { token: 'lease', retry_at: new Date(FIRST).toISOString() });
    const { routing } = await missed(run.router(), added());
    expect(routing.first_refused).toEqual({ carrier: soonest, due: true, rested: true });
    expect(at(routing)).toBe(2);
  });

  it('still counts the check as missed when another provider it asks fails', async () => {
    const run = resting(20);
    run.universal.mockImplementation(async (source: string) => { throw new TransportError(source); });
    const first = await missed(run.router(), added({}, { carrier: 'unknown' }));
    run.to(20);
    const second = await missed(run.router(), later(first.routing, { carrier: 'unknown' }), true);
    expect(run.asked()).toEqual(expect.arrayContaining(['17TRACK', 'Ship24']));
    expect(second.routing.consecutive_failures).toBe(Number(first.routing.consecutive_failures) + 1);
  });

  it('leaves the turn to the parcel\'s carrier when that was paced', async () => {
    const run = resting(5);
    run.direct.mockRejectedValue(new RateLimitedError('La Poste', 3 * MINUTE, 'paced', { reason: 'self_paced' }));
    const first = await missed(run.router(), added());
    expect(first.routing.first_refused).toBeUndefined();
    expect(at(first.routing)).toBe(3);
    // Down at its first real ask, it is asked again soon after.
    run.direct.mockRejectedValue(new TransportError('La Poste'));
    run.to(3);
    expect((await missed(run.router(), later(first.routing), true)).routing.first_refused).toMatchObject({ carrier: 'la-poste', due: true, no_answer: true });
  });

  it('gives up the turn of a provider the check no longer asks', async () => {
    const run = resting(2);
    const first = await missed(run.router(), added());
    run.to(2);
    const router = new TrackingRouter({ direct: run.direct, universal: run.universal, health: run.health, now: () => new Date(run.state.now), providers: 'Ship24' });
    const second = await missed(router, later({ ...first.routing, failures: {} }), true);
    expect(second.routing.first_refused).toMatchObject({ due: false });
    expect(at(second.routing)).toBeGreaterThanOrEqual(17);
  });

  it.each([
    ['a rest over an hour', 61, '17TRACK', {}],
    ['Postal Ninja', 2, 'Postal Ninja', {}],
    ['a provider asked about the parcel before', 2, '17TRACK', { failures: { '17TRACK': { count: 1, kind: 'no_history', retry_at: '2026-09-10T10:00:00.000Z' } } }],
    ['a parcel something answered for', 2, '17TRACK', { last_success_at: '2026-09-10T09:00:00.000Z' }],
  ])('brings no check forward for %s', async (_, minutes, provider, routing: JsonObject) => {
    const run = resting(minutes, provider);
    const router = new TrackingRouter({ direct: run.direct, universal: run.universal, health: run.health, now: () => new Date(FIRST), providers: askedProviders(),
      enablePostalNinja: true });
    const first = await missed(router, added({ version: 1, configured_carrier: 'la-poste', ...routing }));
    expect(run.health.acquireTrackingProvider.mock.calls.map(([source]) => source)).toContain(provider);
    expect(first.routing.first_refused).toBeUndefined();
    expect(run.counted).not.toHaveBeenCalled();
  });

  it('leaves the turn to the parcel\'s carrier when that failed in passing', async () => {
    const run = resting(2);
    run.direct.mockRejectedValue(new TransportError('La Poste'));
    const first = await missed(run.router(), added());
    expect(first.routing.first_refused).toEqual({ carrier: 'la-poste', due: true, no_answer: true });
    expect(at(first.routing)).toBe(10);
    // Its repeat asks the provider too, whose rest is over.
    run.to(10);
    await missed(run.router(), later(first.routing), true);
    expect(run.asked()).toEqual(['17TRACK']);
  });
});
