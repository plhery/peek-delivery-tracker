import 'server-only';

import { carrierBrand } from 'universal-parcel-scraper/app';
import type { CarrierId } from '../../types';
import { normalizeTrackingNumber } from '../../lib/carriers';
import { tagLocale } from '../../lib/locale';
import { SHOPS, shopId } from '../../lib/shops';
import { HttpError } from '../api';
import { wakeEmailAddedWorker, wakeSyncWorker } from '../background';
import { ownSenderAddress } from '../email/config';
import {
  recordInboundEmail, recordInboundEmailAirmeeShortLink, recordInboundEmailDeletedNumbers, recordInboundEmailNextLink,
  recordInboundEmailParcelDelivery, recordInboundEmailRedirectLinks, recordInboundEmailShortCode, type InboundEmailParcelDeliveryUse,
} from '../metrics';
import { captureOperationalError, errorType, logOperationalEvent } from '../observability';
import { addNumbersToAccount, addParcelsFromText, trackingNumbersInText, type ParcelAddition } from '../parcelsFromText';
import { nextLinkOutcome } from '../shopLinks';
import type { IgnoredMailReason, InboundMailResult, SupabaseServiceClient } from '../supabase';
import { isTrackingSyncDue } from '../trackingSync';
import { carrierNames, carriersOfAddress, carriersOfDomainName, carriersSigning, helpDeskAddress, helpDeskShop, namesCarrier, site } from './carrierSender';
import { deliveredSubject } from './delivered';
import { deliveryPostcode, type DeliveryPostcode } from './deliveryPostcode';
import { emailNoteOf, mergeEmailNotes, storedEmailNote } from './emailNote';
import { headerFromAddress, readInboundMail, type InboundMail } from './mail';
import { fromNoParcelSender } from './senders';
import { orderConfirmationSubject } from './orderConfirmation';
import { parcelDeliveryCarriers, parcelDeliveryShop } from './parcelDelivery';
import { sentByReader, sentName } from './sentByReader';
import { domainOnly, fromMemberRelay, isRoleName, relayedShopName, shopNameOf, shopNamedIn, shopSentFrom } from './shopName';
import { shortCodeNumber, shortCodeVerdict, type ShortCodeVerdict } from './shortCodes';
import { shippingSubject } from './shippingSubject';
import { tokenFromRecipient, type InboundEmailSettings } from './settings';

/** What an email did; `dropped` when its address names nobody who takes email. */
export type InboundOutcome = InboundMailResult | 'dropped';

/**
 * What an email did, said once for the whole email, its most telling outcome first: a parcel it added; then one it
 * could not add for the parcel limit or an allowance, which the owner can act on; then a followed parcel it gave a
 * name, a change the owner sees in the list; then parcels already followed, left as they were; then parcels their owner
 * had deleted for good, not added again (`deleted`); then a delivery it told of, whose parcel nobody follows and it
 * does not add; then nothing.
 */
export function mailResult(additions: readonly ParcelAddition[], { named = 0, delivered = false, waiting = false } = {}): InboundMailResult | 'unavailable' {
  const outcomes = new Set(additions.map(({ outcome }) => outcome));
  if (!delivered && outcomes.has('unavailable')) return 'unavailable';
  if (outcomes.has('added')) return 'added';
  if (outcomes.has('full')) return 'full';
  if (outcomes.has('limited')) return 'limited';
  if (named > 0) return 'named';
  if (outcomes.has('known')) return 'known';
  if (outcomes.has('deleted')) return 'deleted';
  // Its shop link named no parcel yet: the account waits for the shop.
  if (waiting) return 'waiting';
  if (delivered) return 'delivered';
  return 'none';
}

/**
 * Gives the email's name for its parcels to those the account follows without a name, such as one a carrier's email
 * added before the shop's came: a name the owner or an earlier email gave is never changed. Returns how many it
 * named. A failure leaves the parcel unnamed and is reported.
 */
