import 'server-only';
import { deliveryHandoff, recognitionCandidates, type CarrierResult } from 'universal-parcel-scraper';
import { universalCarrierHints } from 'universal-parcel-scraper/app';
import { isAmazonTrackingNumber } from '../lib/amazon';
import { detectCarrierMatch } from '../lib/carriers';
import { AUTOMATIC_CARRIER_IDS, requiredRequirements } from './carriers';
import { localClockCarrier } from './directLocalHistory';
import { letterGuesses } from './letterAsks';
import { normalizedLookupCountry } from './lookupCountry';
import { refusesNumber, sendsNothing } from './numberRefusal';
import { refusedNumberCode } from './trackingFailure';
import { asNewAs, catalogRules, directCarrier, lastResort, opensBrowser, pastRecognition, recognizers, releaseLapses, routingState, serviceFailure, storedRouting } from './trackingRouting';
import { isRecord, type JsonObject } from './types';

/**
 * Only parcels added this recently are looked at again, as carrier recognition only asks for them. Of the older ones,
 * those filed under no carrier are, for a carrier they never asked (`lateCarriers`).
 */
export const REDETECTION_WINDOW_MS = 30 * 24 * 60 * 60 * 1_000;

/**
 * How long after a parcel's last check a release waits before asking again a carrier the
 * parcel already asked whose lookup can open a browser: its answer would most likely come
 * back the same. Another is asked again at once.
 */
export const RELEASE_REASK_MS = 12 * 60 * 60 * 1_000;

/**
 * How long after a delivered or returned parcel's newest scan a release still asks again the
 * carrier its provider named whose service failed: a carrier that keeps failing would
 * otherwise be asked at almost every release for the rest of the month.
 */
export const FINISHED_REASK_MS = 7 * 24 * 60 * 60 * 1_000;

/**
 * The carrier the catalog's current rules point a parcel to, when the
 * parcel was last routed with other rules and has not asked that carrier yet:
 * one added or last checked before a scraper release brought a detection rule,
 * a carrier name or an adapter, which nobody may check any more (a lookup
 * whose link nobody opens), one filed under a carrier that only
 * recognition asked before, or one whose filed carrier answered on local
 * clocks that the catalog now dates, or that the release may date, once the
 * parcel has gone RELEASE_REASK_MS without a check. A parcel filed under no carrier gets its detected
 * or named carrier, else a carrier that recognizes its number under this release
 * and did not under the one that last routed it, or else the first carrier its
 * check's recognition would ask, asked before or not, once that carrier's wait
 * is over. A carrier the parcel already asked whose lookup
 * can open a browser waits until the parcel has gone RELEASE_REASK_MS without a
 * check, unless the answer it gave, set aside as older than the parcel or on
 * local clocks, would now be taken. A carrier whose service failed has not answered: it
 * counts as not asked once that failure's wait is over, for a delivered or returned parcel
 * only within FINISHED_REASK_MS of its newest scan. A carrier that shows the number only with an
 * input the parcel does not hold for it, such as a postcode, is passed over: the check would
 * not ask it. Null otherwise. Only parcels filed under no carrier, or showing a
 * universal provider's history, are looked at; a delivered or returned one only when it is
 * filed under no carrier, for a carrier with an adapter of its own that a provider named
 * and it never asked. Nothing is sent: the check
 * queued for the parcel asks the carrier. Carriers in `refused` are passed
 * over (rerouteAskable).
 */
export function rerouteCarrier(parcel: JsonObject, rules = catalogRules(), now = Date.now(),
  refused: ReadonlySet<string> = new Set()): string | null {
  return rerouteLead(parcel, rules, now, refused)?.carrier ?? null;
}

/**
 * The carrier a release's check would ask, and how likely that check is to change the
 * parcel's answer, the most likely first: 0, the carrier's own answer is now dated, it
 * refused the number under an older release, or the answer it gave that was set aside would
 * now be taken; 1, a carrier the parcel never asked, or one the release taught to recognize
 * or detect the number of a parcel filed under no carrier; 2, one a parcel filed under no carrier
 * asks again (a carrier only universal providers track included, once detection named it at its last
 * check), the first its recognition would ask, or the filed carrier whose answer on
 * local clocks the release may date. A release queues no check of a parcel filed under no
 * carrier at 2: its own schedule asks those again (queueRedetections).
 */
