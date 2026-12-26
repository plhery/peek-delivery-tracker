import { describe, expect, it } from 'vitest';
import { readerClock } from './readerClock';

describe('the clock of a reader elsewhere', () => {
  const now = Date.parse('2026-10-03T03:00:00Z');

  it('moves every moment and the present alike, and leaves a day and an hour without an offset', () => {
    const clock = readerClock(now, -360);
    expect(new Date(clock.now)).toEqual(new Date(2026, 9, 2, 21));
    const { at, stated, day, wall } = clock.seen({ at: '2026-10-02T08:00:00Z', stated: '2026-10-02T16:30:00-06:00', day: '2026-10-02', wall: '2026-10-02 13:00–17:00' });
    expect([new Date(at), new Date(stated)]).toEqual([new Date(2026, 9, 2, 2), new Date(2026, 9, 2, 16, 30)]);
    expect([day, wall]).toEqual(['2026-10-02', '2026-10-02 13:00–17:00']);
  });

  it('gives a value nobody gave as it is', () => {
    expect(readerClock(now, 60).seen(undefined)).toBeUndefined();
  });
});