async function nameFollowedParcels(
  service: SupabaseServiceClient,
  userId: string,
  additions: readonly ParcelAddition[],
  label: string,
): Promise<number> {
  // A parcel's name holds 80 characters at most, as when it is added.
  const name = [...label.trim()].slice(0, 80).join('').trim();
  if (!name) return 0;
  const parcels = new Set(additions.flatMap((addition) => (addition.outcome === 'known' && addition.packageId ? [addition.packageId] : [])));
  let named = 0;
  for (const packageId of parcels) {
    try {
      if (await service.nameUnnamedPackage(userId, packageId, name)) named += 1;
    } catch (error) {
      logOperationalEvent('inbound_email_name_failed', { error_type: errorType(error) }, 'error');
      captureOperationalError(error, { component: 'inbound-email', operation: 'name_parcel' });
    }
  }
  return named;
}

/**
 * The name of a parcel the reader sent, as a seller's notice tells of: the usual name after a few words that say so,
 * in the language the account last used, English when that can't be read (`sentName`).
 */
async function nameSentParcel(service: SupabaseServiceClient, userId: string, name: string): Promise<string> {
  const stored = await service.getAuthAccount(userId).then((account) => account?.locale ?? null, () => null);
  return sentName((stored && tagLocale(stored)) || 'en', name);
}

/**
 * The parcels the email added start unseen, and are notified to the account's browsers and phones unless it switched
 * that off. A failure leaves them added, seen and unannounced, and is reported.
 */
async function announce(service: SupabaseServiceClient, userId: string, additions: readonly ParcelAddition[]): Promise<void> {
  const added = additions.flatMap((addition) => (addition.outcome === 'added' ? [addition.packageId] : []));
  if (!added.length) return;
  try {
    if (await service.parcelsAddedByEmail(userId, added) > 0) wakeEmailAddedWorker();
  } catch (error) {
    logOperationalEvent('inbound_email_announce_failed', { error_type: errorType(error) }, 'error');
    captureOperationalError(error, { component: 'inbound-email', operation: 'announce' });
  }
}

/**
 * An email about parcels the account follows tells of news before the schedule may: each it names is checked at once,
 * as a refresh is. A carrier's word that they were delivered (`carrierSaysDelivered`) always checks them; any other
 * email only one on its way whose carrier's interval between checks has passed (isTrackingSyncDue). Returns how many it
 * queued. A failure leaves the parcels to the schedule, and is reported.
 */
async function checkFollowed(
  service: SupabaseServiceClient, userId: string, additions: readonly ParcelAddition[], carrierSaysDelivered: boolean,
): Promise<number> {
  const parcels = new Set(additions.flatMap((addition) => (addition.outcome === 'known' && addition.packageId ? [addition.packageId] : [])));
  let queued = 0;
  try {
    for (const packageId of parcels) {
      if (!carrierSaysDelivered) {
        const parcel = await service.getPackage(packageId);
        if (!parcel || parcel.current_stage === 'delivered' || parcel.current_stage === 'returned' || !isTrackingSyncDue(parcel, new Date())) continue;
      }
      await service.enqueueSyncJob({ userId, packageId, reason: 'refresh' });
      queued += 1;
    }
  } catch (error) {
    logOperationalEvent('inbound_email_check_failed', { error_type: errorType(error) }, 'error');
    captureOperationalError(error, { component: 'inbound-email', operation: 'check_followed' });
  }
  if (queued) wakeSyncWorker();
  return queued;
}

/**
 * Whether a marketplace's relay passes on a carrier's notice (`fromMemberRelay`): every number the email gives is surely
 * one carrier's. Its parcels keep the seller's name and the email reads as the shop's, but its word of a delivery is the
 * carrier's, and always checks them (`checkFollowed`).
 */
function relaysCarrier(mail: InboundMail, reading: MailReading): boolean {
  if (!fromMemberRelay(mail.origin)) return false;
  const numbers = trackingNumbersInText(readText(mail, reading));
  const carrier = numbers[0]?.match.carrier;
  return Boolean(carrier) && numbers.every(({ match }) => match.confidence === 'high' && match.carrier === carrier);
}

/** The one parcel the email names, or null: each number it read is that parcel, which the account follows. */
export function onlyParcel(additions: readonly ParcelAddition[]): string | null {
  const parcels = new Set<string>();
  for (const addition of additions) {
    if ((addition.outcome !== 'added' && addition.outcome !== 'known') || !addition.packageId) return null;
    parcels.add(addition.packageId);
  }
  return parcels.size === 1 ? [...parcels][0]! : null;
}

