import { Fragment, useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { trackingFailureMessage, useI18n, type MessageKey } from '../../i18n';
import { AMAZON_HISTORY_EXPIRED } from '../../lib/amazonHistory';
import { useGuidePages } from '../../guides/GuidePagesContext';
import { guideHref } from '../../guides/guideLookup';
import type { Locale } from '../../lib/locale';
import { numberToCheck, type Translate } from '../../lib/messages';
import { trackAction, type DeliveryRequestReason } from '../../lib/analytics';
import { useHouseNumberShown } from '../../lib/houseNumberAsk';
import { askingScan, deliveryRequestLine, openDeliveryRequest } from '../../lib/deliveryRequest';
import { deliveryFacts, useDeliveryFactsShown } from '../../lib/deliveryFactsShown';
import { useDeliveryRequestShown, usePaymentPageShown } from '../../lib/deliveryRequestShown';
import { importChargesLine, paymentPage } from '../../lib/importCharges';
import { formatDimensions, formatWeight } from '../../lib/units';
import { activeTrackingCarrierId, carrierInfo, formatTrackingNumber, scanCarrier, tracksAutomatically, type CardCarrier } from '../../lib/carrierAnswers';
import { carrierPages } from '../../lib/carrierPages';
import { carrierHasWebsite } from '../../lib/carrierWebsite';
import { carrierTroubleWords, type CarrierTrouble } from '../../lib/carrierTrouble';
import { catalogReaders } from '../../lib/catalogCode';
import {
  carrierTrackingHintKey, hidesDestinationLeg, localizedCarrierUrl, parcelTrackingLinks, parcelTrackingNumbers, trackingSiteName,
} from '../../lib/parcelAnswers';
import type { ParcelAttention } from '../../lib/parcelPriority';
import { announcedLong, goneQuiet, LONG_QUIET_MS } from '../../lib/notScanned';
import { useNotScannedShown } from '../../lib/notScannedShown';
import { awaitedCarrier } from '../../lib/parcelStatus';
import { returnShop } from '../../lib/shopReturn';
import { currentEvent, heldReturn, isFinal, returnInProgress, returnStart, returnTold } from '../../lib/stages';
import { numberLabel, trackingLinkNote, trackingLinksByNumber, type CarrierPageLink, type TrackingNumberRow } from '../../lib/trackingRows';
import type { ApiDeliveryRequest } from '../../generated/apiContract';
import type { CarrierId, ParcelWithEvents, Stage } from '../../types';
import { maskedNumber, parcelLinkErrorKey, type ParcelLinkError, type ParcelLinkView } from '../links';
import { Glyph } from './glyphs';
import { copyText } from './share';
import type { Freshness } from './summary';

/**
 * Where the carrier shows the parcel. A link that masks the number leads to
 * the carrier's page for typing one in, never to the parcel itself, and
 * nowhere when the carrier has no such page. The parcel's own pages have no
 * address until the carrier catalog is here (`openPage`).
 */
export function carrierLinks(view: ParcelLinkView, locale: string): CarrierPageLink[] {
  const { parcel } = view;
  if (parcel.trackingNumber) return parcelTrackingLinks(parcel, locale);
  const carrier = carrierInfo(activeTrackingCarrierId(parcel), locale);
  const { trackingSearchUrl } = carrierPages(carrier.id);
  if (!trackingSearchUrl) return [];
  const url = localizedCarrierUrl(carrier.id, trackingSearchUrl, locale);
  return [{ carrier, name: trackingSiteName(carrier.id, locale), url, role: 'active' }];
}

/** Opens a carrier's page tapped before its address was here: its tab opens with the tap, as the browser allows none later. */
async function openPage(view: ParcelLinkView, locale: string, { carrier, name, role }: CarrierPageLink): Promise<void> {
  const tab = window.open('', '_blank');
  if (!tab) return;
  tab.opener = null;
  await catalogReaders().catch(() => undefined);
  const url = carrierLinks(view, locale).find((link) => link.role === role && link.carrier.id === carrier.id && link.name === name)?.url;
  if (url) tab.location.replace(url);
  else tab.close();
}

/**
 * The tracking number with a way to copy it, and the carrier's own page under it: each carrier's under its own number
 * when the parcel was handed from one to another. A viewer sees the number's two ends.
 */
export function NumberSection({ view, links, onVisit }: {
  view: ParcelLinkView;
  links: readonly CarrierPageLink[];
  /** The reader leaves for a carrier's own page. */
  onVisit?: (link: CarrierPageLink) => void;
}) {
  const { t, locale } = useI18n();
  const { parcel, numberHint } = view;
  const [copied, setCopied] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const { numbers, loose } = trackingLinksByNumber(parcel.trackingNumber ? parcelTrackingNumbers(parcel) : [], links);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2_000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(number: string, carrier: CarrierId) {
    const done = await copyText(carrier === 'postlogistics' ? formatTrackingNumber(number, carrier) : number);
    setFailed(!done);
    if (!done) return;
    trackAction('parcel-copy-tracking', 'success');
    setCopied(number);
  }

  /** The carriers' own pages, each with what it is to this parcel where that needs saying (`trackingLinkNote`). */
  const pages = (shown: readonly CarrierPageLink[], own: boolean) => shown.map((link, index) => {
    const note = trackingLinkNote(link, parcel, own);
    const role = note && t(note);
    const website = t('detail.carrierWebsite', { carrier: link.name });
    const visit = () => {
      trackAction('parcel-carrier-link');
      onVisit?.(link);
      if (!link.url) void openPage(view, locale, link);
    };
    return <a key={`${link.role}:${index}`} className="peekp-number__link" href={link.url} target="_blank" rel="noopener noreferrer"
      {...link.url ? {} : { role: 'link', tabIndex: 0, onKeyDown: (event: KeyboardEvent) => { if (event.key === 'Enter') visit(); } }}
      aria-label={role ? `${website} — ${role}` : undefined} onClick={visit}>
      <span>{website}</span><Icon name="arrow" />{role && <small>{role}</small>}
    </a>;
  });

  /** Each carrier names its own number once there are several; the one the carrier tracks the parcel by says so. */
  const several = numbers.filter((entry) => !entry.tracksAs && !entry.merged).length > 1;
  const label = (entry: Omit<TrackingNumberRow, 'number'>) => numberLabel(entry, several, t, locale);

  if (!numbers.length && !numberHint && !links.length) return null;
  return <section className="peekp-number">
    {numbers.map((entry) => { const { carrier, number, links: own } = entry; return <Fragment key={number}>
      <div className="peekp-number__row">
        <div><span>{label(entry)}</span><strong>{formatTrackingNumber(number, carrier)}</strong></div>
        <button type="button" onClick={() => void copy(number, carrier)}
          aria-label={numbers.length > 1 ? `${t('detail.copyTracking')} — ${label(entry)}` : t('detail.copyTracking')}>
          <Icon name={copied === number ? 'check' : 'copy'} />
          <span className="sr-only" aria-live="polite">{copied === number ? t('detail.copied') : ''}</span>
        </button>
      </div>
      {pages(own, true)}
    </Fragment>; })}
    {!numbers.length && numberHint && <div className="peekp-number__row">
      <div><span>{label({ carrier: activeTrackingCarrierId(parcel) })}</span><strong>{maskedNumber(numberHint)}</strong></div>
    </div>}
    {pages(loose, false)}
    {failed && <p className="peekp-number__error" role="alert">{t('detail.copyUnavailable')}</p>}
  </section>;
}

export interface Note {
  id: string;
  icon: ReactNode;
  title?: string;
  body: string;
  /** The carrier's own words, set as a quotation. */
  quoted?: boolean;
  /** A card on paper for what the reader should know; a quiet one for what Peek is doing about it. */
  paper?: boolean;
  /** A page of the carrier's to go on to, opened in a new tab, and what a click counts as. */
  link?: { label: string; href: string; action?: string; reason?: 'refusal' | DeliveryRequestReason };
  /** Something the reader can do about it here, under the link. */
  action?: { label: string; run: () => void; busy?: boolean };
}

/**
 * Where to ask the carrier about the parcel: the help page of the carrier that has it, else of the
 * one it is filed under (`carrier`), in the reader's language. No page, nothing.
 */
export function carrierHelp(parcel: ParcelWithEvents, carrier: CardCarrier, locale: Locale): { name: string; href: string } | null {
  const active = carrierInfo(activeTrackingCarrierId(parcel), locale);
  const help = [active, carrier].map((candidate) => ({ candidate, url: carrierPages(candidate.id).helpUrl })).find(({ url }) => url);
  return help?.url ? { name: help.candidate.name, href: localizedCarrierUrl(help.candidate.id, help.url, locale) } : null;
}

/**
 * Why a parcel that stopped moving may still be on its way, unless no flight or customs is ahead (`pastBorders`), or,
 * three weeks on, to ask the seller; that its carrier doesn't show its journey in the destination country when it doesn't;
 * where to ask the carrier (`carrierHelp`); and what the reader can do here (`action`). A parcel out for delivery on a
 * round that has ended is told only where to ask, and nothing without a page to ask on; one only announced for three
 * weeks (`announcedLong`) only to ask the seller, as the carrier never had it. None with nothing to say.
 */
export function quietNote(parcel: ParcelWithEvents, carrier: CardCarrier, t: Translate, locale: Locale, action?: Note['action'], now = Date.now()): Note | null {
  const active = carrierInfo(activeTrackingCarrierId(parcel), locale);
  const help = carrierHelp(parcel, carrier, locale);
  const scan = currentEvent(parcel.events, parcel.returnHeld);
  if (scan?.stage === 'out_for_delivery') {
    return help && { id: 'quiet', icon: <Glyph name="info" />, body: '',
      link: { label: t('link.quietRound', { carrier: help.name }), href: help.href }, action };
  }
  if (announcedLong(parcel, now)) return { id: 'quiet', icon: <Icon name="hourglass" />, body: t('link.quietLong'), action };
  const number = parcel.activeTrackingNumber ?? parcel.trackingNumber;
  const long = now - Date.parse(scan?.occurredAt ?? '') >= LONG_QUIET_MS;
  const body = [
    long ? t('link.quietLong') : parcel.pastBorders ? '' : t('link.quiet'),
    number && hidesDestinationLeg(active.id, number) ? t('link.quietAbroad', { carrier: active.name }) : '',
  ].filter(Boolean).join(' ');
  if (!body && !help && !action) return null;
  return {
    id: 'quiet', icon: body ? <Icon name="hourglass" /> : <Glyph name="info" />, body, action,
    link: help ? { label: t('link.help', { carrier: help.name }), href: help.href } : undefined,
  };
}

/**
 * How the reader gets the carrier the right address (`openDeliveryRequest`): the card's flag says that it has a wrong one.
 * Only the parcel's owner (`owner`) gets a page to go on to: the carrier's own about it, else its help page for an
 * address nobody is known to correct.
 */
export function requestNote(request: ApiDeliveryRequest, owner: boolean, t: Translate, locale: Locale): Note {
  const asked = owner ? request.carrier : undefined;
  const help = asked && request.who === 'contact' ? carrierPages(asked).helpUrl : undefined;
  const href = asked && (request.url ?? (help && localizedCarrierUrl(asked, help, locale)));
  return { id: 'request', icon: <Glyph name="warning" />, body: deliveryRequestLine(request, t, locale), paper: true,
    ...asked && href ? { link: { label: t('link.help', { carrier: carrierInfo(asked, locale).name }), href, action: 'parcel-delivery-request-open', reason: request.who } } : {} };
}

export function NoteCard({ note }: { note: Note }) {
  const linkOnly = !note.title && !note.body;
  return <div className={`peekp-note${note.paper ? ' peekp-note--paper' : ''}${linkOnly ? ' peekp-note--link' : ''}`} role="note">
    <span className="peekp-note__icon" aria-hidden="true">{note.icon}</span>
    <div>
      {note.title && <strong>{note.title}</strong>}
      {note.body && (note.quoted ? <blockquote>{note.body}</blockquote> : <p>{note.body}</p>)}
      {note.link && <a className="peekp-note__link" href={note.link.href} target="_blank" rel="noopener noreferrer"
        onClick={() => trackAction(note.link?.action ?? 'parcel-carrier-help', undefined, undefined, note.link?.reason)}><span>{note.link.label}</span><Icon name="arrow" /></a>}
      {note.action && <button type="button" className="peekp-note__link peekp-note__action" disabled={note.action.busy}
        onClick={note.action.run}><span>{note.action.label}</span><Icon name="check" /></button>}
    </div>
  </div>;
}

/**
 * What needs saying beside the card: why nothing moves, what the carrier
 * said, why the latest update is missing. Each says what happened; the card
 * says when Peek last asked the carrier. The carrier's own page is linked
 * below the number, and again in the note of a carrier whose site is down.
 */
export function Notes({ view, stage, flag, trouble, carrier, outage, prompted, onAddHouseNumber, onUpdateDetails, onMarkDelivered }: {
  view: ParcelLinkView;
  stage: Stage | null;
  flag: ParcelAttention | null;
  /** Why the page's own read failed, when it did and the device is online. */
  trouble: ParcelLinkError | null;
  carrier: CardCarrier;
  /** The site of the carrier tracking the parcel is down, or refuses every check, as the page shows it. */
  outage?: CarrierTrouble;
  /** The page already asks its owner for what the carrier wants, above these notes. */
  prompted?: boolean;
  /** The parcel's own carrier needs the house number of the delivery address: its owner adds it at the front door. */
  onAddHouseNumber?: () => void;
  /** The parcel's own carrier asks for a detail it takes, or refuses the one given: its owner gives it at the front door. */
  onUpdateDetails?: () => void;
  /** The reader's own parcel, not marked yet: the quiet note offers to mark it as delivered. */
  onMarkDelivered?: () => void;
}) {
  const { t, locale } = useI18n();
  const { parcel } = view;
  // A label waiting for its handover has not gone quiet on the way, as the card says, until three weeks have passed.
  const quietShown = flag === 'stalled' && goneQuiet(parcel);
  useNotScannedShown(parcel.id, quietShown && announcedLong(parcel) ? 'seller' : null);
  const quiet = quietShown ? quietNote(parcel, carrier, t, locale, onMarkDelivered && { label: t('link.quietHaveIt'), run: onMarkDelivered }) : null;
  const markShown = !!quiet?.action;
  useEffect(() => { if (markShown) trackAction('parcel-mark-delivered-quiet-shown'); }, [markShown, parcel.id]);
  const active = carrierInfo(activeTrackingCarrierId(parcel));
  const expired = active.id === 'amazon-shipping' && parcel.syncError === AMAZON_HISTORY_EXPIRED;
  const automatic = tracksAutomatically(active.id) && !expired;
  const amazonGuide = useGuidePages() ? guideHref(locale, 'amazon-orders') : null;
  const scan = currentEvent(parcel.events, parcel.returnHeld);
  const notes: Note[] = [];
  useHouseNumberShown(automatic && !outage && !!onAddHouseNumber, 'page');

  if (trouble) notes.push({ id: 'trouble', icon: <Glyph name="info" />, body: t(parcelLinkErrorKey(trouble)) });
  if (!automatic) {
    notes.push({
      id: 'manual', icon: <Glyph name="info" />,
      body: t((expired ? 'add.amazonHistoryExpired' : carrierTrackingHintKey(active.id)) as MessageKey, { carrier: carrier.name }),
      ...active.id === 'amazon-logistics' && amazonGuide ? { link: { label: t('add.amazonGuide'), href: amazonGuide, action: 'guides-open' } } : {},
    });
  } else if (outage) {
    // Down for every parcel, not this one's fault: the carrier's own page shows the reader so. One that refuses Peek's
    // checks answers the reader there.
    notes.push({ id: 'outage', icon: <Icon name="refresh" />, body: carrierTroubleWords(outage, t, locale).note,
      ...outage.trackingUrl ? { link: { label: t('parcel.carrierOutageLink', { carrier: carrierInfo(outage.carrier, locale).name }), href: outage.trackingUrl,
        action: 'parcel-carrier-link', ...outage.refused ? { reason: 'refusal' as const } : {} } } : {} });
  } else if (onAddHouseNumber) {
    notes.push({ id: 'house-number', icon: <Glyph name="info" />, body: t('detail.houseNumberAsked', { carrier: carrierInfo(parcel.carrier, locale).name }),
      action: { label: t('detail.houseNumberAction'), run: onAddHouseNumber } });
  } else if (parcel.syncError && !numberToCheck(parcel.syncError) && !(prompted && parcel.syncError === 'carrier:input_required')) {
    // A number to check says so on the card. A carrier that could not be reached yet for a parcel with no scans is asked again.
    const awaited = awaitedCarrier(parcel);
    notes.push({ id: 'sync', icon: <Glyph name="info" />,
      body: awaited ? t('detail.waitingForCarrier', { carrier: carrierInfo(awaited, locale).name })
        : trackingFailureMessage(parcel.syncError, t, carrierHasWebsite(activeTrackingCarrierId(parcel))),
      ...onUpdateDetails ? { action: { label: t('detail.updateTrackingDetails'), run: onUpdateDetails } } : {} });
  }
  if (quiet) notes.push(quiet);
  if (flag === 'generated') notes.push({ id: 'generated', icon: <Glyph name="warning" />, body: t('link.generated', { carrier: carrier.name }), paper: true });
  // On a return, the words that started it say why.
  const returning = returnInProgress(parcel);
  const backTo = returnShop(parcel);
  const request = openDeliveryRequest(parcel);
  useDeliveryRequestShown(parcel.id, request);
  if (request) notes.push(requestNote(request, view.link.role === 'owner', t, locale));
  const quoted = returning ? returnStart(parcel) : request ? askingScan(parcel, request) ?? scan : stage === 'exception' || stage === 'failed_attempt' || scan?.recipientAction ? scan : null;
  if (quoted?.description.trim()) {
    notes.push({ id: 'says', icon: <Glyph name="info" />, title: t('link.carrierSays', { carrier: (returning && backTo) || scanCarrier(quoted, carrier, locale).name }), body: quoted.description.trim(), quoted: true, paper: true });
  }
  if (backTo === null && (returning || stage === 'returned')) notes.push({ id: 'returned', icon: <Glyph name="back" />, body: t(returning || heldReturn(parcel, stage) ? 'link.returning' : 'link.returned', { carrier: scanCarrier(returnTold(parcel), carrier, locale).name }), paper: true });
  if (!notes.length) return null;

  return <div className="peekp-notes">
    {notes.map((note) => <NoteCard key={note.id} note={note} />)}
  </div>;
}

/**
 * What the carrier told about the shipment itself. Charges that can be paid
 * online send a reader without the number, which the carrier asks for, to
 * whoever shared the parcel. Who it is for, who took it and where it was
 * addressed to are its owner's alone, as on an account's page.
 */
export function ShipmentFacts({ parcel, stage, owner }: { parcel: ParcelWithEvents; stage: Stage | null; owner: boolean }) {
  const { t, locale, languageTag, weightUnit } = useI18n();
  const sender = parcel.senderName?.trim();
  // While the parcel waits, its pickup point has a card of its own.
  const pickup = stage === 'ready_for_pickup' ? undefined : parcel.pickupPoint?.trim();
  const weight = Number.isFinite(parcel.weightKg) && parcel.weightKg! > 0
    ? formatWeight(parcel.weightKg!, weightUnit, languageTag) : null;
  const charges = importChargesLine(parcel.importCharges, stage === 'delivered', t, languageTag);
  const payment = charges && !isFinal(stage ?? 'pending') && parcel.trackingNumber ? paymentPage(parcel.importCharges) : null;
  usePaymentPageShown(parcel.id, !!payment);
  const recipient = owner ? parcel.receiverName : undefined;
  const { receivedBy, deliveryAddress } = deliveryFacts(parcel, owner && stage === 'delivered', t);
  useDeliveryFactsShown(parcel.id, { receivedBy: !!receivedBy, deliveryAddress: !!deliveryAddress });
  const listed = charges || pickup || receivedBy || recipient || deliveryAddress || weight || parcel.dimensionsText;
  if (!sender && !listed) return null;
  return <div className="peekp-facts">
    {sender && <p>{t('parcel.sender', { sender })}</p>}
    {listed && <dl>
      {charges && <div><dt>{t('detail.importCharges')}</dt><dd>{charges.text}</dd></div>}
      {pickup && <div><dt>{t(stage === 'delivered' ? 'detail.collectedAt' : 'detail.pickupPoint')}</dt><dd>{pickup}</dd></div>}
      {receivedBy && <div><dt>{t('detail.receivedBy')}</dt><dd>{receivedBy}</dd></div>}
      {recipient && <div><dt>{t('detail.recipient')}</dt><dd>{recipient}</dd></div>}
      {deliveryAddress && <div><dt>{t('detail.deliveryAddress')}</dt><dd>{deliveryAddress}</dd></div>}
      {weight && <div><dt>{t('detail.weight')}</dt><dd>{weight}</dd></div>}
      {parcel.dimensionsText && <div><dt>{t('detail.dimensions')}</dt><dd>{formatDimensions(parcel.dimensionsText, weightUnit, languageTag)}</dd></div>}
    </dl>}
    {payment && <p><a className="peekp-note__link" href={payment.url} target="_blank" rel="noopener noreferrer"
      onClick={() => trackAction('parcel-import-charges-open')}><span>{t('detail.importChargesPay', { carrier: carrierInfo(payment.carrier, locale).name })}</span><Icon name="arrow" /></a></p>}
    {charges?.payableOnline && !parcel.trackingNumber && <p>{t('detail.importChargesAskNumber')}</p>}
  </div>;
}

/** Under the journal: when the carrier was last asked, and the way to ask again. */
export function FreshnessLine({ freshness, busy, onCheck }: { freshness: Freshness; busy: boolean; onCheck: () => void }) {
  const { t } = useI18n();
  return <div className="peekp-fresh" data-kind={freshness.kind}>
    <span>{freshness.label}</span>
    <button type="button" disabled={busy} aria-busy={busy} title={t('detail.checkNow')} aria-label={t('detail.checkNow')} onClick={onCheck}>
      <Icon name="refresh" />
    </button>
  </div>;
}