export interface RerouteLead { carrier: string; rank: 0 | 1 | 2 }

function rerouteLead(parcel: JsonObject, rules: string, now: number, refused: ReadonlySet<string>): RerouteLead | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const routing = storedRouting(parcel);
  const filed = String(parcel.carrier);
  const number = String(parcel.tracking_number ?? '');
  const unfiled = filed === 'unknown' || filed === 'intl-post';
  const provider = typeof data.tracking_provider === 'string';
  const finished = ['delivered', 'returned'].includes(String(parcel.current_stage));
  if (routing.rules === rules || data.original_carrier || (!unfiled && !provider) || (finished && !unfiled)) return null;
  // A carrier that refused the number under an older release counts as not asked:
  // this release's adapter may take it (rerouteAskable checks).
  const refusedBefore = (carrier: string) => refusedNumberCode(routing.failures[carrier]?.user_error);
  // An answer set aside as older than the parcel that the parcel's newest scan has since
  // come back to, as a provider's corrected clock brings it, or one on local clocks that
  // the catalog now dates: the carrier's check would take it. One without movement wouldn't.
  const fits = (carrier: string) => {
    const aside = routing.set_aside?.[carrier];
    return aside?.reason === 'local_clock' ? !localClockCarrier(carrier)
      : asNewAs(Date.parse(aside?.newest ?? ''), Date.parse(routing.last_event_at ?? ''));
  };
  // The carrier answered about the number without tracking it: not found, no history, an input it
  // wants, the recipient's phone digits among them (`phone_asked`). A failure of its service (an outage page, a
  // lost connection, a bot check, an answer its adapter could not read) is no answer: a later release asks it
  // again once its wait is over.
  const answeredWithout = (carrier: string) => Boolean(routing.failures[carrier]) && !refusedBefore(carrier)
    && (routing.failures[carrier].phone_asked === true || !serviceFailure(routing.failures[carrier]));
  const asked = (carrier: string) => carrier === routing.confirmed_carrier || Boolean(routing.set_aside?.[carrier])
    || answeredWithout(carrier) || Boolean(routing.candidate_probes?.[carrier]);
  const checkedRecently = now - Date.parse(String(parcel.last_synced_at ?? '')) < RELEASE_REASK_MS;
  // A refusal or an unreadable answer waits no longer: the check this release queues asks again.
  // Until a failure's wait is over, that check would not ask the carrier.
  const failureWaits = (carrier: string) => Date.parse(routing.failures[carrier]?.retry_at ?? '') > now
    && !releaseLapses(carrier, routing.failures[carrier]);
  const waiting = (carrier: string) => Date.parse(routing.candidate_probes?.[carrier]?.retry_at ?? '') > now
    || failureWaits(carrier) || (checkedRecently && opensBrowser(carrier) && asked(carrier) && !fits(carrier));
  // The check lends no carrier another's input and guesses none (tryDirect): a carrier that needs one
  // the parcel does not hold for it is never asked, and listing it would queue the same check at every release.
  const lacksInput = (carrier: string) => requiredRequirements(carrier, number).length > 0
    && !(routing.confirmed_carrier === carrier && routing.confirmed_number === number);
  // A carrier with an adapter of its own that the parcel never asked, or an unfiled parcel
  // can ask again, or one an unfiled parcel's check asks the providers about.
  const leads = (carrier: string | undefined): carrier is string => carrier !== undefined && carrier !== filed
    && !refused.has(carrier) && AUTOMATIC_CARRIER_IDS.has(carrier) && (!directCarrier(carrier) ? unfiled
      : !lacksInput(carrier) && (unfiled ? carrier !== routing.confirmed_carrier && !waiting(carrier) : !asked(carrier) && !failureWaits(carrier)));
  const lead = (carrier: string, rank: 0 | 1 | 2 = asked(carrier) ? 2 : 1): RerouteLead =>
    ({ carrier, rank: refusedBefore(carrier) ? 0 : rank });
  // The names a provider gave, read with today's aliases and number rules. Names that read as they did at the last
  // check (`routing.named`) bring nothing new: that check asked the carrier the provider's answer settled on, which its
  // scans can make another one, and so would the next. A name the check never asks would queue one at every release.
  const names = Array.isArray(data.reported_carriers)
    ? data.reported_carriers.filter((name): name is string => typeof name === 'string') : [];
  const read = names.length ? universalCarrierHints(names, number).discovered_carrier : undefined;
  const named = names.length && routing.named === (read ?? null) ? routing.discovered_carrier ?? read : read;
  // A delivered or returned parcel has no next check to ask the carrier its provider names.
  // A release checks it for such a carrier with an adapter of its own that it never asked,
  // such as one the release added, whose answer files the parcel there. One whose service
  // failed is asked again only while the parcel's newest scan is recent.
  if (finished) {
    const failedLongAfter = (carrier: string) => serviceFailure(routing.failures[carrier])
      && now - Date.parse(routing.last_event_at ?? '') > FINISHED_REASK_MS;
    return leads(named) && directCarrier(named) && !asked(named) && !refusedBefore(named) && !failedLongAfter(named)
      ? lead(named, 1) : null;
  }
  const taken = Object.keys(routing.set_aside ?? {}).find((carrier) => fits(carrier) && carrier !== filed
    && !refused.has(carrier) && AUTOMATIC_CARRIER_IDS.has(carrier) && directCarrier(carrier));
  if (taken) return lead(taken, 0);
  const detected = detectCarrierMatch(number);
  // Detection names a carrier for an unfiled parcel's number that it did not name under the rules that last routed it
  // (a rule the release added): that carrier is asked once more, though recognition asked it before. A check that
  // noted nothing (`detected` unset) asks it as before.
  const taughtDetection = unfiled && routing.detected !== undefined && routing.detected !== detected.carrier;
  // A carrier only universal providers track, which detection named under those rules too: that check asked the
  // providers about it, which no failure records, and the parcel's own schedule asks them again. Counted as asked, it
  // queues no check at every release.
  const askedProviders = (carrier: string) => unfiled && !directCarrier(carrier) && routing.detected === carrier;
  if (detected.confidence === 'high' && leads(detected.carrier)) {
    return lead(detected.carrier, taughtDetection ? 1 : askedProviders(detected.carrier) ? 2 : undefined);
  }
  if (leads(named) && (named !== routing.discovered_carrier || refusedBefore(named))) return lead(named);
  if (unfiled) {
    // A carrier that recognizes the number under this release and did not under the one
    // that last routed it: the release taught it the number's shape. One that only a lookup from the parcel's
    // country asks counts only while the parcel never asked it: older checks noted their carriers without the country.
    const country = normalizedLookupCountry(data.lookup_country_hint);
    const anywhere = recognizers(number);
    const taught = recognizers(number, country).find((carrier) => routing.recognizers?.includes(carrier) === false && !refused.has(carrier)
      && (anywhere.includes(carrier) || !asked(carrier)));
    if (taught) return lead(taught, 1);
    const [first] = recognitionCandidates(number, { hint: routing.discovered_carrier, countryHint: country,
      skip: (carrier) => waiting(carrier) || refused.has(carrier) });
    if (first) return lead(first.carrier, 2);
  }
  // The filed carrier's own adapter, new since the provider took over, or one only
  // recognition asked before the parcel was filed under it: such a probe drops an
  // answer on local clocks, which the filed carrier's own lookup keeps. Or the filed
  // carrier answered on local clocks, which the provider dated, and now dates its scans.
  if (!provider || unfiled || !directCarrier(filed) || refused.has(filed)) return null;
  const localHistory = isRecord(data.direct_local_history) && data.direct_local_history.carrier === filed;
  if (localHistory && !localClockCarrier(filed)) return lead(filed, 0);
  // A release can also date such an answer with the catalog's flag unchanged (Mayi Yinfu's
  // came to date the scans whose place settles their zone): asked again once the parcel
  // has gone RELEASE_REASK_MS without a check.
  if (localHistory && !checkedRecently && !waiting(filed)) return lead(filed, 2);
  return filed !== routing.confirmed_carrier && !answeredWithout(filed) && !failureWaits(filed) ? lead(filed, 1) : null;
}

