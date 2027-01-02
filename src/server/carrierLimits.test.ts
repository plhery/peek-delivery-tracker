// A carrier that reads only so many lookups in a while (Correios's few browser reads in ten minutes) rests after a
// refusal: our own pacing's until its reads free up, the carrier's own for a minute at least, then one parcel a run for an hour.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChallengeError, RateLimitedError, TransportError } from 'universal-parcel-scraper';
import { CarrierLimits, LIMIT_REST_MS, LIMIT_SPELL_MS } from './carrierLimits';
import * as monitoring from './observability';

vi.mock(import('universal-parcel-scraper'), async importOriginal => ({ ...await importOriginal() }));
beforeEach(() => { vi.spyOn(monitoring, 'logOperationalEvent').mockImplementation(() => undefined); });
afterEach(() => vi.restoreAllMocks());

const start = Date.parse('2026-09-10T12:00:00Z');
const minutes = (count: number) => count * 60_000;
const paced = (wait?: number) => new RateLimitedError('Correios', wait, 'No read free yet', { reason: 'self_paced' });
/** How many of `count` parcels of the carrier a run at `now` takes. */
const taken = (limits: CarrierLimits, now: number, count = 3, carrier = 'correios-br') => {
  const admits = limits.forRun(now);
  return Array.from({ length: count }, () => admits(carrier)).filter(Boolean).length;
};

describe('the reads scheduled checks leave room for', () => {
  it('has room for AliExpress while fewer than five lookups asked it in the last 70 seconds', () => {
    const limits = new CarrierLimits();
    const seconds = (count: number) => start + count * 1_000;
    for (let read = 0; read < 4; read += 1) limits.noteLookup('aliexpress', undefined, seconds(read * 10));
    expect(limits.hasRoom('aliexpress', seconds(31))).toBe(true);
    // One our own pacing refused asked nobody, and leaves no room until the wait it gave is over.
    limits.noteLookup('aliexpress', paced(3_000), seconds(32));
    expect(limits.hasRoom('aliexpress', seconds(34))).toBe(false);
    expect(limits.hasRoom('aliexpress', seconds(35))).toBe(true);
    // One that failed on the way asked it too.
    limits.noteLookup('aliexpress', new TransportError('AliExpress', 'reset'), seconds(40));
    expect(limits.hasRoom('aliexpress', seconds(41))).toBe(false);
    expect(limits.hasRoom('aliexpress', seconds(69))).toBe(false);
    expect(limits.hasRoom('aliexpress', seconds(70))).toBe(true);
    limits.noteLookup('aliexpress', undefined, seconds(70));
    expect(limits.hasRoom('aliexpress', seconds(79))).toBe(false);
    // It never rests: its own pacing's refusal still defers the parcel that met it alone.
    expect(limits.rests('aliexpress', seconds(33))).toBe(false);
    expect(taken(limits, seconds(33), 7, 'aliexpress')).toBe(7);
  });

  it('has room for every other carrier, whatever asked it', () => {
    const limits = new CarrierLimits();
    for (const carrier of ['correios-br', 'swiss-post', 'usps']) {
      for (let read = 0; read < 9; read += 1) limits.noteLookup(carrier, undefined, start);
      expect(limits.hasRoom(carrier, start)).toBe(true);
    }
    expect(limits.hasRoom(undefined, start)).toBe(true);
  });

  it('says the parcels a run ended without were held back', () => {
    const limits = new CarrierLimits();
    limits.noteLeft('aliexpress', start);
    expect(limits.heldBackSince('aliexpress', start - minutes(5))).toBe(true);
    expect(limits.heldBackSince('aliexpress', start)).toBe(false);
    expect(limits.heldBackSince('swiss-post', start - minutes(5))).toBe(false);
  });
});

