// A carrier that reads only so many lookups in a while (Correios's seven browser reads in ten minutes) rests after a
// rate limit, then gives each scheduled run one of its parcels for an hour.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChallengeError, RateLimitedError } from 'universal-parcel-scraper';
import { CarrierLimits, LIMIT_REST_MS, LIMIT_SPELL_MS } from './carrierLimits';
import * as monitoring from './observability';

vi.mock(import('universal-parcel-scraper'), async importOriginal => ({ ...await importOriginal() }));
beforeEach(() => { vi.spyOn(monitoring, 'logOperationalEvent').mockImplementation(() => undefined); });
afterEach(() => vi.restoreAllMocks());

const start = Date.parse('2026-09-10T12:00:00Z');
const minutes = (count: number) => count * 60_000;
const paced = (wait?: number) => new RateLimitedError('Correios', wait, 'Seven reads in ten minutes', { reason: 'self_paced' });
/** How many of `count` parcels of the carrier a run at `now` takes. */
const taken = (limits: CarrierLimits, now: number, count = 3, carrier = 'correios-br') => {
  const admits = limits.forRun(now);
  return Array.from({ length: count }, () => admits(carrier)).filter(Boolean).length;
};

describe('a carrier\'s rest after a rate limit', () => {
  it('leaves its parcels until the wait is over, then gives a run one of them until an hour passes without a refusal', () => {
    const limits = new CarrierLimits();
    expect(taken(limits, start)).toBe(3);
    limits.noteLookup('correios-br', paced(minutes(4)), start);
    expect(taken(limits, start + minutes(4) - 1)).toBe(0);
    expect(taken(limits, start + minutes(4))).toBe(1);
    // An answer does not end the spell: the run's one is what the carrier reads.
    limits.noteLookup('correios-br', undefined, start + minutes(5));
    expect(taken(limits, start + LIMIT_SPELL_MS - 1)).toBe(1);
    expect(taken(limits, start + LIMIT_SPELL_MS)).toBe(3);
    expect(monitoring.logOperationalEvent).toHaveBeenCalledExactlyOnceWith('carrier_limit_rest_started',
      { carrier: 'correios-br', rest_ms: minutes(4), reason: 'self_paced' });
  });

  it('rests a minute at least, after the carrier\'s own 429 too, and a refusal during the spell starts it again', () => {
    const limits = new CarrierLimits();
    limits.noteLookup('correios-br', new RateLimitedError('Correios'), start);
    expect(limits.rests('correios-br', start + LIMIT_REST_MS - 1)).toBe(true);
    expect(limits.rests('correios-br', start + LIMIT_REST_MS)).toBe(false);
    expect(LIMIT_REST_MS).toBe(minutes(1));
    limits.noteLookup('correios-br', paced(1_000), start + minutes(30));
    expect(taken(limits, start + minutes(31))).toBe(1);
    expect(taken(limits, start + minutes(30) + LIMIT_SPELL_MS)).toBe(3);
  });

  it('counts only rate limits, and only of the carriers it limits', () => {
    const limits = new CarrierLimits();
    limits.noteLookup('correios-br', new ChallengeError('Correios', 'Turnstile'), start);
    limits.noteLookup('usps', new RateLimitedError('USPS', minutes(5)), start);
    expect(taken(limits, start)).toBe(3);
    expect(taken(limits, start, 3, 'usps')).toBe(3);
    // A parcel no limited carrier paces is always taken.
    expect(limits.forRun(start)(undefined)).toBe(true);
  });
});
