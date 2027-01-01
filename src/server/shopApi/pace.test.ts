import { afterEach, describe, expect, it, vi } from 'vitest';
import { CarrierError } from 'universal-parcel-scraper';
import type { AdapterRegistry, UniversalTracker } from 'universal-parcel-scraper/node';
import { carrierLimits } from '../carrierLimits';
import { carrierRests } from '../carrierRests';
import { selfPacedRefusal } from '../trackingFailure';
import { adapterOf, carriersOf, ShopAdapter, ShopPace, ShopPaced } from './pace';
import { CARRIER_PACE } from './settings';

const NOW = Date.parse('2027-01-14T12:00:00Z');

afterEach(() => { vi.restoreAllMocks(); });

describe('the pace of the API', () => {
  it('counts a check once a carrier, by the adapter it shares', async () => {
    const take = vi.fn(async (): Promise<number | null> => null);
    const pace = new ShopPace(take, () => NOW);
    await pace.during(async () => {
      expect(await pace.until('parcelforce')).toBeNull();
      expect(await pace.until('royal-mail')).toBeNull();
      expect(await pace.until('dhl')).toBeNull();
    });
    expect(take.mock.calls).toEqual([['royal-mail', CARRIER_PACE['royal-mail']]]);
    await pace.during(async () => { await pace.until('royal-mail'); });
    expect(take).toHaveBeenCalledTimes(2);
    expect(adapterOf('unknown')).toBe('unknown');
    expect(carriersOf('royal-mail')).toEqual(expect.arrayContaining(['royal-mail', 'parcelforce']));
    expect(carriersOf('unknown')).toEqual(['unknown']);
  });

  it('leaves a carrier that refuses the readers', async () => {
    const take = vi.fn(async () => null);
    const pace = new ShopPace(take, () => NOW);
    vi.spyOn(carrierLimits, 'until').mockImplementation((carrier) => (carrier === 'correios-br' ? NOW + 135_000 : 0));
    vi.spyOn(carrierRests, 'until').mockImplementation((carrier) => (carrier === 'usps' ? NOW + 60_000 : 0));
    vi.spyOn(carrierLimits, 'oneARun').mockImplementation((carrier) => carrier === 'imile');
    expect(await pace.until('correios-br')).toBe(NOW + 135_000);
    expect(await pace.until('usps')).toBe(NOW + 60_000);
    expect(await pace.until('imile')).toBe(NOW + 30 * 60_000);
    expect(take).not.toHaveBeenCalled();
  });

  it('asks no carrier out of its turn, whether to read a parcel, to tell whose a number is, or in a browser', async () => {
    const pace = new ShopPace(async () => NOW + 60_000, () => NOW);
    const registered = { fetch: vi.fn(), recognize: vi.fn(), steps: [] };
    const registry = { for: vi.fn(() => registered), has: () => true } as unknown as AdapterRegistry;
    const adapter = new ShopAdapter({} as UniversalTracker, registry, pace);
    const refusals = await Promise.all([
      adapter.fetch('fedex', '999999999999', null), adapter.recognize('fedex', '999999999999'), adapter.recognizeBrowser('fedex', '999999999999'),
    ].map(async (asked) => await asked.then(() => null, (error: unknown) => error)));
    for (const refusal of refusals) {
      expect(refusal).toBeInstanceOf(ShopPaced);
      expect(selfPacedRefusal(refusal)).toBe(true);
      expect((refusal as CarrierError).retryAfterMs).toBe(60_000);
      expect(adapter.turnedAway(refusal)).toBe(true);
    }
    expect(registry.for).not.toHaveBeenCalled();
    expect(adapter.turnedAway(new CarrierError('rate_limited', 'fedex', 'Too many', { reason: 'self_paced' }))).toBe(false);
  });
});