/** What an email's hidden data (parcelDelivery.ts) gives the one parcel it names, under any of its numbers, when its numbers agree. */
function saidOf(mail: InboundMail, additions: readonly ParcelAddition[], field: 'order' | 'expectedDay'): string | undefined {
  const said = new Set(additions.flatMap(({ trackingNumber }) => mail.parcelDelivery.parcels.get(normalizeTrackingNumber(trackingNumber))?.[field] ?? []));
  return said.size === 1 ? [...said][0] : undefined;
}

/** The email note being written to each parcel: a second email about it waits, to add to that note. */
const writingNotes = new Map<string, Promise<unknown>>();

async function afterEarlierNote<T>(packageId: string, write: () => Promise<T>): Promise<T> {
  const written = (writingNotes.get(packageId) ?? Promise.resolve()).then(write, write);
  writingNotes.set(packageId, written);
  try {
    return await written;
  } finally {
    if (writingNotes.get(packageId) === written) writingNotes.delete(packageId);
  }
}

/**
 * Puts what a shop's email says about the one parcel it names (emailNoteOf) on that parcel's page, beside what earlier
 * emails said, unless the owner removed it or turned notes from emails off. Its hidden data gives the order number
 * when neither its words nor an earlier email's note give one, and the day it is expected; `onSaid` is told of each
 * written. Returns whether it wrote one. A failure leaves the parcel as it was, and is reported.
 */
async function noteFromEmail(
  service: SupabaseServiceClient,
  userId: string,
  mail: InboundMail,
  additions: readonly ParcelAddition[],
  onSaid: (field: 'order' | 'expectedDay') => void,
): Promise<boolean> {
  const packageId = onlyParcel(additions);
  if (!packageId) return false;
  const said = new Set<'order' | 'expectedDay'>();
  const read = emailNoteOf(mail.subject, mail.text, additions.map(({ trackingNumber }) => trackingNumber.toUpperCase().replace(/[\s.\-/]/g, '')), {
    order: saidOf(mail, additions, 'order'), expectedDay: saidOf(mail, additions, 'expectedDay'), onSaid: (field) => said.add(field),
  });
  if (!read) return false;
  try {
    return await afterEarlierNote(packageId, async () => {
      const stored = await service.packageEmailNote(userId, packageId);
      if (stored?.removed) return false;
      const earlier = stored ? storedEmailNote(stored.note) : null;
      const note = mergeEmailNotes(earlier, read);
      const written = await service.setPackageEmailNote(userId, packageId, { ...note });
      if (written && said.has('order') && !earlier?.order) onSaid('order');
      if (written && said.has('expectedDay')) onSaid('expectedDay');
      return written;
    });
  } catch (error) {
    logOperationalEvent('inbound_email_note_failed', { error_type: errorType(error) }, 'error');
    captureOperationalError(error, { component: 'inbound-email', operation: 'email_note' });
    return false;
  }
}

/**
 * Keeps the email 30 days, to learn to read emails better: apart from the others when it was ignored, or read for its
 * links alone. A failure is reported, and the email's parcels stay.
 */
async function keep(service: SupabaseServiceClient, userId: string, raw: Uint8Array, ignored?: IgnoredMailReason): Promise<void> {
  try {
    if (ignored) await service.keepIgnoredInboundMail(userId, raw, ignored);
    else await service.keepInboundMail(userId, raw);
  } catch (error) {
    logOperationalEvent('inbound_email_keep_failed', { error_type: errorType(error) }, 'error');
    captureOperationalError(error, { component: 'inbound-email', operation: 'keep' });
  }
}

