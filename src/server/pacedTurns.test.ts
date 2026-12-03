// The checks a carrier's own pacing deferred come back at turns of their own, a run apart, rather than all when its next
// read frees up.
import { describe, expect, it } from 'vitest';
import { PACED_TURN_GAP_MS, PacedTurns } from './pacedTurns';

const at = (time: string) => Date.parse(`2026-09-10T${time}Z`);
const now = at('10:00:00');

describe('a paced check\'s turn', () => {
  it('is when the read frees up for the first, then a run apart for each other number', () => {
    const turns = new PacedTurns();
    const free = at('10:08:00');
    expect(['A', 'B', 'C'].map((number) => turns.take('correios-br', number, free, now)))
      .toEqual([free, free + PACED_TURN_GAP_MS, free + 2 * PACED_TURN_GAP_MS]);
  });

  it('stays a number\'s while it is still to come, so copies of one number share their lookups', () => {
    const turns = new PacedTurns();
    expect(turns.take('correios-br', 'A', at('10:08:00'), now)).toBe(at('10:08:00'));
    expect(turns.take('correios-br', 'B', at('10:08:00'), now)).toBe(at('10:10:00'));
    expect(turns.take('correios-br', 'A', at('10:08:00'), now)).toBe(at('10:08:00'));
    // Deferred again at its turn, until 10:09, the number takes the next turn clear of B's :10.
    expect(turns.take('correios-br', 'A', at('10:09:00'), at('10:08:00'))).toBe(at('10:13:00'));
  });

  it('keeps clear of the minutes other numbers took in the last hour, an hour later too', () => {
    const turns = new PacedTurns();
    turns.take('correios-br', 'A', at('10:08:00'), now);
    // Their later hours open at :08 and :10.
    turns.take('correios-br', 'B', at('10:08:00'), now);
    expect(turns.take('correios-br', 'C', at('11:09:00'), at('11:00:00'))).toBe(at('11:13:00'));
    // A turn given over an hour ago no longer counts.
    expect(turns.take('correios-br', 'D', at('11:10:00'), at('11:10:00'))).toBe(at('11:10:00'));
  });

  it('counts each carrier\'s turns apart', () => {
    const turns = new PacedTurns();
    turns.take('correios-br', 'A', at('10:08:00'), now);
    expect(turns.take('poste-italiane', 'B', at('10:08:00'), now)).toBe(at('10:08:00'));
  });

  it('is when the read frees up once every minute of the hour is taken', () => {
    const turns = new PacedTurns();
    for (let index = 0; index < 30; index++) turns.take('correios-br', `N${index}`, at('10:08:00'), now);
    expect(turns.take('correios-br', 'last', at('10:08:00'), now)).toBe(at('10:08:00'));
  });
});