/**
 * The carrier rerouteCarrier points the parcel to, with its rank, passing over those
 * whose adapter refuses the number by its own check, which sends nothing: the queued
 * check could not ask them. A later release, whose adapters may take the number, looks again.
 * It passes over the forwarders asked at the parcel's own checks too (letterAsks.ts).
 */
export async function rerouteAskable(parcel: JsonObject, rules = catalogRules(), now = Date.now(),
  refuses: (carrier: string, number: string) => Promise<boolean> = refusesNumber): Promise<RerouteLead | null> {
  const number = String(parcel.tracking_number ?? '');
  const refused = new Set(letterGuesses(number).filter((carrier) => carrier !== parcel.carrier));
  // Each refusal leaves that carrier out of the next pick, so the catalog bounds the loop.
  for (let lead = rerouteLead(parcel, rules, now, refused); lead; lead = rerouteLead(parcel, rules, now, refused)) {
    if (!await refuses(lead.carrier, number)) return lead;
    refused.add(lead.carrier);
  }
  return null;
}

/** Whether the parcel is an open one filed under no carrier, past the month recognition asks in. */
export function lateUnfiled(parcel: JsonObject, now = Date.now()): boolean {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  return ['unknown', 'intl-post'].includes(String(parcel.carrier)) && !data.original_carrier && !parcel.archived_at
    && !['delivered', 'returned'].includes(String(parcel.current_stage)) && pastRecognition(parcel, now);
}