/** How an email is read, by its subject and sender. */
export interface MailReading {
  /**
   * The carriers whose own email it is: its numbers are theirs, and its parcels take the name of the shop it says it
   * carries for, or none. The carrier's mailbox name ("Info", "noreply") says nothing of the parcel. An email from
   * another domain is theirs when it goes by their name and every number it holds is or may be theirs, as a carrier's
   * mailing tool sends it.
   */
  carriers: readonly CarrierId[];
  /** It says its parcel was delivered: too late for following it to help, it names one already followed, if any. */
  delivered: boolean;
  /**
   * It is about no parcel, by its subject and sender: a reader may forward all their mail, and a newsletter's links and
   * codes look like tracking numbers. Its links to a carrier's site or a shop's tracking platform are read, and nothing
   * else (H&M's notice that a parcel is on its way may name only the order and its "Follow package" link). One written
   * to hand Peek numbers (`numbersHanded`) is read whole: its subject was left empty, or says nothing of them.
   */
  linksOnly: boolean;
  /**
   * It confirms an order, by its subject ("Order #1001 confirmed"): it comes before the parcel ships, so its mailing
   * tool's redirects lead to the order's page, which names the parcel once the shop ships, as a Shopify shop's does.
   */
  orderConfirmation: boolean;
  /**
   * The name its parcels take: the shop's, tidied, or the one a carrier's email names; none for the reader's own
   * (`byReader`). The shop its hidden data names (parcelDelivery.ts) when its words give none (`labelSaid`).
   */
  label: string;
  /** Its label is the shop its hidden data names. */
  labelSaid?: true;
  /**
   * The shop Peek knows (lib/shops.ts) it comes from, which its parcels are marked with: the site of who wrote it, as
   * Temu's emails come from temu.com, else the shop its name is, as a carrier's email names it ("Paket von Temu").
   */
  shop?: string;
}

export function mailReading(mail: InboundMail): MailReading {
  const own = carriersOfAddress(mail.origin);
  const delivered = deliveredSubject(mail.subject);
  const linksOnly = !own.length && !delivered && !mail.numbersHanded && !shippingSubject(mail.subject);
  const carriers = own.length ? own : carriersByTheirName(mail, linksOnly);
  const written = carriers.length ? shopNamedIn(mail.subject, mail.text, carrierNames(carriers))
    : mail.byReader || helpDeskAddress(mail.origin) ? '' : senderShop(mail);
  const said = written ? undefined : parcelDeliveryShop(mail.parcelDelivery);
  const label = written || said || '';
  const shop = mail.byReader ? null : shopId(site(mail.origin.split('@')[1] ?? '')?.name) ?? shopId(label);
  return {
    carriers, delivered, linksOnly, orderConfirmation: orderConfirmationSubject(mail.subject), label,
    ...said ? { labelSaid: true as const } : {}, ...shop ? { shop: SHOPS[shop] } : {},
  };
}

/**
 * The shop an email's sender stands for: the seller a marketplace's relay passes on for (`relayedShopName`), the shop a
 * shipping tool says it sends for (`shopSentFrom`), else its own name. A shop Peek knows goes by its own name whoever
 * its seller is, and a carrier is no shop.
 */
function senderShop(mail: InboundMail): string {
  const relayed = relayedShopName(mail.origin, mail.subject, mail.text);
  if (relayed !== null) return relayed;
  const own = shopNameOf(mail.sender, mail.origin, mail.text);
  if (shopId(own) || shopId(site(mail.origin.split('@')[1] ?? '')?.name)) return own;
  const told = shopSentFrom(mail.text);
  return told && !namesCarrier(told) ? told : own;
}

/**
 * Who the account's list of emails says wrote one: the shop its parcels are named after, else the sender. A help desk's
 * email goes by the desk's name, never by the name of whoever answered.
 */
export function loggedSender(mail: InboundMail, label: string): string {
  return helpDeskShop(mail.origin) ?? (label || mail.sender);
}

/**
 * The carriers an email from none of their sites writes for: those its sender or its domain goes by the name of, once
 * its numbers are all theirs. A group's name ("DPD", as a marketplace relays the carrier's email) stands for its units
 * whose numbers the email gives (DPD Germany's). A shop that shares a carrier's name keeps it for the parcels other
 * carriers bring.
 */
