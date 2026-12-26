import { CARRIER_HANDOFF_MAX_AGE_MS as MAX_AGE_MS, CARRIER_HANDOFF_MAX_LENGTH as MAX_LENGTH, CARRIER_HANDOFF_STORAGE_KEY } from './carrierHandoffConfig';
import { LANDING_PATH } from './experience';
import { languagePath, type Locale } from './locale';

// A carrier id as the catalog writes it; the landing and the server check it against the catalog.
const CARRIER_ID = /^[a-z0-9][a-z0-9-]{0,62}$/;

/**
 * The landing a page's box opens: the one in the page's language, at the landing's own address, where
 * someone signed in sees it too (at `/` they see their deliveries).
 */
export function carrierHandoffLanding(locale: Locale): string {
  return locale === 'en' ? LANDING_PATH : languagePath(locale);
}

export interface CarrierHandoff {
  text: string;
  pick: boolean;
  /** The lookup the carrier is picked for, whose owner key this device holds. */
  link?: string;
  /** The carrier whose page the text was typed on or, with `pick`, the one the parcel's page has chosen. */
  carrier?: string;
}

/**
 * The text typed into a carrier's page's box, on its way to the tracker. A
 * tracking number never goes into an address, so the box notes it for this
 * tab and opens the landing, which takes the note once and looks it up, with
 * the page's carrier as a hint: the landing asks that carrier first. A
 * parcel's page notes its number this way too, to `pick` its carrier: the
 * landing then opens its carrier picker instead of looking the number up, and
 * the carrier chosen goes to the page's own `link` rather than to a new one.
 * A page that names the `carrier` to pick has it chosen in the picker's place,
 * with its field ready (J&T China's, for the last 4 digits of a phone).
 * Without session storage the landing opens with its field empty.
 */
export function writeCarrierHandoff(text: string, now = Date.now(), { pick = false, link, carrier }: { pick?: boolean; link?: string; carrier?: string } = {}): void {
  try {
    window.sessionStorage.setItem(CARRIER_HANDOFF_STORAGE_KEY, JSON.stringify({
      text: text.trim().slice(0, MAX_LENGTH), at: now, ...(pick ? { pick, ...(link ? { link } : {}) } : {}), ...(carrier ? { carrier } : {}),
    }));
  } catch { /* The landing opens anyway, and the number can be typed again. */ }
}

/** The text a carrier's page handed over a moment ago, once: the note is dropped whether it is used or not. */
export function takeCarrierHandoff(now = Date.now()): CarrierHandoff | null {
  const handed = readCarrierHandoff(now);
  try {
    window.sessionStorage.removeItem(CARRIER_HANDOFF_STORAGE_KEY);
  } catch { /* Without session storage there was no note. */ }
  return handed;
}

/** The text a page's box left for the landing, which `takeCarrierHandoff` takes. */
export function readCarrierHandoff(now = Date.now()): CarrierHandoff | null {
  try {
    const written = window.sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY);
    if (written === null) return null;
    const note = JSON.parse(written) as { text?: unknown; at?: unknown; pick?: unknown; link?: unknown; carrier?: unknown } | null;
    const age = now - Number(note?.at);
    if (typeof note?.text !== 'string' || !note.text.trim() || !(age >= 0 && age < MAX_AGE_MS)) return null;
    const pick = note.pick === true;
    return {
      text: note.text.trim().slice(0, MAX_LENGTH), pick, ...(pick && typeof note.link === 'string' ? { link: note.link } : {}),
      ...(typeof note.carrier === 'string' && CARRIER_ID.test(note.carrier) ? { carrier: note.carrier } : {}),
    };
  } catch {
    return null;
  }
}