/**
 * The carriers a release's check asks about the number of a parcel filed under no carrier for more than a month
 * (`lateUnfiled`), once each: those that can answer for it since the parcel stopped asking. That is the carrier
 * detection names with high confidence, or a provider named, once it has an adapter of its own, and each carrier whose
 * recognition takes the number and did not at the last check that could ask one (`routing.recognizers`), or, when no
 * check noted that, that the parcel never asked. Not one recognition asks only after every other (`lastResort`), whose
 * country the parcel's is not: its answer would be another parcel's. Nor one that refuses the number by its own check,
 * one that wants an input the parcel does not hold, one asked at the parcel's own checks (letterAsks.ts), or one of
 * `TRACKING_METERED_CARRIERS`. Nothing is sent. The check
 * asks these alone, with no provider, and notes them in `routing.late_asks`.
 */
export async function lateCarriers(parcel: JsonObject, now = Date.now(),
  refuses: (carrier: string, number: string) => Promise<boolean> = refusesNumber): Promise<string[]> {
  if (!lateUnfiled(parcel, now)) return [];
  const routing = storedRouting(parcel);
  const number = String(parcel.tracking_number ?? '');
  const metered = new Set((process.env.TRACKING_METERED_CARRIERS ?? '').split(',').map((carrier) => carrier.trim()));
  // A carrier that refused the number under an older release counts as not asked.
  const asked = (carrier: string) => Boolean(routing.late_asks?.includes(carrier) || routing.set_aside?.[carrier]
    || routing.candidate_probes?.[carrier] || carrier === routing.confirmed_carrier
    || (routing.failures[carrier] && !refusedNumberCode(routing.failures[carrier].user_error)));
  const detected = detectCarrierMatch(number);
  const countryHint = normalizedLookupCountry(isRecord(parcel.carrier_data) ? parcel.carrier_data.lookup_country_hint : undefined);
  const taught = [...recognitionCandidates(number, { countryHint }), ...recognitionCandidates(number, { countryHint, phase: 'browser' })]
    .filter((candidate) => !lastResort(candidate) && !routing.recognizers?.includes(candidate.carrier)).map(({ carrier }) => carrier);
  const able = [detected.confidence === 'high' ? detected.carrier : undefined, routing.discovered_carrier, ...taught];
  const guesses = letterGuesses(number);
  const late: string[] = [];
  for (const carrier of new Set(able)) {
    if (carrier && AUTOMATIC_CARRIER_IDS.has(carrier) && directCarrier(carrier) && !asked(carrier) && !metered.has(carrier) && !guesses.includes(carrier)
      && !requiredRequirements(carrier, number).length && !await refuses(carrier, number)) late.push(carrier);
  }
  return late;
}

