import { expect, it, vi } from 'vitest';
import type { SameInstantIdentityPolicy } from 'universal-parcel-scraper/app';
import { sameInstantIdentities } from './eventIdentity';

// A source that takes the place out of a wording: "Departed at : HONG KONG" becomes "Departed" at HONG KONG.
const policy: SameInstantIdentityPolicy = { sourceCarrierId: 'yunexpress', storedSources: ['yunexpress'], requireProviderCode: false, matchEachScan: true, matchWallClock: true,
  matches: (incoming, stored) => stored.description === `${incoming.description} at : ${incoming.location}` };
vi.mock(import('universal-parcel-scraper/app'), async (importOriginal) => ({ ...await importOriginal(), sameInstantIdentityPolicy: () => policy }));

it("gives a scan the row stored with its place in the wording, read on the place's clock", () => {
  const stored = (wording: string, time = '2026-03-06T21:10:00+03:00', location = '') => ({ provider_event_id: 'yunexpress:stored', occurred_at: new Date(time).toISOString(),
    created_at: '2026-03-06T20:00:00Z', time, stage: 'in_transit', description: wording, location });
  const scan = { provider_event_id: 'yunexpress:scan', occurred_at: '2026-03-06T13:10:00.000Z', stage: 'in_transit', description: 'Departed', location: 'HONG KONG', raw_data: { time: '2026-03-06T21:10:00+08:00' } };
  const taken = (row: ReturnType<typeof stored>) => sameInstantIdentities([scan], [row], 'yunexpress').size;
  expect(taken(stored('Departed at : HONG KONG'))).toBe(1);
  expect(taken(stored('Departed at : HONG KONG', undefined, 'Mainland China, CN'))).toBe(1);
  // Another place, another wall clock, or another scan keeps its row.
  expect(taken(stored('Departed at : SHENZHEN'))).toBe(0);
  expect(taken(stored('Departed at : HONG KONG', '2026-03-06T21:11:00+03:00'))).toBe(0);
  expect(taken(stored('Arrived at : HONG KONG'))).toBe(0);
});