function carriersByTheirName(mail: InboundMail, linksOnly: boolean): readonly CarrierId[] {
  const signing = carriersSigning(mail.sender);
  // A shop that signs with its own name is that shop, whatever carrier its domain sounds like.
  const unnamed = domainOnly(mail.sender, mail.origin) || isRoleName(mail.sender);
  const named = signing.length || !unnamed ? signing : carriersOfDomainName(mail.origin);
  if (!named.length) return [];
  const numbers = trackingNumbersInText(readText(mail, { linksOnly }));
  if (!numbers.length) return [];
  // A number that proves no carrier is theirs too when it has the shape of one of theirs.
  const theirs = ({ match }: (typeof numbers)[number]) => named.includes(match.carrier as CarrierId)
    || (match.confidence !== 'high' && match.candidates.some((candidate) => named.includes(candidate)));
  if (numbers.every(theirs)) return named;
  const brands = new Set(named.map((carrier) => carrierBrand(carrier)).filter(Boolean));
  const units = [...new Set(numbers.map(({ match }) => match.carrier as CarrierId))];
  return brands.size && units.every((unit) => brands.has(carrierBrand(unit))) ? units : [];
}

/** The text of an email that is read for its numbers: an email about no parcel gives its tracking links alone. */
export function readText(mail: InboundMail, { linksOnly }: Pick<MailReading, 'linksOnly'>): string {
  return linksOnly ? mail.trackingLinks.join('\n') : mail.text;
}

/**
 * The delivery postcode an email gives, for a carrier that finds a parcel only with it (deliveryPostcode.ts). An email
 * read for its links alone gives none, and its owner is asked.
 */
export function emailPostcode(mail: InboundMail, { linksOnly }: MailReading): DeliveryPostcode | null {
  return linksOnly ? null : deliveryPostcode(mail.text);
}

/**
 * The doubt ladder's verdict on an email's doubtful code (shortCodes.ts), once its numbers are read; null when it holds
 * none. A failure of the ladder never stops the email.
 */
function shortCodeOf(mail: InboundMail, reading: MailReading, additions: readonly ParcelAddition[], waiting: boolean): ShortCodeVerdict | null {
  try {
    return shortCodeVerdict(mail, reading, additions.map(({ trackingNumber }) => trackingNumber), waiting);
  } catch (error) {
    captureOperationalError(error, { component: 'inbound-email', operation: 'short_code' });
    return null;
  }
}

/**
 * When the email was written, as a parcel's scans are checked against it: its own date, or when it came if that is
 * earlier or it has none. Null for one forwarded by hand, days or weeks after its parcel may have been delivered.
 */
function emailTime(mail: InboundMail, receivedAt: string): string | null {
  if (mail.forwardedByHand) return null;
  return mail.sentAt && Date.parse(mail.sentAt) < Date.parse(receivedAt) ? mail.sentAt : receivedAt;
}

/**
 * Adds the code the doubt ladder takes (`ShortCodeVerdict.add`) as any of the email's numbers, under the carrier that
 * anchors it, if one does. One in doubt (`verify`) is marked to verify against what the email says (toVerify.ts): when
 * it was written (`emailAt`), its delivery postcode and its shop.
 */
function addShortCode(
  service: SupabaseServiceClient,
  userId: string,
  mail: InboundMail,
  reading: MailReading,
  name: string,
  verdict: ShortCodeVerdict & { add: NonNullable<ShortCodeVerdict['add']> },
  emailAt: string | null,
): Promise<ParcelAddition[]> {
  const postcode = emailPostcode(mail, reading);
  return addNumbersToAccount(service, userId, [shortCodeNumber(verdict.add)], name, {
    retryEligibility: true, addedBy: { by: 'email' }, emailPostcode: postcode, skipDeleted: !mail.sentByHand, shop: reading.shop ?? null,
    ...verdict.add.verify ? { verify: { emailAt, postcode, shop: reading.label || null } } : {},
  });
}

/**
 * Adds an email's parcels once it is counted, with the code its doubt ladder takes, names those followed without a
 * name, puts what it says on its one parcel's page and announces those it added: what an email that comes does, and
 * one the maintainer reads again (reread.ts), which says when it came (`receivedAt`). `result` is the email's outcome
 * (mailResult); `shortCode` what the doubt ladder says of its doubtful code.
 */