/**
 * The carrier a release files a parcel of no carrier under, once it leaves no carrier to ask about the number: the one
 * detection now names with high confidence, as Add files such a number before any answer. The rule came after the parcel
 * was added. Only an open parcel nobody has said anything about: no scan or status, no answer set aside or waiting for
 * its reader, no other carrier named. Nor one added within the hour, whose first check may still run, one imported from a
 * shop, which says who carries it, one its reader marked as delivered, or an Amazon number: Add asks Amazon about it
 * first, and refuses it when only the buyer's account shows the parcel, which no check would then ask about again.
 * And only under a carrier the parcel's checks then send nothing (sendsNothing): one without an adapter of its own, or
 * one whose adapter refuses the number or wants an input the parcel does not hold. A tracker behind a picture code, a
 * slider or a robot check so gets no number because of a release.
 */
export async function carrierOfNumber(parcel: JsonObject, now = Date.now(),
  silent: (carrier: string, number: string) => Promise<boolean> = sendsNothing): Promise<string | null> {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  const routing = storedRouting(parcel);
  if (parcel.carrier !== 'unknown' || parcel.archived_at || parcel.current_stage !== 'pending'
    || !(now - Date.parse(String(parcel.created_at ?? '')) >= 60 * 60_000)
    || parcel.shop_site || parcel.marked_delivered_at || data.original_carrier || data.tracking_provider
    || routing.last_event_at || routing.confirmed_carrier || Object.keys(routing.set_aside ?? {}).length
    || Object.keys(routing.awaits_reader ?? {}).length) return null;
  const number = String(parcel.tracking_number ?? '');
  const { carrier, confidence } = detectCarrierMatch(number);
  if (confidence !== 'high' || ['unknown', 'intl-post'].includes(carrier) || isAmazonTrackingNumber(number)
    || (routing.discovered_carrier && routing.discovered_carrier !== carrier)
    || Object.entries(routing.candidate_probes ?? {}).some(([other, probe]) => probe.known && other !== carrier)) return null;
  return !directCarrier(carrier) || await silent(carrier, number) ? carrier : null;
}

/**
 * The carriers a lookup's reader is owed an answer of: each told a release's check, while nobody was reading, a delivery
 * the lookup would have been forgotten for (`routing.awaits_reader`). A visit asks them alone, once their turn has come. So
 * does any check once an account has claimed the lookup: the account keeps the parcel.
 */
export function carriersForReader(parcel: JsonObject, now = Date.now()): string[] {
  const awaits = storedRouting(parcel).awaits_reader;
  if (!awaits || !lateUnfiled(parcel, now)) return [];
  return Object.entries(awaits).filter(([carrier, from]) => directCarrier(carrier) && Date.parse(from) <= now).map(([carrier]) => carrier);
}

/** The parcel's data once a visit asks those carriers: a carrier that gives no answer now is asked again at a visit a day on. */
export function askedForReader(parcel: JsonObject, carriers: readonly string[], now = Date.now()): JsonObject {
  const routing = routingState(parcel);
  const next = new Date(now + 86_400_000).toISOString();
  return { ...(isRecord(parcel.carrier_data) ? parcel.carrier_data : {}),
    routing: { ...routing, awaits_reader: { ...routing.awaits_reader, ...Object.fromEntries(carriers.map((carrier) => [carrier, next])) } } };
}

/** Whether the parcel is a lookup without an account, which Peek forgets 30 days after its delivery. */
export function unownedLookup(parcel: JsonObject): boolean {
  return parcel.one_off === true && parcel.user_id == null;
}

/**
 * The delivery partner the scraper's rules now hand an open parcel over to, read from its last answer, when the parcel
 * never asked it: a release that brings a handoff (Algérie Poste for the parcels other posts send to Algeria) reaches the
 * parcels nobody checks any more, whose own check would ask it. Null for a delivered or returned parcel, one handed over
 * already, or one whose last delivery probe asked that partner. queueRedetections checks such a parcel once per partner.
 */
export function newDeliveryPartner(parcel: JsonObject): string | null {
  const data = isRecord(parcel.carrier_data) ? parcel.carrier_data : {};
  if (['delivered', 'returned'].includes(String(parcel.current_stage)) || data.original_carrier) return null;
  const partner = deliveryHandoff(String(parcel.carrier), String(parcel.tracking_number ?? ''), data as CarrierResult,
    normalizedLookupCountry(data.lookup_country_hint))?.carrier;
  const probed = isRecord(data.delivery_probe) ? data.delivery_probe.carrier : undefined;
  return partner && AUTOMATIC_CARRIER_IDS.has(partner) && partner !== probed && partner !== data.active_tracking_carrier
    ? partner : null;
}
