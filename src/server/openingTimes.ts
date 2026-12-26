import {
  OPENING_DEVICES, OPENING_LEFT, OPENING_PAGES, OPENING_VISITS, OPENING_WINDOW, type OpeningPage, type OpeningWindow,
} from '../lib/openingTimesConfig';
import { HttpError } from './api';
import type { JsonObject } from './types';

/** One opening of a page as its browser tells it: three ranges of time (`OPENING_BOUNDS`), and nothing that names the reader. */
export interface OpeningTimes {
  page: OpeningPage;
  device: typeof OPENING_DEVICES[number];
  visit: typeof OPENING_VISITS[number];
  /** The server's first byte. */
  answered: number;
  /** The page's answer stood. */
  shown: number;
  /** Its buttons worked. */
  works: number;
}

const oneOf = (values: readonly string[], value: unknown) => typeof value === 'string' && values.includes(value);
const range = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= OPENING_LEFT;

export function readOpeningTimes(body: JsonObject): OpeningTimes {
  const { page, device, visit, answered, shown, works } = body;
  if (!oneOf(OPENING_PAGES, page) || !oneOf(OPENING_DEVICES, device) || !oneOf(OPENING_VISITS, visit)
    || !range(answered) || answered === OPENING_LEFT || !range(shown) || !range(works)) {
    throw new HttpError(400, 'Send the kind of page, device and visit, and the three ranges of time');
  }
  return { page, device, visit, answered, shown, works } as OpeningTimes;
}

/** Whether openings are counted at this moment: a page may stay open past the window, or its clock be wrong. */
export function countsOpenings(now: number, counted: OpeningWindow | null = OPENING_WINDOW): boolean {
  return counted !== null && now >= Date.parse(counted.from) && now < Date.parse(counted.to);
}
