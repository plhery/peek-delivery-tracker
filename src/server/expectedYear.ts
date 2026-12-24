import type { CarrierResult } from 'universal-parcel-scraper';

/**
 * How far ahead a day a parcel is expected can be: half a year. A carrier that writes "31 Dec" alone leaves the year to
 * its adapter, and one that reads it into the next year on 1 January is a year out.
 */
const FURTHEST_AHEAD_DAYS = 183;

/** The value with its day in the year nearest to the check, when it names a day over half a year ahead. */
function inNearestYear<Value>(value: Value, now: Date): Value | string {
  const [, year, day, rest] = typeof value === 'string' ? /^\s*(\d{4})(-\d{2}-\d{2})(.*)$/s.exec(value) ?? [] : [];
  if (!year) return value;
  const daysAhead = (of: number) => (Date.parse(`${of}${day}T00:00:00Z`) - now.getTime()) / 86_400_000;
  let nearest = Number(year);
  while (daysAhead(nearest) > FURTHEST_AHEAD_DAYS) nearest -= 1;
  // 29 February is no day of the year before: the value stays.
  const named = new Date(`${nearest}${day}T00:00:00Z`);
  return nearest !== Number(year) && named.toISOString().slice(4, 10) === day ? `${nearest}${day}${rest}` : value;
}

/**
 * A carrier's answer with the day the parcel is expected, and the start of its window, in the right year: a day over
 * half a year ahead is a near one an adapter read into the next year, and a parcel due yesterday would be expected next
 * December for as long as the carrier names the day. Any other answer is returned as it is.
 */
export function withExpectedYear(result: CarrierResult, now: Date): CarrierResult {
  const expected_delivery = inNearestYear(result.expected_delivery, now);
  const expected_delivery_from = inNearestYear(result.expected_delivery_from, now);
  return expected_delivery === result.expected_delivery && expected_delivery_from === result.expected_delivery_from
    ? result : { ...result, expected_delivery, expected_delivery_from };
}
