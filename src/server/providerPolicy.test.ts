import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BROWSER_SOURCES, ChallengeError, IndeterminateError, RateLimitedError, TransportError, UNIVERSAL_SOURCES } from 'universal-parcel-scraper';
import {
  PROVIDER_HOURLY_LIMITS, askedProviders, hourlyLimit, providerAllowed, providerLimit, providerRefused, reportProviderSetting, unknownProviders,
} from './providerPolicy';

const observability = vi.hoisted(() => ({ log: vi.fn(), capture: vi.fn() }));
vi.mock('./observability', () => ({ logOperationalEvent: observability.log, captureProviderSetting: observability.capture }));
const metrics = vi.hoisted(() => ({ refused: vi.fn() }));
vi.mock('./metrics', () => ({ recordProviderRefused: metrics.refused }));

const unread = () => new IndeterminateError('17TRACK', 'The answer could not be read', { reason: 'unread' });

describe('provider policy', () => {
  it('allows every provider while the setting is unset or empty', () => {
    for (const setting of [undefined, '', '  ']) {
      expect(providerAllowed('Ship24', setting)).toBe(true);
      expect(providerAllowed('Track123', setting)).toBe(true);
    }
  });
  it('allows only the providers the setting names, however it spells them', () => {
    const setting = 'ship 24, 17track,Postal-Ninja';
    expect(['Ordertracker', 'Ship24', '17TRACK', 'Postal Ninja', 'UPU', 'Track718', 'Track123']
      .filter((provider) => providerAllowed(provider, setting))).toEqual(['Ship24', '17TRACK', 'Postal Ninja']);
    expect(askedProviders(setting)).toBe('Ship24,17TRACK,Postal Ninja');
  });
  it('allows nobody for none, or for a name of no provider', () => {
    for (const setting of ['none', 'NONE', 'Ship24 Pro', '-', ',,,', ' - , .']) {
      expect(providerAllowed('Ship24', setting)).toBe(false);
      expect(providerAllowed('UPU', setting)).toBe(false);
      expect(askedProviders(setting)).toBe('none');
    }
  });
  it('asks the providers the scraper has, and none that asked to be left out, whatever the setting names', () => {
    expect(askedProviders('')).toBe('Ship24,17TRACK,Track718,Ordertracker,UPU,Track123,Postal Ninja');
    expect(askedProviders('ParcelsApp,Ship24')).toBe('Ship24');
    expect(askedProviders('ParcelsApp')).toBe('none');
  });
});

