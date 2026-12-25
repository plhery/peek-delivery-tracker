import 'server-only';
import { carrierInfo, displayedCarrierId, type CarrierInfo } from '../lib/carriers';
import { sentences } from '../lib/format';
import type { Locale } from '../lib/locale';
import { languageTags, translateMessage, type Translate } from '../lib/messages';
import { parcelHasCarrierUpdate } from '../lib/parcelStatus';
import { stageMeta } from '../lib/stages';
import { parcelLinkView, type ParcelLinkView } from '../peek/linkModel';
import { giftPreviewText, parcelPreviewText, parcelStage, type Wording } from '../peek/parcel/summary';
import { SAMPLE_LINK_ID } from '../peek/sample';
import { sampleParcel } from '../peek/sampleLink';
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

/**
 * What a parcel link's preview says, from the parcel as a viewer sees it. A
 * link that leads nowhere has none, nor has a stored parcel nothing can be
 * read from: the preview is then Peek's own.
 */
export function previewOf({ view: { parcel }, wrappedGift }: ViewedParcel, locale: Locale, now = Date.now()): ParcelLinkPreview | null {
  const wording = wordingIn(locale, now);
  const { t } = wording;
  try {
    const stage = parcelStage(parcel);
    const steps = stage ? stageMeta(stage).progress + 1 : 0;
    // A gift on its way names no carrier in its preview, which only tells that something is coming, and when.
    if (wrappedGift) return { ...giftPreviewText(parcel, wording), carrier: null, steps, gift: true };
    const known = parcel.carrier !== 'unknown' || parcelHasCarrierUpdate(parcel);
    const carrier = known ? carrierInfo(displayedCarrierId(parcel), locale) : null;
    return { ...parcelPreviewText(parcel, carrier?.name ?? t('app.title'), wording), carrier, steps };
  } catch (error) { return failed(error); }
}

/** A parcel link's preview for its picture, and the sample's, told here with no database. */
export async function parcelLinkPreview(linkId: unknown, headers: Headers, locale: Locale, now = Date.now()): Promise<ParcelLinkPreview | null> {
  if (linkId === SAMPLE_LINK_ID) return refused(headers) ? null : samplePreview(locale, now);
  const viewed = isParcelLinkId(linkId) ? await viewParcel(linkId, headers) : null;
  return viewed && previewOf(viewed, locale, now);
}