export async function addFromMail(
  service: SupabaseServiceClient,
  userId: string,
  mail: InboundMail,
  reading: MailReading,
  receivedAt = new Date().toISOString(),
): Promise<{
  additions: ParcelAddition[];
  named: number;
  noted: boolean;
  /** The followed parcels it queued a check of (`checkFollowed`). */
  checked: number;
  result: InboundMailResult | 'unavailable';
  shortCode: ShortCodeVerdict | null;
  /** What its hidden ParcelDelivery data was used for, `present` when it has some. */
  parcelDelivery: InboundEmailParcelDeliveryUse[];
}> {
  const used = new Set<InboundEmailParcelDeliveryUse>(mail.parcelDelivery.found ? ['present'] : []);
  const { carriers, delivered, linksOnly, orderConfirmation, label } = reading;
  // A seller's notice tells of a parcel the reader sent: still followed, its name says so.
  const name = sentByReader(mail.subject, mail.text) ? await nameSentParcel(service, userId, label) : label;
  let waiting = false;
  let nextLinks: readonly string[] | undefined;
  // A mailing tool's redirect is followed for a shipping email alone: a newsletter's "Track order" leads to no parcel.
  // An order confirmation's leads to the order's page, which a wait asks again until the shop ships.
  const additions = await addParcelsFromText(service, userId, readText(mail, reading), name, carriers, {
    addNew: !delivered, retryEligibility: true, twins: true, onWaiting: (waits) => { waiting = waits.length > 0; },
    addedBy: { by: 'email' }, skipDeleted: !mail.sentByHand, shop: reading.shop ?? null,
    emailPostcode: emailPostcode(mail, reading),
    parcelCarriers: parcelDeliveryCarriers(mail.parcelDelivery), onParcelCarrier: () => used.add('carrier'),
    ...(linksOnly ? {} : {
      redirectLinks: mail.redirectLinks,
      ...orderConfirmation ? { orderConfirmation: true } : {},
      onRedirects: recordInboundEmailRedirectLinks,
      onNextLinks: (numbers) => { nextLinks = numbers; },
    }),
  });
  if (nextLinks) recordInboundEmailNextLink(nextLinkOutcome(nextLinks, additions));
  const shortCode = shortCodeOf(mail, reading, additions, waiting);
  if (shortCode?.add) additions.push(...await addShortCode(service, userId, mail, reading, name, { ...shortCode, add: shortCode.add }, emailTime(mail, receivedAt)));
  const named = await nameFollowedParcels(service, userId, additions, name);
  if (reading.labelSaid && name === label && (named || additions.some(({ outcome }) => outcome === 'added'))) used.add('shop');
  // A shop's email, read whole: a carrier's counts parcels, not items.
  const noted = !carriers.length && !linksOnly && await noteFromEmail(service, userId, mail, additions, (field) => used.add(field === 'order' ? 'order' : 'expected_day'));
  await announce(service, userId, additions);
  const checked = linksOnly ? 0 : await checkFollowed(service, userId, additions, delivered && (carriers.length > 0 || relaysCarrier(mail, reading)));
  return {
    additions, named, noted, checked, result: mailResult(additions, { named, delivered, waiting }), shortCode, parcelDelivery: [...used],
  };
}

/**
 * Takes one email the Worker passed on: finds the account its address names and, when that account takes email,
 * counts it against the address's allowance of emails received, then adds the numbers it holds, labelled with its
 * sender, or with the shop a carrier's email names, once it is counted against the allowances of emails read. A
 * followed parcel without a name takes that name. An email that says its parcel was delivered adds none. Gmail's
 * request to confirm forwarding and iCloud's code are kept for the owner instead, and the server's own emails are
 * dropped. An email whose subject and sender are about no parcel is read for its links to a carrier's site or a shop's tracking platform
 * alone, and is ignored, unread, counting only as received, when it has none or they name no parcel; one from a sender
 * whose emails are never about a parcel (senders.ts, Uber's receipts) is ignored unread, as is a reply to one of the
 * server's own delivery emails. A mail service's notice that it now forwards is logged as that. What an email did
 * is noted with its sender's name, and the email itself is kept 30 days, one ignored or read for its links to no new
 * parcel apart from the others, but for one an allowance or the parcel limit stopped, a notice of forwarding, and a
 * request to confirm it, which holds a code.
 */
