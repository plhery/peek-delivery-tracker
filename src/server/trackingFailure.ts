import { CarrierError, NoHistoryError, carrierErrorKind, isPlaceholderNumber } from 'universal-parcel-scraper';
import { PLACEHOLDER_NUMBER } from '../lib/messages';

/**
 * A carrier's own tracking that does not know the item yet: Ukrposhta's status API
 * or portal, Royal Mail's, myDSV's search, Ecoscooting's order query; or one that lists
 * it without a scan (Pošta Srbije, Slovenská pošta, DHL eCommerce's Webtrack). The
 * source answered, but may not prove absence, so the adapter raises these as
 * inconclusive with these reasons. A regional tracker that does not list the item
 * (DHL eCommerce's Webtrack, `webtrack_not_found`) is no such answer: the carrier's
 * global one may know it. Nor is one that withholds the item's scans (WITHHELD_REASON)
 * a failure: it answered, and answers the same until something changes.
 */
export const UNKNOWN_ITEM_REASONS: ReadonlySet<string> = new Set([
  'status_api_not_found', 'portal_not_found', 'no_history', 'webtrack_no_history', 'tracking_withheld',
]);

/**
 * How long after a parcel's newest scan its own carrier, which gave that history, may stop listing it: carriers drop a
 * parcel some days after it stops moving, as SEUR does for one left at its pickup point. Such an answer, with nothing
 * else answering, is the carrier's answer for that parcel, not a failure (trackingAudit.ts), and the schedule asks it
 * daily (trackingSync.ts). A carrier that stops listing parcels still moving still fails their refreshes.
 */
export const CARRIER_DROPS_AFTER_MS = 7 * 24 * 60 * 60 * 1_000;

/**
 * A carrier's tracking that holds the number but shows no scan for it: ORLEN Paczka's error 1004 (a wrong
 * number, a parcel already collected or an Allegro one), MaltaPost's untrackable items, an item type
 * Slovenská pošta or PIN AG does not track. Asking again soon gets the same answer, so routing waits
 * longer before it does (trackingRouting.ts).
 */
export const WITHHELD_REASON = 'tracking_withheld';

/**
 * A carrier that says nothing about a number without the last 4 digits of the recipient's or sender's phone, whether
 * or not the number exists (JD Logistics, J&T Thailand): neither a failure nor a sign that it holds the parcel. It is
 * counted with the missing inputs (`input_required`), and takes no health sample.
 */
export const PHONE_REASON = 'phone_required';

/**
 * A carrier's tracking that places the parcel with its group's unit in another
 * country, which the lookup's next step asks: DPD Germany's guest API or app
 * answering for a parcel DPD France now holds. The source answered; the
 * parcel is no longer its own.
 */
export const HANDED_OFF_REASONS: ReadonlySet<string> = new Set(['other_country']);

/**
 * Peek's verdict on a carrier's answer that gave its status alone (`summary_only`) and that the check set aside: the
 * carrier answered, so it is counted as its own outcome, `summary_only`, not as one without history (stepRecorder.ts).
 */
export const SUMMARY_ONLY = 'summary_only' as const;

/** Whether an error is Peek's record of a set-aside answer that gave the carrier's status alone. */
export function summaryOnlyAnswer(error: unknown): boolean {
  return error instanceof NoHistoryError && error.reason === SUMMARY_ONLY;
}

/**
 * A carrier's verification its adapter declines on purpose rather than guess at: JD's browser
 * service leaves a puzzle it cannot read, a stale one or a guest session that changed under it
 * unanswered. The adapter works; the parcel waits for a check that meets a readable one.
 */
export const ABSTAINED_REASONS: ReadonlySet<string> = new Set(['verification_unreadable']);

export { PLACEHOLDER_NUMBER } from '../lib/messages';

/**
 * A lookup our own pacing refused before any request went out (`self_paced`): Poste Italiane
 * searched as often as an hour allows or paused after a CAPTCHA, a DHL Express key's next turn too
 * late. Nobody was asked, so it is no failure and no rate limit of the carrier's; its
 * `retryAfterMs` says when the next search frees up. A carrier's own 429 carries no reason.
 */
export function selfPacedRefusal(error: unknown): boolean {
  return carrierErrorKind(error) === 'rate_limited' && carrierErrorReason(error) === 'self_paced';
}

/**
 * Carriers whose 429 is a quota their API shares with every caller: Spring GDS's lookups go
 * through PostNL's API, 20 calls a minute for everyone. Such a refusal tells how busy the API
 * is, not whether the carrier works, so tracking health leaves it out; the lookup still counts
 * as rate limited, and routing still waits as for any 429.
 */
const SHARED_QUOTA_CARRIERS: ReadonlySet<string> = new Set(['spring-gds']);