describe('a carrier\'s rest after a refusal', () => {
  it('after our own pacing\'s refusal, leaves its parcels only until the wait is over, and starts no spell', () => {
    const limits = new CarrierLimits();
    expect(taken(limits, start)).toBe(3);
    limits.noteLookup('correios-br', paced(minutes(4)), start);
    expect(taken(limits, start + minutes(4) - 1)).toBe(0);
    expect(taken(limits, start + minutes(4))).toBe(3);
    // Under a minute when its reads free up sooner, and a minute when it gives no wait.
    limits.noteLookup('correios-br', paced(10_000), start + minutes(10));
    expect(limits.rests('correios-br', start + minutes(10) + 10_000)).toBe(false);
    limits.noteLookup('correios-br', paced(), start + minutes(20));
    expect(limits.rests('correios-br', start + minutes(20) + LIMIT_REST_MS - 1)).toBe(true);
    expect(taken(limits, start + minutes(20) + LIMIT_REST_MS)).toBe(3);
    expect(monitoring.logOperationalEvent).toHaveBeenCalledWith('carrier_limit_rest_started',
      { carrier: 'correios-br', rest_ms: minutes(4), reason: 'self_paced' });
  });

  it('says whether its limits held back a parcel due since a time: at rest, or taken one a run, after it', () => {
    const limits = new CarrierLimits();
    expect(limits.heldBackSince('correios-br', start)).toBe(false);
    limits.noteLookup('correios-br', paced(minutes(4)), start);
    // Due before the rest or during it, and still so once its reads free up; not one due after.
    expect(limits.heldBackSince('correios-br', start - minutes(60))).toBe(true);
    expect(limits.heldBackSince('correios-br', start + minutes(4) - 1)).toBe(true);
    expect(limits.heldBackSince('correios-br', start + minutes(4))).toBe(false);
    // The carrier's own refusal holds them back for the hour a run takes one.
    limits.noteLookup('correios-br', new RateLimitedError('Correios'), start + minutes(10));
    expect(limits.heldBackSince('correios-br', start + minutes(10) + LIMIT_SPELL_MS - 1)).toBe(true);
    expect(limits.heldBackSince('correios-br', start + minutes(10) + LIMIT_SPELL_MS)).toBe(false);
    limits.noteLookup('swiss-post', new RateLimitedError('Swiss Post'), start);
    expect(limits.heldBackSince('swiss-post', start - minutes(60))).toBe(false);
  });

  it('after the carrier\'s own 429 or challenge, rests a minute at least, then gives a run one of its parcels for an hour', () => {
    const limits = new CarrierLimits();
    limits.noteLookup('correios-br', new RateLimitedError('Correios'), start);
    expect(LIMIT_REST_MS).toBe(minutes(1));
    expect(taken(limits, start + LIMIT_REST_MS - 1)).toBe(0);
    expect(limits.oneARun('correios-br', start + LIMIT_REST_MS - 1)).toBe(false);
    expect(taken(limits, start + LIMIT_REST_MS)).toBe(1);
    expect(limits.oneARun('correios-br', start + LIMIT_REST_MS)).toBe(true);
    // Neither an answer nor our own pacing's refusal moves the spell: the run's one is what the carrier reads.
    limits.noteLookup('correios-br', undefined, start + minutes(5));
    limits.noteLookup('correios-br', paced(1_000), start + minutes(30));
    expect(taken(limits, start + LIMIT_SPELL_MS - 1)).toBe(1);
    expect(taken(limits, start + LIMIT_SPELL_MS)).toBe(3);
    expect(limits.oneARun('correios-br', start + LIMIT_SPELL_MS)).toBe(false);
    // A challenge is the carrier's refusal too, and a longer wait counts.
    const later = start + minutes(120);
    limits.noteLookup('correios-br', new ChallengeError('Correios', 'Turnstile'), later);
    expect(taken(limits, later + LIMIT_REST_MS)).toBe(1);
    limits.noteLookup('correios-br', new RateLimitedError('Correios', minutes(5)), later + minutes(30));
    expect(taken(limits, later + minutes(35) - 1)).toBe(0);
    expect(taken(limits, later + minutes(30) + LIMIT_SPELL_MS - 1)).toBe(1);
    expect(taken(limits, later + minutes(30) + LIMIT_SPELL_MS)).toBe(3);
    expect(monitoring.logOperationalEvent).toHaveBeenCalledWith('carrier_limit_rest_started',
      { carrier: 'correios-br', rest_ms: LIMIT_REST_MS, reason: 'challenge' });
  });

  it('counts only refusals, and only of the carriers it limits', () => {
    const limits = new CarrierLimits();
    limits.noteLookup('correios-br', new TransportError('Correios', 'reset'), start);
    limits.noteLookup('usps', new RateLimitedError('USPS', minutes(5)), start);
    expect(taken(limits, start)).toBe(3);
    expect(taken(limits, start, 3, 'usps')).toBe(3);
    expect(limits.oneARun('usps', start)).toBe(false);
    // A parcel no limited carrier paces is always taken.
    expect(limits.forRun(start)(undefined)).toBe(true);
  });
});
