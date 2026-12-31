import 'server-only';

import type { ApiTrackingEventRow } from '../generated/apiContract';
import { currentEvent } from '../lib/stages';
import { toEvent } from '../store/apiRepo';
import { servedTemplate, STORED_WORDS } from './scanTemplates';
import { isRecord, type JsonObject } from './types';

/** The common scan that says a parcel is on its way to its pickup point. A carrier that writes it during a round keeps the round's stage. */
const TO_POINT = 'to_pickup_point';

/** A carrier's codes for a round to a shop or a locker, whose words can leave the place out ("Delivery update"). */
const POINT_CODES: Readonly<Partial<Record<string, readonly string[]>>> = {
  'dpd-at': ['IN_DELIVERY/BOX', 'IN_DELIVERY/SHOP'],
  'evri-uk': ['3/DELIVERING_TO_PARCELSHOP'],
};

/**
 * The same in a carrier's own sentence, without accents, where no common scan stands for it. The sentence itself says that
 * the parcel goes to a shop or a locker: a point of unknown kind ("to the delivery point") or one of two ways ("to the
 * point or courier") is none, nor is a parcel already left there.
 */
const POINT_WORDS = new RegExp([
  String.raw`\b(?:delivery|will be delivered|deliver(?:ing)? the consignment|on (?:it'?s|the) way) to (?:(?:a|an|our|the|your)(?: chosen| selected)? )?(?:dhl )?(?:pickup )?(?:parcel ?(?:locker|pick ?up point|point|shop)|collection point|locker|packstation|pick-?up point|service ?point)\b(?! or (?:(?:a|an|by|the|to|your) )*(?:address|courier|door|home|neighbou?r|recipient)\b)`,
  String.raw`\bin zustellung an (?:den |die )?(?:pickup )?(?:packstation|paketshop|paketstation)\b|\bauf dem weg zu[mr] (?:packstation|paketshop)\b|\ban den paketshop zugestellt\b`,
  String.raw`\ben reparto hacia el punto de conveniencia\b|\bsaiu para entrega em locker\b|\bw drodze do (?:automatu|punktu)\b|\bzaduzena za paketomat\b`,
].join('|'), 'iu');

/**
 * Carriers whose answer names the pickup point they bring the parcel to while it is on its way, and none for a parcel they
 * take elsewhere. Ecoscooting is left out: it says "out for delivery" of a parcel already left at the shop too.
 */
const NAMES_POINT_AHEAD: ReadonlySet<string> = new Set([
  'bpost', 'bring-posten', 'chronopost', 'dhl-ecommerce-nl', 'dpd-de', 'hermes-de', 'inpost', 'packeta', 'postnord',
]);

/** How long before the newest scan another one belongs to the same round: the next morning's is another, often to the door. */
const ROUND_MS = 12 * 60 * 60_000;

/** A scan as its round is read. */
export interface RoundScan { stage: string; occurredAt: string; toPoint?: boolean }

/**
 * Whether a stored scan says that the round goes to a shop or a locker: by its common scan, its carrier's code, its words,
 * or the `point` its carrier's answer names (`NAMES_POINT_AHEAD`).
 */
export function saysToPoint(row: JsonObject, parcelCarrier: unknown, point: unknown): boolean {
  if (row.stage !== 'out_for_delivery') return false;
  const source = typeof row.provider_event_id === 'string' ? row.provider_event_id.split(':')[0]! : '';
  const relayed = typeof row.universal_provider === 'string' && row.universal_provider !== '';
  if (!relayed && NAMES_POINT_AHEAD.has(source) && typeof point === 'string' && point.trim()) return true;
  if (!relayed && typeof row.provider_code === 'string' && POINT_CODES[source]?.includes(row.provider_code)) return true;
  if (servedTemplate(row, parcelCarrier)?.id === TO_POINT) return true;
  return [row.description, row[STORED_WORDS]].some((words) => typeof words === 'string'
    && POINT_WORDS.test(words.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('’', "'")));
}

/** Whether the round a scan is on (`current`, out for delivery) goes to a shop or a locker, as it or an earlier scan of that round says. */
export function roundGoesToPoint(current: RoundScan, scans: readonly RoundScan[]): boolean {
  const at = Date.parse(current.occurredAt);
  const before = scans.filter((scan) => Date.parse(scan.occurredAt) <= at);
  // Any other step since, as a missed delivery or a night at the depot, ended the round before.
  const since = Math.max(at - ROUND_MS, ...before.filter((scan) => scan.stage !== 'out_for_delivery' && scan.stage !== 'pending').map((scan) => Date.parse(scan.occurredAt)));
  return before.some((scan) => scan.toPoint && Date.parse(scan.occurredAt) >= since);
}

/**
 * Whether the apps say "On its way to the pickup point" in place of "Out for delivery" (`round_to_pickup_point`): the scan
 * that heads the parcel (`served`, the row as withEventPlaces serves it) is out for delivery, and its carrier says that
 * this round goes to a shop or a locker, in the stored rows of the scans the apps list (`shown`). Never guessed: a carrier
 * that takes every parcel to a shop without saying so is out for delivery.
 */
export function roundToPoint(row: JsonObject, served: JsonObject, shown: readonly JsonObject[]): boolean {
  if (!Array.isArray(served.tracking_events)) return false;
  const data = isRecord(row.carrier_data) ? row.carrier_data : {};
  const events = served.tracking_events.filter(isRecord).map((event) => toEvent(event as unknown as ApiTrackingEventRow));
  const current = currentEvent(events, data.return_held === true ? true : undefined);
  if (current?.stage !== 'out_for_delivery') return false;
  return roundGoesToPoint(current, shown.map((scan) => ({
    stage: String(scan.stage), occurredAt: String(scan.occurred_at), toPoint: saysToPoint(scan, row.carrier, data.pickup_point),
  })));
}
