import { expect, it } from 'vitest';
import { letterAsksDue, type LetterAsk } from './letterAsks';

const now = Date.parse('2026-09-10T12:00:00Z');
const due = (carriers: Record<string, LetterAsk>, asked_at = '2026-09-10T10:00:00Z') =>
  letterAsksDue(['yusuda', 'ydh'], { number: 'YD9999999970YQ', asked_at, carriers }, now);
const known: LetterAsk = { asks: 1, answer: { known: true } }, unknown: LetterAsk = { asks: 1, answer: { known: false } };

it('asks carriers never asked, and none about a number no waybill is a letter off', () => {
  expect(letterAsksDue(['yusuda', 'ydh'], undefined, now)).toBe(true);
  expect(letterAsksDue([], undefined, now)).toBe(false);
});

it('asks on while one that gave no answer can still settle which carrier it is', () => {
  expect(due({ yusuda: known, ydh: { asks: 2 } })).toBe(true);
  expect(due({ yusuda: known, ydh: { asks: 3 } })).toBe(false);
  // A carrier a release added is asked beside what the others said.
  expect(due({ yusuda: unknown })).toBe(true);
  expect(due({ yusuda: unknown, ydh: unknown })).toBe(false);
  expect(due({ yusuda: known, ydh: known })).toBe(false);
  // The only one that knows its own did not bring its scans yet.
  expect(due({ yusuda: { ...known, asks: 2 }, ydh: unknown })).toBe(true);
  expect(due({ yusuda: { ...known, asks: 3 }, ydh: unknown })).toBe(false);
  // One that never answered leaves nothing to settle, whatever another may still say.
  expect(due({ yusuda: { asks: 3 }, ydh: { asks: 1 } })).toBe(false);
});

it('asks none once the parcel of the only one that knows its own was set aside', () => {
  expect(letterAsksDue(['yusuda', 'ydh'], { number: 'YD9999999970YQ', asked_at: '2026-09-01T10:00:00Z', closed: true, carriers: { yusuda: known } }, now)).toBe(false);
});

it('leaves a day between two lookups of a parcel booked without a scan', () => {
  const booked = (asks: number, asked_at: string) => letterAsksDue(['yusuda', 'ydh'],
    { number: 'YD9999999970YQ', asked_at, booked: true, carriers: { yusuda: { ...known, asks }, ydh: unknown } }, now);
  expect(booked(1, '2026-09-09T12:00:01Z')).toBe(false);
  expect(booked(1, '2026-09-09T12:00:00Z')).toBe(true);
  expect(booked(2, '2026-09-09T12:00:00Z')).toBe(true);
  expect(booked(3, '2026-09-01T12:00:00Z')).toBe(false);
  // Nor beside a carrier a release added.
  expect(due({ yusuda: { ...known, asks: 3 } })).toBe(false);
});

it('leaves an hour between two asks', () => {
  expect(due({ yusuda: known, ydh: { asks: 1 } }, '2026-09-10T11:00:01Z')).toBe(false);
  expect(due({ yusuda: known, ydh: { asks: 1 } }, '2026-09-10T11:00:00Z')).toBe(true);
});
