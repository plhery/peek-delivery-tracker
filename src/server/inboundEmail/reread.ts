import 'server-only';

import { HttpError } from '../api';
import { logOperationalEvent } from '../observability';
import { followedNumbers, needsPostcodeOnly, parcelNumbersInText, type ParcelAddition } from '../parcelsFromText';
import { waitableLinks } from '../shopWaits';
import type { InboundMailResult, SupabaseServiceClient } from '../supabase';
import { readInboundMail, type InboundMail } from './mail';
import { parcelDeliveryCarriers } from './parcelDelivery';
import { fromNoParcelSender } from './senders';
import { addFromMail, emailPostcode, loggedSender, mailReading, readText } from './receive';
import { shortCodeNumber, shortCodeVerdict } from './shortCodes';
import { tokenFromRecipient, type InboundEmailSettings } from './settings';

/**
 * A kept email read again with today's rules, on the maintainer's go (scripts/reread-kept-email.mjs), once a fix reads
 * parcels it missed. It adds them, as the email would have when it came, only for an email under a day old, whose
 * reader may still wait for them; for an older one, and in a dry run, it says what it would add and adds nothing. It
 * spends no allowance of emails, which the email spent when it came, but each parcel it adds counts against the
 * account's lookups. The reader's log of emails notes a parcel it added or named. Its report names carriers and
 * outcomes, never a number, a name or an address.
 */

/** How long after it came an email's parcels may still be added by reading it again. */
export const REREAD_HOURS = 24;
/** What a re-read's signature names in place of an email's recipient: no forwarding address is that. */
export const REREAD_RECIPIENT = 'reread';

/** One number the email names, without the number. */
export interface RereadNumber {
  carrier: string;
  /** A dry run's: how sure the reading is of its carrier. */
  confidence?: string;
  /**
   * A dry run's: `new`, `followed` (the account follows it already), `not added` (the email tells of its delivery),
   * `deleted` (its owner deleted its parcel for good, and a rule's email adds it no more) or `contradicted` (a doubtful code
   * whose carrier's answer showed another shipment). Once added: what became of it (ParcelAddition's outcome).
   */
  outcome: string;
  /** For a carrier that finds a parcel only with its postcode: the email gives it, or its owner is asked for it. */
  postcode?: 'email' | 'asked';
  /** A dry run's: the doubt ladder's code, which adding marks to verify when it is in doubt (shortCodes.ts). */
  toVerify?: true;
}

export interface RereadReport {
  id: number;
  /** Hours since the email came, to a tenth. */
  hoursOld: number;
  /**
   * How it is read (mailReading): a carrier's own email, a shipping email, one read for its links alone, one telling of
   * a delivery; or not at all, about no parcel without a tracking link, or one the parser refuses.
   */
  read: 'carrier' | 'shipping' | 'links' | 'delivered' | 'ignored' | 'unreadable';
  numbers: RereadNumber[];
  /** Mailing-tool redirects worded like tracking that adding would follow as the reader's click; a dry run follows none. */
  redirects: number;
  /** Whether it added the email's parcels. */
  applied: boolean;
  /** Why it added nothing: a dry run, or an email a day old or older. */
  held?: 'dry-run' | 'too-old';
  /** Once added, the email's outcome, as its log would note it (mailResult). */
  result?: InboundMailResult;
}

