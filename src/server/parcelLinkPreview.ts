import 'server-only';
import { DateTime } from 'luxon';
import { placeTimeZone } from 'universal-parcel-scraper/places';
import { carrierInfo, displayedCarrierId, type CarrierInfo } from '../lib/carriers';
import { sentences } from '../lib/format';
import type { Locale } from '../lib/locale';
import { languageTags, translateMessage, type Translate } from '../lib/messages';
import { parcelHasCarrierUpdate } from '../lib/parcelStatus';
import { readerClock } from '../lib/readerClock';
import { drawnEnd } from '../lib/scanPlace';
import { currentEvent, isFinal, stageMeta } from '../lib/stages';
import { parcelLinkView, type ParcelLinkView } from '../peek/linkModel';
import { giftPreviewText, parcelPreviewText, parcelStage, type Wording } from '../peek/parcel/summary';
import { SAMPLE_LINK_ID } from '../peek/sample';
import { sampleParcel } from '../peek/sampleLink';
import type { ParcelWithEvents } from '../types';
import { clientIp, clientNetwork } from './api';
import { captureOperationalError } from './observability';
import { isParcelLinkId, viewerParcel } from './publicParcels';
import { RateLimiter } from './rateLimit';
import { messagesFor } from './requestLocale';
import { serviceClient } from './runtime';

const limiter = new RateLimiter();

/**
 * What a parcel link's preview says: its status, its carrier and when it
 * arrives. Never the tracking number, a name or a place. A gift on its way
 * says less: that something is coming, and when.
 */
export interface ParcelLinkPreview {
  /** "Out for delivery · DHL", or "Something’s on its way to you" for a gift. */
  title: string;
  /** "Today, 13:00–17:00. Follow it on Peek." */
  description: string;
  headline: string;
  detail: string | null;
  /** Null while no carrier is known for the number, and for a gift on its way. */
  carrier: CarrierInfo | null;
  /** How many of the six steps are done, for the image's track. */
  steps: number;
  /** A gift on its way: the picture is wrapped too. */
  gift?: boolean;
  /** What the picture says of a parcel nobody sent: the sample's note. */
  note?: string;
}

/** The words a preview, and the card sent with a parcel's page, are written in. */
export function wordingIn<Language extends Locale>(locale: Language, now: number): Wording & { locale: Language; now: number } {
  const messages = messagesFor(locale);
  const t: Translate = (key, variables) => translateMessage(locale, key, variables, messages);
  return { t, languageTag: languageTags[locale], locale, now };
}

/** The sample parcel's preview: its story's beginning, and the note that it is a sample. */
function samplePreview(locale: Locale, now: number): ParcelLinkPreview {
  const wording = wordingIn(locale, now);
  const { t } = wording;
  const parcel = sampleParcel(now);
  const carrier = carrierInfo(displayedCarrierId(parcel), locale);
  const stage = parcelStage(parcel);
  const note = t('sample.note');
  return {
    ...parcelPreviewText(parcel, carrier.name, wording),
    // The page's title and description say what it is, not what the made-up parcel does.
    title: `${t('app.title')} — ${note}`,
    description: sentences(t('sample.yours.title'), t('sample.yours.body')),
    carrier,
    steps: stage ? stageMeta(stage).progress + 1 : 0,
    note,
  };
}

/** A parcel as someone holding only its link sees it. */
export interface ViewedParcel {
  view: ParcelLinkView;
  wrappedGift: boolean;
  doubted: () => boolean;
}

/** Nothing to preview, and why: a page and a picture go without rather than fail. */
function failed(error: unknown): null {
  captureOperationalError(error, { component: 'parcel-links', operation: 'link-preview' });
  return null;
}

/**
 * Reads a parcel as a viewer would see it, without recording that the link
 * was opened. An unknown, forgotten, stopped or malformed link, a refused
 * client and a failing database all answer null.
 */
export async function viewParcel(linkId: string, headers: Headers): Promise<ViewedParcel | null> {
  if (!isParcelLinkId(linkId)) return null;
  // The page and its image share one allowance per client.
  if (refused(headers)) return null;
  try {
    const client = serviceClient();
    const found = client ? await viewerParcel(client, linkId) : null;
    return found?.status === 'shown' ? { view: parcelLinkView(found.parcel), wrappedGift: found.wrappedGift, doubted: found.doubted } : null;
  } catch (error) { return failed(error); }
}

const refused = (headers: Headers) => !!limiter.retryAfter(`parcel-link-preview:${clientNetwork(clientIp({ headers }))}`, { limit: 60, window: 60 });

