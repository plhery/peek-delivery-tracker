import type { CarrierResult } from 'universal-parcel-scraper';
import { describe, expect, it } from 'vitest';
import { withExpectedYear } from './expectedYear';

const answer = (dates: Partial<CarrierResult>): CarrierResult => ({ status: 'in_transit', ...dates }) as CarrierResult;
/** Eleven at night on New Year's Eve in New York. */
const NEW_YEAR = new Date('2027-01-01T04:00:00Z');

describe('withExpectedYear', () => {
  it.each([
    ['a day due yesterday', '2027-12-31', '2026-12-31'],
    ['a day due last week', '2027-12-24', '2026-12-24'],
    ['a slot', '2027-12-31 13:00–15:00', '2026-12-31 13:00–15:00'],
    ['a moment', '2027-12-31T18:00:00-05:00', '2026-12-31T18:00:00-05:00'],
    ['a day two years out', '2028-12-31', '2026-12-31'],
  ])('reads %s in the year nearest to the check', (_, expected_delivery, read) => {
    expect(withExpectedYear(answer({ expected_delivery }), NEW_YEAR).expected_delivery).toBe(read);
  });

  it('puts each end of a window over New Year in its own year', () => {
    expect(withExpectedYear(answer({ expected_delivery_from: '2027-12-30', expected_delivery: '2027-01-02' }), NEW_YEAR))
      .toMatchObject({ expected_delivery_from: '2026-12-30', expected_delivery: '2027-01-02' });
  });

  it.each([
    ['a day next week', '2027-01-08', NEW_YEAR],
    ['a day after New Year named before it', '2027-01-02', new Date('2026-12-30T09:00:00Z')],
    ['a ship\'s arrival five months ahead', '2027-05-31', NEW_YEAR],
    ['a day passed long ago', '2026-03-02', NEW_YEAR],
    ['a 29 February the year before does not have', '2028-02-29', new Date('2027-03-02T09:00:00Z')],
    ['words', 'Monday', NEW_YEAR],
    ['no day', undefined, NEW_YEAR],
  ])('leaves %s as it is', (_, expected_delivery, now) => {
    const given = answer({ expected_delivery });
    expect(withExpectedYear(given, now)).toBe(given);
  });
});
