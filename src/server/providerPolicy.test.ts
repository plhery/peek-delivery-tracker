import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BROWSER_SOURCES, ChallengeError, IndeterminateError, RateLimitedError, TransportError, UNIVERSAL_SOURCES } from 'universal-parcel-scraper';
import {
  PROVIDER_HOURLY_LIMITS, datacenterAddresses, hourlyLimit, providerAllowed, providerLimit, providerRefused, reportProviderSetting, unknownProviders,
} from './providerPolicy';

const observability = vi.hoisted(() => ({ log: vi.fn(), capture: vi.fn() }));
vi.mock('./observability', () => ({ logOperationalEvent: observability.log, captureProviderSetting: observability.capture }));
const metrics = vi.hoisted(() => ({ refused: vi.fn() }));
vi.mock('./metrics', () => ({ recordProviderRefused: metrics.refused }));

const guestRefused = () => new IndeterminateError('ParcelsApp', 'ParcelsApp refused the lookup', { reason: 'guest_refused' });

describe('provider policy', () => {
  it('allows every provider while the setting is unset or empty', () => {
    for (const setting of [undefined, '', '  ']) {
      expect(providerAllowed('ParcelsApp', setting)).toBe(true);
      expect(providerAllowed('Track123', setting)).toBe(true);
    }
  });
  it('allows only the providers the setting names, however it spells them', () => {
    const setting = 'parcelsapp, 17track,Postal-Ninja';
    expect(['ParcelsApp', 'Ship24', '17TRACK', 'Postal Ninja', 'UPU', 'Track718', 'Track123']
      .filter((provider) => providerAllowed(provider, setting))).toEqual(['ParcelsApp', '17TRACK', 'Postal Ninja']);
  });
  it('allows nobody for none, or for a name of no provider', () => {
    for (const setting of ['none', 'NONE', 'Parcels App Pro', '-', ',,,', ' - , .']) {
      expect(providerAllowed('ParcelsApp', setting)).toBe(false);
      expect(providerAllowed('UPU', setting)).toBe(false);
    }
  });
});