/** Reads the kept email `id` again, and adds its parcels with `apply` (see above). Null when none has that id. */
export async function rereadKeptMail(
  service: SupabaseServiceClient,
  settings: InboundEmailSettings,
  id: number,
  apply: boolean,
  now = Date.now(),
): Promise<RereadReport | null> {
  const kept = await service.keptInboundMail(id);
  if (!kept) return null;
  const hoursOld = Math.round((now - Date.parse(kept.receivedAt)) / 360_000) / 10;
  const report = (fields: Partial<RereadReport> & Pick<RereadReport, 'read'>): RereadReport => finish({
    id, hoursOld, numbers: [], redirects: 0, applied: false, ...fields,
  });
  let mail: InboundMail;
  try {
    mail = await readInboundMail(kept.raw, (address) => tokenFromRecipient(settings, address) !== null);
  } catch {
    return report({ read: 'unreadable' });
  }
  if (fromNoParcelSender(mail)) return report({ read: 'ignored' });
  const reading = mailReading(mail);
  const read = reading.carriers.length ? 'carrier' : reading.delivered ? 'delivered' : reading.linksOnly ? 'links' : 'shipping';
  if (reading.linksOnly && !mail.trackingLinks.length) return report({ read: 'ignored' });
  const held = !apply ? 'dry-run' : !(hoursOld < REREAD_HOURS) ? 'too-old' : null;

  if (!held) {
    const { additions, result } = await addFromMail(service, kept.userId, mail, reading, kept.receivedAt);
    if (result === 'unavailable') throw new HttpError(503, 'Parcel eligibility is temporarily unavailable');
    const added = additions.filter(({ outcome }) => outcome === 'added').length;
    if (result === 'added' || result === 'named') await service.recordInboundMail(kept.userId, result, added, null, loggedSender(mail, reading.label));
    return report({ read, applied: true, result, numbers: additions.map(addedNumber) });
  }

  // What adding would do, without adding, claiming or following anything a reader would.
  const { numbers, pairs, unresolved } = await parcelNumbersInText(kept.userId, readText(mail, reading), reading.carriers, {
    parcelCarriers: parcelDeliveryCarriers(mail.parcelDelivery),
  });
  // The code the doubt ladder takes, once the email's numbers are read, as a number of the email's.
  const waiting = !reading.delivered && !numbers.length && waitableLinks(unresolved).length > 0;
  const ladder = shortCodeVerdict(mail, reading, numbers.map(({ normalized }) => normalized), waiting);
  if (ladder?.add) numbers.push(shortCodeNumber(ladder.add));
  const followed = await followedNumbers(service, kept.userId, numbers, pairs);
  const deleted = reading.delivered || mail.sentByHand ? new Set<string>()
    : await service.accountDeletedNumbers(kept.userId,
      [...new Set([...numbers.flatMap(({ normalized }) => (followed.has(normalized) ? [] : [normalized])), ...pairs.flat()])]);
  // A pair is one package: one of its numbers deleted is the other's too, as where it is added.
  for (const both of pairs) if (both.some((number) => deleted.has(number))) for (const number of both) deleted.add(number);
  const doubtful = ladder?.add?.verify && !followed.has(ladder.add.normalized) ? [ladder.add.normalized] : [];
  const contradicted = await service.accountContradictedNumbers(kept.userId, doubtful);
  const postcode = emailPostcode(mail, reading) ? 'email' : 'asked';
  return report({
    read,
    held,
    redirects: reading.linksOnly || numbers.some(({ match }) => match.confidence === 'high') ? 0 : mail.redirectLinks.length,
    numbers: numbers.map(({ normalized, match }) => {
      const known = followed.has(normalized);
      const outcome = known ? 'followed' : reading.delivered ? 'not added' : deleted.has(normalized) ? 'deleted'
        : contradicted.has(normalized) ? 'contradicted' : 'new';
      return {
        carrier: match.carrier,
        confidence: match.confidence,
        outcome,
        ...outcome === 'new' && needsPostcodeOnly(match.carrier, normalized) ? { postcode } : {},
        ...!known && ladder?.add?.verify && ladder.add.normalized === normalized ? { toVerify: true as const } : {},
      };
    }),
  });
}

function addedNumber(addition: ParcelAddition): RereadNumber {
  if (addition.outcome !== 'added') return { carrier: addition.carrier, outcome: addition.outcome };
  return {
    carrier: addition.asks ?? addition.carrier,
    outcome: addition.outcome,
    ...addition.asks ? { postcode: 'asked' as const } : addition.postcode ? { postcode: 'email' as const } : {},
  };
}

function finish(report: RereadReport): RereadReport {
  logOperationalEvent('inbound_email_reread', {
    applied: report.applied, read: report.read, numbers: report.numbers.length, ...(report.held ? { held: report.held } : {}),
    ...(report.result ? { result: report.result } : {}),
  });
  return report;
}
