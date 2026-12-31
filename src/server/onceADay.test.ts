import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { onceADay } from './onceADay';

beforeEach(() => { vi.useFakeTimers({ now: new Date('2027-02-20T10:00:00Z') }); });
afterEach(() => { vi.useRealTimers(); });

it('counts a parcel once a day with each thing, however often they take turns', () => {
  const first = onceADay();
  expect([first('a', 'round'), first('a', 'address'), first('a', 'round'), first('a', 'address'), first('b', 'round')]).toEqual([true, true, false, false, true]);
  vi.setSystemTime(new Date('2027-02-21T10:00:00Z'));
  expect([first('a', 'round'), first('a', 'round')]).toEqual([true, false]);
  expect([first(null, 'round'), first(null, 'round')]).toEqual([true, true]);
});