/** An hour with its offset, and one on any clock, UTC's included, which says nothing of the clock where the parcel goes. */
const STATED_OFFSET = /T\d{2}:\d{2}.*([+-])(\d{2}):?(\d{2})$/;
const CLOCKED_HOUR = /T\d{2}:\d{2}.*(?:Z|[+-]\d{2}:?\d{2})$/;

/** Whether some place in a country has that offset at that moment. A country unknown, or whose zones are, may well. */
function offsetKept(country: string | null | undefined, moment: string, minutes: number): boolean {
  if (!country || !/^[A-Z]{2}$/.test(country)) return true;
  // The language's own list, which TypeScript's libraries leave out for now.
  const zones = (new Intl.Locale(`und-${country}`) as Intl.Locale & { getTimeZones?: () => string[] | undefined }).getTimeZones?.() ?? [];
  return !zones.length || zones.some((zone) => DateTime.fromISO(moment, { zone }).offset === minutes);
}

/**
 * How many minutes east of UTC the clock where a parcel goes is: the one its carrier wrote the estimate by, or that of
 * the place of its newest scan, once the parcel is there: over, out for delivery or in the country it goes to. Null when
 * neither tells. Some carriers write every hour on their own clock, wherever the parcel goes: SF Express on China's. An
 * offset the country it goes to never has is one of those.
 */
function clockWhereItGoes(parcel: ParcelWithEvents): number | null {
  const scan = currentEvent(parcel.events, parcel.returnHeld);
  const ended = !!scan && isFinal(scan.stage);
  const stated = ended ? null : STATED_OFFSET.exec(parcel.expectedDelivery ?? '');
  const minutes = stated && (stated[1] === '-' ? -1 : 1) * (Number(stated[2]) * 60 + Number(stated[3]));
  if (minutes !== null && offsetKept(parcel.destinationCountry, parcel.expectedDelivery!, minutes)) return minutes;
  if (!scan) return null;
  const place = drawnEnd(scan) ? null : scan.place;
  if (!place || !(ended || scan.stage === 'out_for_delivery' || place.country === parcel.destinationCountry)) return null;
  const zone = placeTimeZone(place);
  return zone ? DateTime.fromISO(scan.occurredAt, { zone }).offset : null;
}

/**
 * A parcel and the moment as the clock where it goes has them, for a preview: nobody knows the clock of whoever reads it,
 * and the server's own is none of theirs. Where that clock is unknown too, an hour goes without, and leaves its day in UTC.
 */
function whereItGoes(parcel: ParcelWithEvents, now: number): { parcel: ParcelWithEvents; now: number } {
  const minutes = clockWhereItGoes(parcel);
  const clock = readerClock(now, minutes ?? 0);
  const hourless = (value: string | undefined) => minutes === null && value && CLOCKED_HOUR.test(value)
    ? DateTime.fromISO(value, { zone: 'utc' }).toISODate() ?? value.slice(0, 10)
    : value;
  return {
    parcel: clock.seen({ ...parcel, expectedDelivery: hourless(parcel.expectedDelivery), expectedDeliveryFrom: hourless(parcel.expectedDeliveryFrom) }),
    now: clock.now,
  };
}

/**
 * What a parcel link's preview says, from the parcel as a viewer sees it. A
 * link that leads nowhere has none, nor has a stored parcel nothing can be
 * read from: the preview is then Peek's own.
 */
export function previewOf({ view, wrappedGift }: ViewedParcel, locale: Locale, at = Date.now()): ParcelLinkPreview | null {
  try {
    const { parcel, now } = whereItGoes(view.parcel, at);
    const wording = wordingIn(locale, now);
    const stage = parcelStage(parcel);
    const steps = stage ? stageMeta(stage).progress + 1 : 0;
    // A gift on its way names no carrier in its preview, which only tells that something is coming, and when.
    if (wrappedGift) return { ...giftPreviewText(parcel, wording), carrier: null, steps, gift: true };
    const known = parcel.carrier !== 'unknown' || parcelHasCarrierUpdate(parcel);
    const carrier = known ? carrierInfo(displayedCarrierId(parcel), locale) : null;
    return { ...parcelPreviewText(parcel, carrier?.name ?? wording.t('app.title'), wording), carrier, steps };
  } catch (error) { return failed(error); }
}

/** A parcel link's preview for its picture, and the sample's, told here with no database. */
export async function parcelLinkPreview(linkId: unknown, headers: Headers, locale: Locale, now = Date.now()): Promise<ParcelLinkPreview | null> {
  if (linkId === SAMPLE_LINK_ID) return refused(headers) ? null : samplePreview(locale, now);
  const viewed = isParcelLinkId(linkId) ? await viewParcel(linkId, headers) : null;
  return viewed && previewOf(viewed, locale, now);
}