describe('hourly limits', () => {
  it('name providers the scraper has, and give those of unknown tolerance less than the providers that could be lost', () => {
    const providers = new Set<string>([...UNIVERSAL_SOURCES, ...BROWSER_SOURCES]);
    expect(Object.keys(PROVIDER_HOURLY_LIMITS).filter((provider) => !providers.has(provider))).toEqual([]);
    expect(PROVIDER_HOURLY_LIMITS.Ordertracker).toBeLessThan(PROVIDER_HOURLY_LIMITS.Ship24!);
    expect(hourlyLimit('17TRACK')).toBe(180);
    expect(hourlyLimit('UPU')).toBeUndefined();
  });
  it('leave a reserve only on checks nobody waits for, one the database accepts', () => {
    expect(providerLimit('17TRACK', false)).toEqual({ limit: 180, reserve: 0 });
    expect(providerLimit('17TRACK', true)).toEqual({ limit: 180, reserve: 30 });
    expect(providerLimit('Ordertracker', true)).toEqual({ limit: 60, reserve: 10 });
    // acquire_tracking_provider refuses a reserve that leaves no lookup in half an hour of the limit.
    for (const provider of Object.keys(PROVIDER_HOURLY_LIMITS)) {
      const { limit, reserve } = providerLimit(provider, true)!;
      expect(reserve + 1).toBeLessThanOrEqual(limit / 2);
    }
  });
  it('halve 17TRACK\'s from a verification it asks for or a rate limit, and nothing else', () => {
    metrics.refused.mockReset();
    const refused = Date.parse('2026-02-01T10:00:00Z');
    providerRefused('17TRACK', new TransportError('17TRACK', 'Timed out'), refused);
    providerRefused('17TRACK', unread(), refused);
    providerRefused('17TRACK', new RateLimitedError('17TRACK', 5_000, 'Paced', { reason: 'self_paced' }), refused);
    expect(providerLimit('17TRACK', true, refused)).toEqual({ limit: 180, reserve: 30 });
    expect(metrics.refused).not.toHaveBeenCalled();
    providerRefused('17TRACK', new ChallengeError('17TRACK', 'Verification required'), refused);
    expect(providerLimit('17TRACK', true, refused + 60_000)).toEqual({ limit: 90, reserve: 15 });
    expect(providerLimit('17TRACK', true, refused + 6 * 60 * 60_000 + 1)).toEqual({ limit: 180, reserve: 30 });
    // A refusal recorded late does not shorten the wait of a later one, and slows down no other provider.
    providerRefused('17TRACK', new ChallengeError('17TRACK', 'Verification required'), refused - 60 * 60_000);
    expect(providerLimit('17TRACK', true, refused + 6 * 60 * 60_000 - 1)).toEqual({ limit: 90, reserve: 15 });
    providerRefused('Ship24', new ChallengeError('Ship24', 'Verification required'), refused);
    expect(providerLimit('Ship24', true, refused)).toEqual({ limit: 180, reserve: 30 });
    providerRefused('17TRACK', new RateLimitedError('17TRACK'), refused + 7 * 60 * 60_000);
    expect(providerLimit('17TRACK', false, refused + 8 * 60 * 60_000)).toEqual({ limit: 90, reserve: 0 });
    expect(metrics.refused.mock.calls).toEqual([['17TRACK', 'challenge'], ['17TRACK', 'challenge'], ['17TRACK', 'rate_limited']]);
  });
  it('are none for a provider without one', () => {
    expect(providerLimit('UPU', true)).toBeUndefined();
    expect(providerLimit('toString', true)).toBeUndefined();
  });
});

describe('unknown provider names', () => {
  beforeEach(() => {
    observability.log.mockReset();
    observability.capture.mockReset();
    Reflect.deleteProperty(globalThis, Symbol.for('peek.providerSettingReported'));
  });
  it('are the names that spell no provider, as written, none aside', () => {
    for (const setting of [undefined, '', ' ', ',,,', 'none', 'None', 'order tracker, 17track,Postal-Ninja,track 718,TRACK123,upu,ship-24']) {
      expect(unknownProviders(setting)).toEqual([]);
    }
    expect(unknownProviders(' Ship24 Pro ,Ship24,-,none')).toEqual(['Ship24 Pro', '-']);
  });
  it('are logged and reported once at start, with nothing else of the setting', () => {
    reportProviderSetting('Ship24,Ship42');
    reportProviderSetting('Ship24,Ship42');
    expect(observability.log).toHaveBeenCalledOnce();
    expect(observability.log).toHaveBeenCalledWith('provider_setting_unknown', { unknown: 'Ship42', providers_allowed: 1 }, 'error');
    expect(observability.capture).toHaveBeenCalledOnce();
    expect(observability.capture).toHaveBeenCalledWith(['Ship42'], 1);
  });
  it('say when no provider is left, and nothing is said of a setting without them', () => {
    reportProviderSetting('none');
    reportProviderSetting('17TRACK,Ship24');
    reportProviderSetting(undefined);
    expect(observability.log).not.toHaveBeenCalled();
    reportProviderSetting('Ship24 Pro');
    expect(observability.capture).toHaveBeenCalledWith(['Ship24 Pro'], 0);
  });
  it('never stop the server', () => {
    observability.capture.mockImplementation(() => { throw new Error('Sentry is down'); });
    expect(() => reportProviderSetting('Ship42')).not.toThrow();
  });
});
