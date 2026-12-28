import 'server-only';
import { recognitionCandidates } from 'universal-parcel-scraper';
import type { Recognition } from 'universal-parcel-scraper/node';

/** How many checks ask a carrier about such a waybill at most, while its tracker gives no answer. */
const LETTER_ASKS = 3;
/** The least time between two of them, so refreshes during one outage don't use them up. */
const RETRY_MS = 3_600_000;
/** The least time between two lookups of a parcel its forwarder holds without a scan: it shows one once it is handed over. */
const BOOKED_RETRY_MS = 24 * RETRY_MS;

/** In how many checks a carrier was asked, and what it said about the waybill, once it has. */
export interface LetterAsk { asks: number; answer?: Recognition }

/**
 * The forwarders of the waybills a number may stand for with one letter slip put right (the scraper's `repairs`), when
 * no carrier's rule takes it. They are guesses, and their adapters look up the other waybill, so recognition alone
 * asks them, all beside one another: a provider that names one gives no lead to follow, no check comes sooner for
 * them, and none is a carrier to name to the reader.
 */
export function letterGuesses(number: string): string[] {
  return recognitionCandidates(number, { repairs: true }).flatMap(({ carrier, repaired }) => repaired ? [carrier] : []);
}

/** What the guesses were asked about a number, kept apart from the other carriers' `candidate_probes`. */
export interface LetterAsks {
  number: string;
  asked_at: string;
  carriers: Record<string, LetterAsk>;
  /** The one that alone knows its waybill holds the parcel without a scan yet, as the last lookup found. */
  booked?: boolean;
  /** The one that alone knew its waybill looked the parcel up and said anything else: nothing is left to ask, whether that filed the parcel or not. */
  closed?: boolean;
}

/**
 * Whether a check asks them. One files the parcel only when it alone knows its waybill, so all are done with once two
 * know theirs, or once one was asked LETTER_ASKS times. One that answered is not asked again: its answer is
 * remembered while the others are asked. Only the lookup of the parcel it alone knows is repeated: when that failed, or
 * a day later when the parcel was booked but not scanned yet.
 */
export function letterAsksDue(carriers: readonly string[], asked: LetterAsks | undefined, now: number): boolean {
  const known = carriers.filter((carrier) => asked?.carriers[carrier]?.answer?.known);
  const silent = carriers.filter((carrier) => !asked?.carriers[carrier]?.answer);
  const open = [...silent, ...known];
  return !asked?.closed && known.length < 2 && open.length > 0 && open.every((carrier) => (asked?.carriers[carrier]?.asks ?? 0) < LETTER_ASKS)
    && (!asked || now - Date.parse(asked.asked_at) >= (asked.booked ? BOOKED_RETRY_MS : RETRY_MS));
}