describe('hourly limits', () => {
  it('name providers the scraper has, and give ParcelsApp less than the providers that could be lost', () => {
    const providers = new Set<string>([...UNIVERSAL_SOURCES, ...BROWSER_SOURCES]);
    expect(Object.keys(PROVIDER_HOURLY_LIMITS).filter((provider) => !providers.has(provider))).toEqual([]);
    expect(PROVIDER_HOURLY_LIMITS.ParcelsApp).toBeLessThan(PROVIDER_HOURLY_LIMITS.Ship24!);
    expect(PROVIDER_HOURLY_LIMITS.Ordertracker).toBeLessThan(PROVIDER_HOURLY_LIMITS.ParcelsApp!);
  });
  it('leave a reserve only on checks nobody waits for, one the database accepts', () => {
    expect(providerLimit('ParcelsApp', false, Date.now(), 0)).toEqual({ limit: 90, reserve: 0 });
    expect(providerLimit('ParcelsApp', true, Date.now(), 0)).toEqual({ limit: 90, reserve: 15 });
    expect(providerLimit('17TRACK', true, Date.now(), 0)).toEqual({ limit: 180, reserve: 30 });
    // acquire_tracking_provider refuses a reserve that leaves no lookup in half an hour of the limit.
    for (const provider of Object.keys(PROVIDER_HOURLY_LIMITS)) {
      for (const addresses of [0, 13]) {
        const { limit, reserve } = providerLimit(provider, true, Date.now(), addresses)!;
        expect(reserve + 1).toBeLessThanOrEqual(limit / 2);
      }
    }
  });
  it('give ParcelsApp fifteen lookups an hour for each address of its datacenter pool, never less than its route\'s', () => {
    expect(datacenterAddresses(undefined)).toBe(0);
    expect(datacenterAddresses(' ')).toBe(0);
    expect(datacenterAddresses('http://a.test:1, http://b.test:2\nhttp://c.test:3,,')).toBe(3);
    expect(hourlyLimit('ParcelsApp', 0)).toBe(90);
    expect(hourlyLimit('ParcelsApp', 3)).toBe(90);
    expect(hourlyLimit('ParcelsApp', 13)).toBe(195);
    expect(hourlyLimit('17TRACK', 13)).toBe(180);
    expect(hourlyLimit('UPU', 13)).toBeUndefined();
    expect(providerLimit('ParcelsApp', true, Date.now(), 13)).toEqual({ limit: 195, reserve: 32 });
  });
  it('halve ParcelsApp\'s from its refusal of a guest lookup until it has refused none for six hours', () => {
    const refused = Date.parse('2026-01-01T02:29:00Z');
    expect(providerLimit('ParcelsApp', true, refused - 1, 0)).toEqual({ limit: 90, reserve: 15 });
    providerRefused('ParcelsApp', guestRefused(), refused);
    providerRefused('Ship24', guestRefused(), refused);
    expect(providerLimit('ParcelsApp', false, refused, 0)).toEqual({ limit: 45, reserve: 0 });
    expect(providerLimit('ParcelsApp', true, refused + 60_000, 0)).toEqual({ limit: 45, reserve: 7 });
    expect(providerLimit('ParcelsApp', true, refused + 60_000, 13)).toEqual({ limit: 97, reserve: 16 });
    expect(providerLimit('Ship24', true, refused)).toEqual({ limit: 180, reserve: 30 });
    // A later refusal keeps it slow six hours from then; an earlier one, recorded late, does not shorten that.
    providerRefused('ParcelsApp', guestRefused(), refused + 60 * 60_000);
    providerRefused('ParcelsApp', guestRefused(), refused);
    expect(providerLimit('ParcelsApp', true, refused + 6 * 60 * 60_000, 0)).toEqual({ limit: 45, reserve: 7 });
    expect(providerLimit('ParcelsApp', true, refused + 7 * 60 * 60_000, 0)).toEqual({ limit: 90, reserve: 15 });
    const { limit, reserve } = providerLimit('ParcelsApp', true, refused + 60 * 60_000, 0)!;
    expect(reserve + 1).toBeLessThanOrEqual(limit / 2);
  });
  it('halve 17TRACK\'s from a verification it asks for or a rate limit, and nothing else', () => {
    metrics.refused.mockReset();
    const refused = Date.parse('2026-02-01T10:00:00Z');
    providerRefused('17TRACK', new TransportError('17TRACK', 'Timed out'), refused);
    providerRefused('17TRACK', guestRefused(), refused);
    providerRefused('17TRACK', new RateLimitedError('17TRACK', 5_000, 'Paced', { reason: 'self_paced' }), refused);
    expect(providerLimit('17TRACK', true, refused)).toEqual({ limit: 180, reserve: 30 });
    expect(metrics.refused).not.toHaveBeenCalled();
    providerRefused('17TRACK', new ChallengeError('17TRACK', 'Verification required'), refused);
    expect(providerLimit('17TRACK', true, refused + 60_000)).toEqual({ limit: 90, reserve: 15 });
    expect(providerLimit('17TRACK', true, refused + 6 * 60 * 60_000 + 1)).toEqual({ limit: 180, reserve: 30 });
    providerRefused('17TRACK', new RateLimitedError('17TRACK'), refused + 7 * 60 * 60_000);
    expect(providerLimit('17TRACK', false, refused + 8 * 60 * 60_000)).toEqual({ limit: 90, reserve: 0 });
    expect(metrics.refused.mock.calls).toEqual([['17TRACK', 'challenge'], ['17TRACK', 'rate_limited']]);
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
    for (const setting of [undefined, '', ' ', ',,,', 'none', 'None', 'parcelsapp, 17track,Postal-Ninja,track 718,TRACK123,upu,ship-24']) {
      expect(unknownProviders(setting)).toEqual([]);
    }
    expect(unknownProviders(' Parcels App Pro ,Ship24,-,none')).toEqual(['Parcels App Pro', '-']);
  });
  it('are logged and reported once at start, with nothing else of the setting', () => {
    reportProviderSetting('Ship24,ParcelApp');
    reportProviderSetting('Ship24,ParcelApp');
    expect(observability.log).toHaveBeenCalledOnce();
    expect(observability.log).toHaveBeenCalledWith('provider_setting_unknown', { unknown: 'ParcelApp', providers_allowed: 1 }, 'error');
    expect(observability.capture).toHaveBeenCalledOnce();
    expect(observability.capture).toHaveBeenCalledWith(['ParcelApp'], 1);
  });
  it('say when no provider is left, and nothing is said of a setting without them', () => {
    reportProviderSetting('none');
    reportProviderSetting('ParcelsApp,Ship24');
    reportProviderSetting(undefined);
    expect(observability.log).not.toHaveBeenCalled();
    reportProviderSetting('Parcels App Pro');
    expect(observability.capture).toHaveBeenCalledWith(['Parcels App Pro'], 0);
  });
  it('never stop the server', () => {
    observability.capture.mockImplementation(() => { throw new Error('Sentry is down'); });
    expect(() => reportProviderSetting('ParcelApp')).not.toThrow();
  });
});