/** A carrier's refusal under such a shared quota. */
export function sharedQuotaRefusal(carrier: string, error: unknown): boolean {
  return SHARED_QUOTA_CARRIERS.has(carrier) && carrierErrorKind(error) === 'rate_limited';
}

/** Why a carrier answered as it did (`parcel_found`, `postcode_mismatch`): the first reason in the error's causes. */
export function carrierErrorReason(error: unknown): string | undefined {
  const seen = new Set<Error>();
  let current = error;
  for (let depth = 0; current instanceof Error && !seen.has(current) && depth < 8; depth += 1) {
    seen.add(current);
    if (current instanceof CarrierError && typeof current.reason === 'string') {
      return /^[a-z][a-z0-9_]{0,63}$/.test(current.reason) ? current.reason : undefined;
    }
    current = current.cause;
  }
  return undefined;
}

/**
 * The carrier a provider names for a number whose history it could not date, as an answer's `discovered_carrier` does:
 * it read the carrier's scans, and the carrier may date them itself.
 */
export function undatedHistoryCarrier(error: unknown): string | undefined {
  const seen = new Set<Error>();
  let current = error;
  for (let depth = 0; current instanceof Error && !seen.has(current) && depth < 8; depth += 1) {
    seen.add(current);
    if (current instanceof CarrierError && current.reason === 'undated_history') {
      const { discoveredCarrier } = current as { discoveredCarrier?: unknown };
      return typeof discoveredCarrier === 'string' ? discoveredCarrier : undefined;
    }
    current = current.cause;
  }
  return undefined;
}

/** A source's refusal of the number: one it does not issue, or a placeholder. A later release may take either. */
export function refusedNumberCode(code: unknown): boolean {
  return code === 'carrier:invalid_input' || code === PLACEHOLDER_NUMBER;
}

/**
 * Whether a stored parcel's number is a placeholder the scraper refuses to look up, such as 123456789: providers
 * merge other people's shipments under one. Such a parcel is served without what was stored from it (eventPlaces.ts).
 */
export function placeholderNumber(row: { tracking_number?: unknown }): boolean {
  return typeof row.tracking_number === 'string' && isPlaceholderNumber(row.tracking_number);
}

/** Stable public copy codes. Full diagnostics remain in the tracking audit. */
export function trackingFailureCode(error: unknown): string | null {
  // A number that names several parcels, such as an Australia Post consignment of
  // several articles, answers inconclusively: the owner has to add each parcel's own number.
  let current = error;
  for (let depth = 0; current instanceof Error && !(current instanceof CarrierError) && depth < 8; depth++) current = current.cause;
  if (current instanceof CarrierError && current.reason === 'several_parcels') return 'carrier:several_parcels';
  if (current instanceof CarrierError && current.reason === 'placeholder_number') return PLACEHOLDER_NUMBER;
  const kind = carrierErrorKind(error);
  return kind ? `carrier:${kind}` : null;
}

/** Every source answered, with no scan the parcel lacks: the scans already found are kept. */
export const NO_NEW_SCANS = 'carrier:no_new_scans';

/**
 * Whether every source the router keeps a failure for answered without a scan: not found, or listed without
 * history. Nothing failed, so a parcel with scans has no news rather than an outage. Another source refusing
 * the number as none it issues (a delivery partner asked for its leg, a provider) has answered too; the
 * parcel's own carrier refusing it, `carrier`, has a failure of its own to show.
 */
export function answeredWithoutNews(failures: Record<string, { kind: string }>, carrier?: string): boolean {
  const entries = Object.entries(failures).filter(([, failure]) => failure);
  return entries.length > 0 && entries.every(([source, { kind }]) => kind === 'not_found' || kind === 'no_history'
    || (kind === 'invalid_input' && source !== carrier));
}

/** Do not blame one provider when several failed for different reasons. */
export function deferredTrackingFailure(
  failures: Record<string, { user_error?: string; kind: string }>,
  configuredCarrier: string,
): string | null {
  // The scraper refuses a placeholder number from every source alike: one refusal names it.
  if (Object.values(failures).some(failure => failure?.user_error === PLACEHOLDER_NUMBER)) return PLACEHOLDER_NUMBER;
  // The parcel's own carrier needs an input, refuses the number or finds several parcels under it:
  // only the parcel's details can change that.
  const own = failures[configuredCarrier]?.user_error;
  if (own === 'carrier:input_required' || own === 'carrier:invalid_input' || own === 'carrier:several_parcels') return own;
  const codes = Object.values(failures).map(failure => failure.user_error
    ?? ({ rate_limited: 'carrier:rate_limited', verification: 'carrier:challenge', not_found: 'carrier:not_found' } as Record<string, string>)[failure.kind]);
  return codes.length && codes[0] && codes.every(code => code === codes[0]) ? codes[0] : null;
}