export async function receiveInboundMail(
  service: SupabaseServiceClient,
  settings: InboundEmailSettings,
  recipient: string,
  raw: Uint8Array,
): Promise<InboundOutcome> {
  const token = tokenFromRecipient(settings, recipient);
  if (!token) return finish('dropped', 'address');
  const userId = await service.inboundMailboxOwner(token);
  if (!userId) return finish('dropped', 'unknown');
  // The server's own email about a parcel names one the account follows already: a filter that sends it back adds
  // nothing, and spends no allowance. Its header is read first; the parsed email is checked again below, before it
  // spends an allowance of emails read.
  const own = ownSenderAddress();
  if (own && headerFromAddress(raw) === own) return finish('dropped', 'own');
  if (!await service.claimReceivedInboundMail(userId, settings.receivedPerAccountPerDay)) {
    await service.recordInboundMail(userId, 'limited', 0);
    return finish('limited', 'received');
  }

  let mail: InboundMail;
  try {
    mail = await readInboundMail(raw, (address) => tokenFromRecipient(settings, address) !== null, recordInboundEmailAirmeeShortLink);
  } catch {
    // An email the parser refuses, such as one of too many parts, names no number: sending it again changes nothing.
    await service.recordInboundMail(userId, 'none', 0);
    return finish('none', 'unreadable');
  }
  if (mail.from && mail.from === own) return finish('dropped', 'own');
  if (mail.confirmation) {
    await service.recordInboundMail(userId, 'confirmation', 0, mail.confirmation, mail.sender);
    return finish('confirmation', mail.confirmation.code || mail.confirmation.link ? mail.confirmation.service : `${mail.confirmation.service}_unread`);
  }
  if (mail.forwarding) {
    await service.recordInboundMail(userId, 'forwarding', 0, null, mail.sender);
    return finish('forwarding');
  }
  const ignored = async (reason: IgnoredMailReason) => {
    await service.recordInboundMail(userId, 'ignored', 0, null, loggedSender(mail, senderShop(mail)));
    await keep(service, userId, raw, reason);
    return finish('ignored', reason);
  };
  // A ride's receipt or a neighbours' digest is about no parcel of the reader's, whatever its subject: nothing in it is read.
  if (fromNoParcelSender(mail)) return ignored('sender');
  // A reader's reply to a delivery email Peek sent, forwarded with the site's mail: a message, not a shop's word that
  // its parcel was delivered.
  if (mail.ownReply) return ignored('reply');
  const reading = mailReading(mail);
  const { carriers, linksOnly, label } = reading;
  if (linksOnly && !mail.trackingLinks.length) return ignored('subject');
  // Only an email read spends the allowances of emails read: a reader who forwards all their mail keeps them for the
  // shipping ones.
  const claim = await service.claimInboundMail(userId, { perAccount: settings.perAccountPerDay, overall: settings.perHour });
  if (!claim.allowed) {
    await service.recordInboundMail(userId, 'limited', 0);
    return finish('limited', claim.scope ?? 'account');
  }
  const { additions, named, noted, checked, result, shortCode, parcelDelivery } = await addFromMail(service, userId, mail, reading);
  if (result === 'unavailable') throw new HttpError(503, 'Parcel eligibility is temporarily unavailable');
  if (shortCode) recordInboundEmailShortCode(shortCode);
  for (const use of parcelDelivery) recordInboundEmailParcelDelivery(use);
  const added = additions.filter(({ outcome }) => outcome === 'added').length;
  const deleted = additions.filter(({ outcome }) => outcome === 'deleted').length;
  recordInboundEmailDeletedNumbers(result, deleted);
  if (linksOnly && result === 'none') return ignored('links');
  await service.recordInboundMail(userId, result, added, null, loggedSender(mail, label));
  if (result !== 'limited' && result !== 'full') await keep(service, userId, raw, linksOnly && !added ? 'links' : undefined);
  return finish(result, carriers.length ? 'carrier' : linksOnly ? 'links' : undefined, additions.length, added, named, noted, checked, deleted);
}

function finish(
  outcome: InboundOutcome, reason?: string, numbers = 0, added = 0, named = 0, noted = false, checked = 0, deleted = 0,
): InboundOutcome {
  recordInboundEmail(outcome, reason);
  logOperationalEvent('inbound_email', {
    outcome, ...(reason ? { reason } : {}), numbers, added, named, ...(noted ? { noted } : {}), ...(checked ? { checked } : {}),
    ...(deleted ? { deleted } : {}),
  });
  return outcome;
}
