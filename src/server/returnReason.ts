import 'server-only';

import { isAddressProblem } from 'universal-parcel-scraper';
import type { TrackingEvent } from '../types';
import { leavesReturn, listedScans, type ReturnScan } from './returnInProgress';
import type { JsonObject } from './types';

/** The common scans, whatever their stage, that say why a parcel can go back: refused, a wrong address, never collected. */
const REASONS: ReadonlySet<string> = new Set(['address_incomplete', 'delivery_refused', 'pickup_deadline_passed', 'wrong_address']);

/** A refusal, in a carrier's own words, without accents. */
const REFUSED_WORDS = String.raw`\brefus(?:al|ed?|ee)\b|\brejected (?:by|the)\b|\brechazad[oa]\b|\brecus(?:ad[oa]|ou)\b|\brifiutat[oa]\b|\bverweigert\b|\bgeweigerd\b|\bodmow|拒签|拒收`;
const REFUSED = new RegExp(REFUSED_WORDS, 'iu');
/**
 * The same reasons, and a return somebody asked for, in a carrier's own words: many write them in one sentence with the
 * return ("The recipient refused acceptance. The shipment is being returned to sender."), which no common scan stands for.
 * Without them the missed delivery before such a scan would be told as the reason.
 */
const REASON_WORDS = new RegExp([
  REFUSED_WORDS,
  String.raw`\b(?:incorrect|invalid|wrong|insufficient|incomplete|unknown) (?:delivery )?address\b|\baddress (?:details )?(?:is |was )?(?:error|incomplete|incorrect|unknown|insufficient|wrong|invalid)\b`,
  String.raw`\badresse (?:[a-z]+ ){0,5}(?:incomplete|incorrecte|erronee)\b|\bdireccion (?:actual|incorrecta|incompleta|insuficiente)\b|\bendereco (?:incorreto|incompleto|insuficiente|errado)\b`,
  String.raw`\breturned as requested\b|\brequest (?:from|by) the (?:sender|recipient) to return\b|\bcancelado pelo destinatario\b`,
  // A request to keep it, delay it or bring it another way sends nothing back.
  String.raw`\b(?:return(?:ed)?|cancell?ed|stopped)\b.*\b(?:customer|consignee|sender|recipient)(?:'s)? request\b|\b(?:customer|consignee|sender|recipient)(?:'s)? request\b.*\breturn`,
].join('|'), 'iu');
/** Never collected, in a carrier's own words: by its recipient, or by the carrier at the sender's, before it had the parcel. */
const UNCOLLECTED = new RegExp([
  String.raw`\bunclaimed\b|\buncollected\b|\bnot (?:been )?(?:picked up|collected)\b|\bcollection deadline (?:has )?(?:expired|passed)\b|\bpas ete (?:retire|reclame)|\bnicht (?:rechtzeitig )?abgeholt\b`,
  String.raw`\bno (?:ha sido |fue )?(?:recogid|retirad|reclamad)[oa]\b|\bnao (?:foi )?(?:retirad|levantad|reclamad)[oa]\b|\btermini di giacenza\b|\bnon ritirat[oa]\b|\bniet (?:afgehaald|opgehaald)\b|\bnieodebran`,
].join('|'), 'iu');
/** The common scans of a failed delivery that give its cause: those reasons, or that nobody was there. */
const CAUSES: ReadonlySet<string> = new Set([...REASONS, 'absent_next_day', 'absent_notice_left', 'notice_left', 'recipient_absent']);
/** Nobody there, no way in, or an address not found, a payment not made or another day asked for at the door, in a carrier's own words. */
const VISIT_WORDS = new RegExp([
  String.raw`\babsent|\bassente\b|\bausente\b|\bnot (?:at )?home\b|\bno (?:one|answer|response)\b|\bnot available\b|\bnot reach the recipient\b|\bcould not be (?:met|reached)\b|\bmissed (?:you|each other)\b|\bnicht angetroffen\b|\bnieobecn`,
  String.raw`\bclosed\b|\bno access\b|\bunable to access\b|\bunable to receive payment\b|\bendereco nao encontrado\b|\b(?:customer|consignee|sender|recipient)(?:'s)? request\b`,
].join('|'), 'iu');
/** A failed delivery told by its name alone. */
const BARE_WORDS = /^\W*(?:delivery (?:(?:attempt )?failed|attempted|issue)|(?:attempted|unsuccessful) delivery(?: attempt)?|reparto fallido)\W*$/iu;
/** What comes after a failed delivery, another attempt or the way back to the depot, and says nothing of the delivery. */
const NEXT_WORDS = new RegExp([
  String.raw`\b(?:another|new|next) (?:delivery|attempt|try)|\b(?:second|final) attempt will\b|\btry again\b|\bre-?deliver|\brescheduled\b|\bnova tentativa\b|\bnouvelle tentative\b|\bnuovo tentativo\b|\bnuevo intento\b|\bneuer zustellversuch\b|\bsera (?:re)?mis en livraison\b`,
  String.raw`\bback (?:to ds|at the delivery station)\b|\bzuruckgekehrt\b|\bdevuelto al deposito\b`,
].join('|'), 'iu');
/** What ends the visit or the wait a problem belongs to, reading back from it. */
const ROUND: ReadonlySet<string> = new Set(['out_for_delivery', 'ready_for_pickup', 'delivered', 'returned']);
/** A warning of what happens to a parcel nobody collects, which is no reason yet. */
const CONDITION = /\b(?:if|unless|si|s'il|falls|wenn)\b/iu;

const plainly = (words: string | null | undefined): string => (words ?? '').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('’', "'");

function states(reason: RegExp, words: string | null | undefined): boolean {
  const plain = plainly(words);
  return reason.test(plain) && !CONDITION.test(plain);
}

/** Where the oldest scan of the way back a parcel is on, or was, stands among its scans, newest first. */
function firstOfReturn(scans: readonly ReturnScan[]): number {
  let first = -1;
  for (const [index, scan] of scans.entries()) {
    if (scan.returnState === 'called_off') break;
    if (scan.stage === 'returned' || scan.returnState) first = index;
    else if (!leavesReturn(scans, index)) break;
  }
  return first;
}

/**
 * The id of the scan that says why a parcel goes or went back to its sender (`return_reason_scan`), among the scans the
 * apps list (`served`) with the words of their stored rows (`shown`): the last failed delivery, refusal, address problem,
 * pickup nobody made in time or return somebody asked for, before the return began. A failed delivery gives way to what
 * was named before it with no round between them: a refusal, which a courier's later try to bring the parcel doesn't undo,
 * and any cause where the failed delivery gives none ("Redelivery scheduled" hours after "Insufficient address"). One
 * without a cause is told where it says that the delivery failed, not where it only announces another attempt or the
 * parcel's way back to the depot. None after a later delivery round or wait at a pickup point, which ended in a way its
 * carrier doesn't tell, nor for a parcel that was delivered first. None either where the apps already say it: in the
 * newest scan, and in the one that started a return in progress (`start`), which they quote.
 */
export function returnReason(served: JsonObject, shown: readonly JsonObject[], start: string | null): string | null {
  const { scans, stage } = listedScans(served, shown);
  if (!start && stage !== 'returned') return null;
  const words = new Map(shown.map((row) => [String(row.id), typeof row.description === 'string' ? row.description : null]));
  const had = (scan: TrackingEvent) => scans.slice(scans.findIndex(({ id }) => id === scan.id) + 1).some(({ stage }) => stage !== 'registered' && stage !== 'exception');
  const names = (scan: TrackingEvent) => (scan.template && REASONS.has(scan.template.id)) || isAddressProblem(words.get(scan.id))
    || (['exception', 'returned'].includes(scan.stage) && (states(REASON_WORDS, words.get(scan.id)) || (states(UNCOLLECTED, words.get(scan.id)) && had(scan))));
  const says = (scan: TrackingEvent) => scan.stage === 'failed_attempt' || names(scan);
  const refuses = (scan: TrackingEvent) => scan.template?.id === 'delivery_refused'
    || (['exception', 'failed_attempt'].includes(scan.stage) && states(REFUSED, words.get(scan.id)));
  const cause = (scan: TrackingEvent) => names(scan) || (scan.stage === 'failed_attempt'
    && (CAUSES.has(scan.template?.id ?? '') || states(REASON_WORDS, words.get(scan.id)) || states(UNCOLLECTED, words.get(scan.id)) || VISIT_WORDS.test(plainly(words.get(scan.id)))));
  const told = (index: number): TrackingEvent | null => {
    const failed = scans[index]!;
    if (failed.stage !== 'failed_attempt') return failed;
    const round = scans.findIndex((scan, at) => at > index && (scan.returnState || ROUND.has(scan.stage) || scan.template?.id === 'failed_to_pickup_point'));
    const visit = scans.slice(index, round < 0 ? undefined : round);
    const refused = visit.find(refuses);
    if (refused || cause(failed)) return refused ?? failed;
    const plain = plainly(words.get(failed.id));
    const next = failed.template ? failed.template.id !== 'delivery_failed' : NEXT_WORDS.test(plain);
    const bare = failed.template || next || BARE_WORDS.test(plain);
    return visit.find((scan) => bare ? cause(scan) : names(scan)) ?? (next ? null : failed);
  };
  const first = start ? scans.findIndex((scan) => scan.id === start) : firstOfReturn(scans);
  if (first < 0 || says(scans[0]!)) return null;
  for (const [index, scan] of scans.entries()) {
    if (index < first) continue;
    // Missed, then taken to a pickup point: what the parcel goes back for happened there.
    if (scan.template?.id === 'failed_to_pickup_point') return null;
    if (says(scan)) return start && index === first ? null : told(index)?.id ?? null;
    if (index > first && (scan.returnState || ROUND.has(scan.stage))) return null;
  }
  return null;
}
