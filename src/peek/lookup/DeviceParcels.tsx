import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { useCardSwipe } from '../../components/CardSwipe';
import { CarrierMark } from '../../components/CarrierMark';
import { Icon } from '../../components/Icon';
import { MaintenanceStrip } from '../../components/MaintenanceStrip';
import { PullToRefresh } from '../../components/PullToRefresh';
import { ToastMark } from '../../components/ToastMark';
import { ToastRegion } from '../../components/ToastRegion';
import { listedOrders, OrderCard, type OrderAction } from '../../components/orders/OrderCards';
import { OrderPage } from '../../components/orders/OrderPage';
import { attentionNotice, cardFlag } from '../../lib/cardFlag';
import { captureCardOrigin, type CardOrigin } from '../../lib/cardTransition';
import { usePageStep } from '../../lib/pageStep';
import { NameWithMark } from '../../components/note/NoteMark';
import { ListSearch, NoteMatch, SearchMarked, useListSearch, useNoteMatch } from '../../components/SearchMark';
import { searchRanges } from '../../lib/searchMatch';
import { pipMood } from '../../components/map/Pip';
import { defaultMode } from '../../components/map/route';
import { WorldMap } from '../../components/map/WorldMap';
import { CardRoute, useParcelRoute } from '../../components/ParcelMap';
import { PeekAiPhrase, useParcelPeekAi, usePeekAiDoubt } from '../../components/PeekAi';
import { ProgressTrack } from '../../components/ProgressTrack';
import { localizedExpectedDay, useI18n, type Locale, type MessageKey } from '../../i18n';
import { carrierBrand } from '../../lib/carrierBrand';
import { ON_THE_WAY, useDeliveredHold } from '../../lib/deliveredHold';
import type { CardList } from '../../lib/deliveredMove';
import { carrierInfo, displayedCarrierId, formatTrackingNumber, normalizeTrackingNumber } from '../../lib/carriers';
import { useMarkNewUpdates } from '../../lib/newUpdate';
import { isActiveParcel, prioritizeActiveParcels } from '../../lib/parcelPriority';
import { localizedParcelCompletionDate, parcelCollectBy, parcelDeliveryEstimate, parcelHasCarrierUpdate, parcelRoundOver, parcelStatusLabel } from '../../lib/parcelStatus';
import { useCollectByShown } from '../../lib/collectByShown';
import { useRefusalShown, useReturningShown } from '../../lib/returningShown';
import { useRoundOverShown } from '../../lib/roundOverShown';
import { trackAction, trackOverlay } from '../../lib/analytics';
import { useWidgetBoard } from '../../lib/widgetBoardPage';
import { noteSearchText } from '../../lib/parcelNote';
import { orderMatchesSearch } from '../../lib/orderView';
import { parcelMatchesSearch, sortPastParcels } from '../../lib/parcelView';
import { peekAiCardLikely, peekAiCardWords, peekAiDoubts } from '../../lib/peekAi';
import { usePeekAiLikelyShown } from '../../lib/peekAiLikelyShown';
import type { Translate } from '../../lib/messages';
import { pickupPoint } from '../../lib/pickupPoint';
import { shopReason, useShopShown } from '../../lib/shopShown';
import { shopStopped, useShopStoppedShown } from '../../lib/shopStopped';
import { ShopStoppedLine } from '../../components/ShopStoppedNotice';
import { ShopBadge } from '../../components/ShopBadge';
import { fromShop, type FromShop } from '../../lib/shops';
import { currentStage, isDelivered, isFinal, returnInProgress, wasSentBack } from '../../lib/stages';
import { useRefreshAnimation } from '../../lib/useRefreshAnimation';
import { REFRESH_MESSAGES, refreshOutcome, type RefreshOutcome } from '../../lib/userMessages';
import type { ParcelWithEvents } from '../../types';
import { maskedNumber } from '../links';
import { archiveDeviceOrder, asParcelOrder, changeDeviceOrder, forgetAllDeviceOrders, forgetDeviceOrder, useDeviceOrders, type DeviceOrder } from '../deviceOrders';
import { deviceNoteFilesOf, useAllDeviceNoteFiles, type DeviceNoteFile } from '../noteFiles';
import { ForgetDialog, forgetFailedKey, forgetParcel, removeFrozenParcel, removeSharedParcel } from '../parcel/Forget';
import { Glyph } from '../parcel/glyphs';
import { useMedia, useNow } from '../parcel/hooks';
import { announceNotice } from '../parcel/Toast';
import { parcelDetail, parcelFreshness, parcelHeadline, parcelStage } from '../parcel/summary';
import { archiveRecent, frozenOnTheWay, hasUnopenedNews, strandedParcels, useRecents, type RecentParcel } from '../recents';
import { openParcelLink, parcelLinkPath } from '../route';
import { usePeekSession } from '../session';
import { downloadDeviceExport } from './deviceExport';
import { MoveSheet } from './MoveSheet';
import { deviceListDown, deviceListReadAt, forgetDeviceParcels, leadParcel, onDeviceListDown, refreshDeviceParcelsNow, watchDeviceParcels } from './deviceList';

/** A long number as a card writes it: its two ends. A short one stays whole. */
export function shortNumber(number: string, carrier: RecentParcel['carrier']): string {
  const plain = normalizeTrackingNumber(number);
  return plain.length > 14 ? `${plain.slice(0, 7)}…${plain.slice(-4)}` : formatTrackingNumber(number, carrier);
}

/** What a card calls its parcel: the name this device gave it, else its number. */
function useParcelTitle(recent: RecentParcel): string {
  const { t } = useI18n();
  const { parcel, numberHint } = recent.snapshot;
  return recent.name ?? (parcel.trackingNumber ? shortNumber(parcel.trackingNumber, parcel.carrier)
    : numberHint ? maskedNumber(numberHint) : t('common.parcel'));
}

/**
 * A card's name, with the list's quiet mark after it when this device keeps a note or files for the parcel, and "has a
 * note" for a screen reader.
 */
function CardName({ recent, title }: { recent: RecentParcel; title: string }) {
  const { t } = useI18n();
  const files = deviceNoteFilesOf(useAllDeviceNoteFiles(), recent.id).length > 0;
  // A search marks its match in a name this device gave, not in the shortened number standing in for one.
  const ranges = searchRanges(recent.name ?? '', useListSearch());
  if (!recent.note?.trim() && !files) return <SearchMarked text={title} ranges={ranges} />;
  return <><NameWithMark name={title} files={files} ranges={ranges} /><span className="sr-only">{`, ${t('note.hasNote')}`}</span></>;
}

/** The few words of this device's note a search found the parcel by, under its name. */
function CardNoteMatch({ recent }: { recent: RecentParcel }) {
  const snippet = useNoteMatch(recent.note, deviceNoteFilesOf(useAllDeviceNoteFiles(), recent.id).map((file) => file.name));
  return snippet && <NoteMatch snippet={snippet} className="door-parcel__note-match" />;
}

/**
 * A scan since this device last opened the parcel, as the account's cards mark it: a dot before the status, and
 * "New update." first for a screen reader, ahead of everything the card says. The dot stays in place when off, so it
 * fades as it clears.
 */
function useNewUpdate(recent: RecentParcel) {
  const { t } = useI18n();
  const marked = useMarkNewUpdates() && hasUnopenedNews(recent);
  return {
    said: marked && <><span className="sr-only">{`${t('parcel.newUpdate')}.`}</span>{' '}</>,
    dot: <i className="parcel-card__new" data-on={marked ? '' : undefined} aria-hidden="true" />,
  };
}

/**
 * The shop a card's badge names beside its carrier, as an account's parcel's card does: the one the device keeps for
 * the parcel; and, for its owner, "Updates stopped" under its name while only the phone's reads of the shop follow the
 * parcel and they stopped.
 */
function useCardShop(recent: RecentParcel, archived = false) {
  const { t } = useI18n();
  const shop = fromShop(recent.shop);
  useShopShown('shop-badge-shown', recent.id, shop);
  const stopped = archived ? null : shopStopped(recent.snapshot.parcel);
  useShopStoppedShown(recent.id, 'card', stopped);
  return { shop, stopped: stopped && t('parcel.shopStopped') };
}

/**
 * A modified click opens the link the browser's way, in a new tab or window. Any other opens the page out of the card.
 * A card with a shop's badge counts the open, as an account's does.
 */
function openOnClick(id: string, shop: FromShop | null = null) {
  return (event: MouseEvent<HTMLElement>) => {
    if (shop) trackAction('shop-badge-open', undefined, undefined, shopReason(shop));
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    openParcelLink(id, { from: event.currentTarget });
  };
}

/** The list's cards, for what moves when one of its parcels has arrived: a card, and the headings and sections around. */
const DOOR_CARDS: CardList = {
  card: '[data-parcel-link]', id: 'data-parcel-link', name: '.door-nextup__name, strong', large: '.door-nextup',
  blocks: '.door-device__list > li, .door-section, .door-device__cards > .parcel-section__heading',
};

/** Archives a parcel from its card, under the name the card gives it. */
type Archive = (recent: RecentParcel, title: string) => void;
/** Deletes a parcel from its card once asked, as its page does; a refusal is thrown. */
type Delete = (recent: RecentParcel) => Promise<void>;

/** Whether a parcel's page forgets it everywhere, as the device that looked it up can; any other only leaves this device. */
const forgets = (recent: RecentParcel) => Boolean(recent.key) && !recent.frozen;

/** The question the parcel's page asks before forgetting it, asked by its card. */
function ForgetQuestion({ answer }: { answer: (yes: boolean) => void }) {
  return <ForgetDialog onForget={async () => answer(true)} onCancel={() => answer(false)} />;
}

/**
 * A card the reader swipes left, as an account's (`CardSwipe.tsx`): the action Settings chose shows beside it, and a
 * long swipe or a throw takes it. A delete asks first: the parcel's page's own question before forgetting it, else the
 * account's before it leaves this device. The click that ends a swipe opens nothing.
 */
function Swipeable({ recent, title, card, lead = false, onArchive, onDelete, children }: {
  recent: RecentParcel;
  title: string;
  /** The card's link. */
  card: RefObject<HTMLAnchorElement | null>;
  lead?: boolean;
  onArchive?: Archive;
  onDelete?: Delete;
  children: ReactNode;
}) {
  const forgotten = forgets(recent);
  const { row, swipe, error, tray, dialog } = useCardSwipe(card, {
    kind: 'parcel', name: title,
    // The card leaves the list as its parcel does, and the cards after it take its place.
    reflow: false,
    onArchive: onArchive && (async () => onArchive(recent, title)),
    onDelete: onDelete && (() => onDelete(recent)),
    ask: forgotten ? ForgetQuestion : undefined,
    deleteFailed: (reason) => forgotten ? forgetFailedKey(reason) : 'link.remove.failed',
  });
  if (!tray) return children;
  return <div ref={row} className={`parcel-card-swipe door-swipe${lead ? ' door-swipe--lead' : ''}`}>
    <div className="parcel-card-swipe__clip" onClickCapture={(event) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-parcel-link]') || !swipe.current?.consumeClick()) return;
      event.preventDefault();
      event.stopPropagation();
    }}>
      {tray}
      {children}
    </div>
    {error && <p className="parcel-card__error" role="alert">{error}</p>}
    {dialog}
  </div>;
}

/**
 * The chip a card shows under its status, as an account's card does: what a parcel needing attention needs, the
 * carrier's site being down or its refusing every check, or a check that failed. None on a copy no longer updated or a card turning Delivered.
 */
function CardFlag({ parcel, notice }: { parcel: ParcelWithEvents; notice?: string }) {
  const { t, locale } = useI18n();
  const flagged = cardFlag(parcel, notice, t, locale);
  useRefusalShown(parcel.id, flagged?.refusal === true);
  if (!flagged) return null;
  return <span className={`parcel-card__notice${flagged.calm ? ' parcel-card__notice--calm' : ''}`}>
    {flagged.icon === 'warning' ? <Glyph name="warning" /> : <Icon name={flagged.icon} />}{flagged.text}
  </span>;
}

/**
 * A card of the list, with the parcel's route small at its end once a scan has a place. `arrived` marks one whose
 * parcel has just been delivered; `archived`, one found by a search though archived. `notice` says what a parcel that
 * needs attention needs, and `onArchive` and `onDelete` let the card be swiped away.
 */
function DeviceParcel({ recent, arrived = false, archived = false, notice, onArchive, onDelete }: {
  recent: RecentParcel;
  arrived?: boolean;
  archived?: boolean;
  notice?: string;
  onArchive?: Archive;
  onDelete?: Delete;
}) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const { parcel } = recent.snapshot;
  useRoundOverShown(parcel.id, parcelRoundOver(parcel));
  const carrier = carrierInfo(displayedCarrierId(parcel), locale);
  const stale = frozenOnTheWay(recent);
  const estimate = stale ? null : parcelDeliveryEstimate(parcel);
  const collectBy = stale ? null : parcelCollectBy(parcel, t, languageTag);
  useCollectByShown(parcel.id, collectBy !== null);
  useReturningShown(parcel);
  const when = estimate ? localizedExpectedDay(parcel.expectedDeliveryFrom, estimate, t, languageTag, undefined, use24HourTime)
    : collectBy ?? localizedParcelCompletionDate(parcel, languageTag, t);
  const title = useParcelTitle(recent);
  const shop = useCardShop(recent, archived);
  const { placed, route } = useParcelRoute(parcel, languageTag);
  const news = useNewUpdate(recent);
  // Peek AI's own estimate, as on the account's cards: under the carrier's date, or in its place; its doubt on that
  // date, a "?" after it.
  const peekAi = useParcelPeekAi(parcel);
  const doubt = usePeekAiDoubt(parcel.id, peekAi, !!estimate);
  const peekAiWords = peekAi && !stale && !peekAiDoubts(peekAi) ? peekAiCardWords(peekAi, estimate, { t, languageTag, use24HourTime }) : null;
  usePeekAiLikelyShown(parcel.id, !!peekAi && !!peekAiWords && peekAiCardLikely(peekAi, { t, languageTag, use24HourTime }) !== null);
  const flagged = !stale && !arrived && cardFlag(parcel, notice, t, locale) !== null;
  const link = useRef<HTMLAnchorElement>(null);
  return <Swipeable recent={recent} title={title} card={link} onArchive={onArchive} onDelete={onDelete}><a ref={link} className={`door-parcel${placed ? ' door-parcel--route' : ''}`} style={carrierBrand(carrier).style} href={parcelLinkPath(recent.id)} data-parcel-link={recent.id} data-arrived={arrived ? '' : undefined}
    draggable={onArchive || onDelete ? false : undefined} onClick={openOnClick(recent.id, shop.shop)}>
    {placed && <CardRoute route={route} />}
    <span className="door-parcel__top">{news.said}<span className="parcel-card__marks"><CarrierMark carrier={carrier} /><ShopBadge shop={shop.shop} /></span>{peekAiWords
      ? <span className="door-parcel__dates">{when && <span className="door-parcel__when">{when}</span>}<PeekAiPhrase words={peekAiWords} /></span>
      : when && <span className="door-parcel__when">{when}{doubt.mark}</span>}</span>
    <strong><CardName recent={recent} title={title} /></strong>
    <CardNoteMatch recent={recent} />
    <ShopStoppedLine stopped={shop.stopped} />
    {/* A chip that says it all stands in for the status, unless the carrier has scanned the parcel. */}
    {(!flagged || archived || parcelHasCarrierUpdate(parcel)) && <span className="door-parcel__state">{news.dot}{parcelStatusLabel(parcel, t, locale, languageTag)}{stale && ` · ${t('link.frozen.label')}`}{archived && ` · ${t('app.archived')}`}</span>}
    {flagged && <CardFlag parcel={parcel} notice={notice} />}
  </a></Swipeable>;
}

/** The door's phone layout ends at this width: from here the lead card writes beside its map instead of under it. */
const BESIDE = '(min-width: 761px)';
/** Room for the card's top row, and beside the words for the land to fade in from under them. */
const LEAD_INSETS = {
  beside: { top: 44, right: 22, bottom: 26, left: 76 },
  under: { top: 44, right: 16, bottom: 30, left: 16 },
};
/** Pip keeps below the card's top row and, on a phone, above the words written over the foot of the map. */
const LEAD_CEILING = 46;
const LEAD_FLOOR = 150;

/**
 * The parcel the list leads with, on the card its own page gives it: the
 * status as the headline, what is known about its arrival, and its route in
 * the carrier's colours with Pip beside the parcel.
 */
function LeadParcel({ recent, arrived = false, onArchive, onDelete }: { recent: RecentParcel; arrived?: boolean; onArchive?: Archive; onDelete?: Delete }) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const now = useNow();
  useRoundOverShown(recent.snapshot.parcel.id, parcelRoundOver(recent.snapshot.parcel, now));
  const beside = useMedia(BESIDE);
  const [time] = useState(() => new Date());
  const { parcel } = recent.snapshot;
  const carrier = carrierInfo(displayedCarrierId(parcel), locale);
  const stage = parcelStage(parcel);
  const title = useParcelTitle(recent);
  const shop = useCardShop(recent);
  const { route } = useParcelRoute(parcel, languageTag);
  const wording = { t, languageTag, locale, now, use24HourTime };
  const freshness = parcelFreshness({ parcel, checking: false, offline: false, trouble: false, seenAt: recent.lastSeenAt }, wording);
  // A parcel waiting to be collected says where, and until when.
  const collectBy = frozenOnTheWay(recent) ? null : parcelCollectBy(parcel, t, languageTag, now);
  useCollectByShown(parcel.id, collectBy !== null);
  const waitsAt = stage === 'ready_for_pickup' ? pickupPoint(parcel.pickupPoint)?.name : null;
  const detail = waitsAt ? [waitsAt, collectBy].filter(Boolean).join(' · ') : parcelDetail(parcel, wording);
  const mood = pipMood(stage ?? undefined);
  const news = useNewUpdate(recent);
  const peekAi = useParcelPeekAi(parcel);
  const estimate = parcelDeliveryEstimate(parcel, now);
  // Its doubt on the carrier's date follows that date, which is the detail while the parcel is on its way.
  const doubt = usePeekAiDoubt(parcel.id, peekAi, !!estimate && !frozenOnTheWay(recent));
  const peekAiWords = peekAi && !frozenOnTheWay(recent) && !peekAiDoubts(peekAi) ? peekAiCardWords(peekAi, estimate, { t, languageTag, use24HourTime, now }) : null;
  usePeekAiLikelyShown(parcel.id, !!peekAi && !!peekAiWords && peekAiCardLikely(peekAi, { t, languageTag, use24HourTime, now }) !== null);
  const link = useRef<HTMLAnchorElement>(null);
  return <Swipeable recent={recent} title={title} card={link} lead onArchive={onArchive} onDelete={onDelete}><a ref={link} className="door-nextup" style={carrierBrand(carrier).style} href={parcelLinkPath(recent.id)} data-parcel-link={recent.id} data-arrived={arrived ? '' : undefined}
    draggable={onArchive || onDelete ? false : undefined} onClick={openOnClick(recent.id, shop.shop)}>
    <span className="door-nextup__map" aria-hidden="true">
      {route && <WorldMap route={route} mode={defaultMode(route, stage ?? undefined)} time={time} look="tint" labels="ends" context={false}
        live={!stage || !isFinal(stage)} pip={mood && { mood, ceiling: LEAD_CEILING, floor: beside ? undefined : LEAD_FLOOR }} languageTag={languageTag}
        insets={beside ? LEAD_INSETS.beside : LEAD_INSETS.under} className="door-nextup__canvas" />}
    </span>
    <span className="door-nextup__top">
      {news.said}
      <span className="parcel-card__marks"><CarrierMark carrier={carrier} /><ShopBadge shop={shop.shop} /></span>
      <span className="door-nextup__fresh">{freshness.dot && <i aria-hidden="true" />}{freshness.label}</span>
    </span>
    <span className="door-nextup__text">
      <span className="door-nextup__name"><CardName recent={recent} title={title} /></span>
      <ShopStoppedLine stopped={shop.stopped} />
      <strong>{news.dot}{parcelHeadline(parcel, t, languageTag, now)}</strong>
      {detail && <span className="door-nextup__detail">{detail}{doubt.mark}</span>}
      {peekAiWords && <PeekAiPhrase words={peekAiWords} className="door-nextup__ai" />}
      {!arrived && <CardFlag parcel={parcel} />}
    </span>
    {/* The headline already says how far the parcel is. */}
    <div className="door-nextup__progress" aria-hidden="true"><ProgressTrack stage={stage} returning={returnInProgress(parcel)} sentBack={wasSentBack(parcel)} /></div>
  </a></Swipeable>;
}

/** From this many parcels on the device, the list can be searched. */
export const SEARCH_FROM = 5;

/**
 * Whether a parcel answers a search, as the account's list reads it: its name, number, carrier, status and scans, and
 * the note's words and its files' names.
 */
function found(recent: RecentParcel, files: readonly DeviceNoteFile[], query: string, t: Translate, locale: Locale): boolean {
  const { parcel } = recent.snapshot;
  const note = noteSearchText(recent.note, deviceNoteFilesOf(files, recent.id).map((file) => file.name));
  return parcelMatchesSearch({ ...parcel, label: recent.name ?? '', lastStatusText: parcelStatusLabel(parcel, t, locale), note }, query);
}

/** An order's page, open out of its card. */
interface OpenDeviceOrder { id: string; origin: CardOrigin | null; forNumber: boolean }

/**
 * The orders kept on this device, on the cards an account's orders have and in their order, as items of the list
 * they end, after its parcels, so that no cell stays empty between them: each opens its page, and swipes away as an
 * account's does with `onArchive` and `onDelete`. A search says which are archived.
 */
function DeviceOrders({ orders, onOpen, onArchive, onDelete, marked = false }: {
  orders: readonly DeviceOrder[];
  onOpen: (page: OpenDeviceOrder) => void;
  onArchive?: OrderAction;
  onDelete?: OrderAction;
  marked?: boolean;
}) {
  return <>{listedOrders(orders.map(asParcelOrder)).map((order) => <li key={order.id}>
    <OrderCard door order={order} archived={marked && Boolean(order.archived_at)} onArchive={onArchive} onDelete={onDelete}
      onOpen={(_, card, forNumber) => onOpen({ id: order.id, origin: captureCardOrigin(card), forNumber })} />
  </li>)}</>;
}

/** A section of the list under its heading and count, as the deliveries have them. */
function DeviceSection({ id, title, count, className = '', children }: { id: string; title: string; count: number; className?: string; children: ReactNode }) {
  return <section className={`door-section ${className}`.trim()} aria-labelledby={id}>
    <div className="parcel-section__heading"><h3 id={id}>{title}</h3><span>{count}</span></div>
    <ul className="door-device__list">{children}</ul>
  </section>;
}

/** The parcels and orders archived on this device, folded away at the end of the list. */
function ArchivedParcels({ archived, orders, onOpen }: { archived: RecentParcel[]; orders: DeviceOrder[]; onOpen: (page: OpenDeviceOrder) => void }) {
  const { t } = useI18n();
  // Opening it is counted as opening the account's archived parcels is.
  return <details className="door-archived" onToggle={(event) => { if (event.currentTarget.open) trackAction('archive-open'); }}>
    <summary>
      <Icon name="archive" /><span>{t('app.archived')}</span>
      <span className="door-archived__count">{archived.length + orders.length}</span>
      <Icon name="chevron" className="door-archived__chevron" />
    </summary>
    <ul className="door-archived__list">
      {archived.map((recent) => <li key={recent.id}><DeviceParcel recent={recent} /></li>)}
      <DeviceOrders orders={orders} onOpen={onOpen} />
    </ul>
  </details>;
}

/**
 * "On this device": the parcels this browser looked up or opened, each in its
 * carrier's colours with its route, in the sections the deliveries have. The
 * one that matters now leads on a card of its own; those that need attention
 * follow, flagged with what they need, then the rest on their way, the orders
 * still waiting for a tracking number, the past deliveries and the returns.
 * The archived parcels and orders wait folded at its end. A card swipes away to archive,
 * with a moment to undo it, or to delete once asked, as Settings choose, and the list refreshes by its button or a pull. A
 * longer list can be searched, archived parcels included, and any downloads
 * as a file. They live in the browser only; forgetting them all also forgets,
 * on the server, the lookups this device made.
 */
export function DeviceParcels({ onSignIn, onForgotten, onAddNumber, covered = false }: {
  onSignIn: () => void;
  /** An order's page was given its number: the door's field looks it up for the order. */
  onAddNumber: (order: DeviceOrder, text: string) => void;
  /** The list is gone: the door takes the focus back. */
  onForgotten: () => void;
  /** A parcel's page lies over the list, and reads its parcel itself. */
  covered?: boolean;
}) {
  const { t, locale, languageTag } = useI18n();
  const { account } = usePeekSession();
  const recents = useRecents();
  const orders = useDeviceOrders();
  // The order whose page is open: it is renamed, noted, archived and deleted in this browser.
  const [orderPage, openOrderPage, closeOrderPage, leaveOrderPage] = usePageStep<OpenDeviceOrder>();
  const openOrder = orderPage ? orders.find((order) => order.id === orderPage.id) ?? null : null;
  // The page counts as a screen of its own while it lies over the door.
  const pageShown = Boolean(openOrder);
  useEffect(() => pageShown ? trackOverlay('order') : undefined, [pageShown]);
  const noteFiles = useAllDeviceNoteFiles();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const searchToggle = useRef<HTMLButtonElement>(null);
  // A search is counted once its words settle, as the account's list counts it.
  useEffect(() => {
    if (!query.trim()) return;
    const timer = setTimeout(() => trackAction('search'), 800);
    return () => clearTimeout(timer);
  }, [query]);
  // Saved parcels this version can't list keep their owner keys: Forget all is offered for them too.
  const stranded = strandedParcels().length;
  const [asking, setAsking] = useState(false);
  // Which parcel Forget all has reached, of how many: the server takes a few a minute, and the rest wait their turn.
  const [forgetting, setForgetting] = useState<{ done: number; count: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [movingSheet, setMovingSheet] = useState(false);
  // A frozen copy cannot go: its link is gone. The orders go by their names.
  const movable = recents.some((recent) => !recent.frozen) || orders.length > 0;
  const down = useSyncExternalStore(onDeviceListDown, deviceListDown, () => null);
  const question = useRef<HTMLDivElement>(null);
  const list = useRef(recents);
  useEffect(() => { list.current = recents; });
  const listed = recents.length > 0;
  // Orders alone keep the list on the door too.
  const kept = listed || orders.length > 0;
  const active = useMemo(() => recents.filter((recent) => !recent.archivedAt), [recents]);
  const archived = recents.filter((recent) => recent.archivedAt);
  const listedOrdersHere = orders.filter((order) => !order.archivedAt);
  const archivedOrders = orders.filter((order) => order.archivedAt);
  const searchable = recents.length + orders.length >= SEARCH_FROM;
  const searched = searching && searchable && query.trim();
  const matches = searched ? recents.filter((recent) => found(recent, noteFiles, query, t, locale)) : null;
  const orderMatches = searched ? orders.filter((order) => orderMatchesSearch(asParcelOrder(order), query)) : null;
  const watching = listed && !covered;
  useEffect(() => watching ? watchDeviceParcels(() => list.current) : undefined, [watching]);
  useEffect(() => { if (asking) question.current?.focus(); }, [asking]);
  // A parcel delivered since the list was last shown says so where its card stands, before the list is led by another.
  const cards = useRef<HTMLDivElement>(null);
  const parcels = useMemo(() => active.map((recent) => ({ ...recent.snapshot.parcel, id: recent.id })), [active]);
  // The Widgets Board's widget lists a visitor's parcels still updated, under the names this device gave them; an
  // account's list writes its own.
  const board = useMemo(() => active.filter((recent) => !recent.frozen)
    .map((recent) => ({ ...recent.snapshot.parcel, id: recent.id, label: recent.name || recent.snapshot.parcel.label })), [active]);
  useWidgetBoard(account === 'visitor' ? board : null, true);
  const delivered = useDeliveredHold(parcels, watching && !asking && !matches, cards, DOOR_CARDS, ON_THE_WAY.device);
  // What a parcel needs, and whether it is due today, as of the minute.
  const now = useNow();
  // A card swiped away to archive says so for a moment, with a way to bring it back.
  const [undo, setUndo] = useState<{ kind: 'parcel' | 'order'; id: string; title: string } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 7_000);
    return () => clearTimeout(timer);
  }, [undo]);
  const archive: Archive = (recent, title) => {
    archiveRecent(recent.id, true);
    trackAction('parcel-archive', 'success');
    setRefreshNotice(null);
    setUndo({ kind: 'parcel', id: recent.id, title });
  };
  const archiveOrder: OrderAction = async (order) => {
    archiveDeviceOrder(order.id, true);
    trackAction('order-archive', 'success');
    setRefreshNotice(null);
    setUndo({ kind: 'order', id: order.id, title: order.label });
  };
  function restore() {
    if (!undo) return;
    if (undo.kind === 'parcel') {
      archiveRecent(undo.id, false);
      trackAction('parcel-restore', 'success');
    } else {
      archiveDeviceOrder(undo.id, false);
      trackAction('order-restore', 'success');
    }
    setUndo(null);
  }
  // A card deleted goes as its page lets it go, and says so in place of any other toast, past the list should it go
  // with it: a parcel this device looked up is forgotten everywhere, any other leaves this device.
  function deleted(text: MessageKey, values?: Record<string, string>) {
    setUndo(null);
    setRefreshNotice(null);
    announceNotice(text, values);
  }
  const remove: Delete = async (recent) => {
    const forgotten = forgets(recent);
    if (forgotten) await forgetParcel(recent.id, recent.key!);
    else if (recent.frozen) removeFrozenParcel(recent.id);
    else await removeSharedParcel(recent.id);
    deleted(forgotten ? 'link.forget.done' : 'link.remove.done');
  };
  const removeOrder: OrderAction = async (order) => {
    forgetDeviceOrder(order.id);
    trackAction('order-remove', 'success');
    deleted('app.deletedToast', { name: order.label });
  };
  // The button says how a refresh went in a toast; a pull, in its own mark.
  const { icon: refreshIcon, busy: refreshing, run: animateRefresh } = useRefreshAnimation();
  const [refreshNotice, setRefreshNotice] = useState<{ text: string; mark: 'pending' | 'success'; working?: boolean } | null>(null);
  useEffect(() => {
    if (!refreshNotice || refreshNotice.working) return;
    const timer = setTimeout(() => setRefreshNotice(null), 4_000);
    return () => clearTimeout(timer);
  }, [refreshNotice]);
  const refreshes = useRef<AbortController | null>(null);
  useEffect(() => () => refreshes.current?.abort(), []);
  async function refreshNow(): Promise<RefreshOutcome> {
    refreshes.current?.abort();
    const controller = new AbortController();
    refreshes.current = controller;
    const outcome = await refreshOutcome(refreshDeviceParcelsNow(list.current, controller.signal));
    if (!controller.signal.aborted) trackAction('parcels-refresh', outcome === 'failed' ? 'error' : 'success');
    return outcome;
  }
  function refreshWithButton() {
    return animateRefresh(async () => {
      setRefreshNotice({ text: t('app.refreshing'), mark: 'pending', working: true });
      const outcome = await refreshNow();
      setRefreshNotice({ text: t(REFRESH_MESSAGES[outcome]), mark: outcome === 'updated' || outcome === 'unchanged' ? 'success' : 'pending' });
    });
  }
  function closeSearch() {
    setSearching(false);
    setQuery('');
  }

  async function forget() {
    setForgetting({ done: 0, count: 0 });
    setFailed(false);
    // The orders are this browser's alone: nothing waits for the server.
    forgetAllDeviceOrders();
    const left = await forgetDeviceParcels(list.current, (done, count) => setForgetting({ done, count }));
    setForgetting(null);
    setAsking(false);
    setFailed(left > 0);
    if (!left) onForgotten();
  }

  if (!kept && !stranded) return null;
  // The list is arranged from the parcels as its cards showed them: one just delivered stays where it stood a moment.
  const shown = new Map(delivered.arranged.map((parcel) => [parcel.id, parcel]));
  const arranged = active.map((recent) => ({ ...recent, snapshot: { ...recent.snapshot, parcel: shown.get(recent.id) ?? recent.snapshot.parcel } }));
  const byParcel = new Map(arranged.map((recent) => [recent.snapshot.parcel, recent]));
  const led = leadParcel(arranged, now);
  const lead = active.find((recent) => recent.id === led?.id) ?? null;
  const others = arranged.filter((recent) => recent.id !== lead?.id);
  const arrived = (recent: RecentParcel) => delivered.arrived({ ...recent.snapshot.parcel, id: recent.id });
  const card = (recent: RecentParcel) => active.find(({ id }) => id === recent.id) ?? recent;
  // As on the deliveries: those that need attention, then those arriving today and the rest on their way. A copy no
  // longer updated waits at the end, unflagged: what it needed may have passed.
  const moving = others.filter((recent) => isActiveParcel(recent.snapshot.parcel));
  const sorted = prioritizeActiveParcels(moving.filter((recent) => !recent.frozen).map((recent) => recent.snapshot.parcel), now);
  const attention = sorted.attention.map(({ parcel, reason }) => ({ recent: byParcel.get(parcel)!, reason }));
  const coming = [...sorted.arrivingToday, ...sorted.onTheWay].map((parcel) => byParcel.get(parcel)!).concat(moving.filter((recent) => recent.frozen));
  const past = (wanted: (parcel: ParcelWithEvents) => boolean) => {
    const parcels = others.filter((recent) => wanted(recent.snapshot.parcel)).map((recent) => recent.snapshot.parcel);
    return sortPastParcels(parcels).map((parcel) => byParcel.get(parcel)!);
  };
  const deliveredOnes = past((parcel) => isDelivered(parcel.events));
  const returned = past((parcel) => currentStage(parcel.events, parcel.returnHeld) === 'returned');
  const leadMoving = lead !== null && isActiveParcel(led!.snapshot.parcel);
  const onTheWay = moving.length + Number(leadMoving);
  const leadCard = lead && <ul className="door-device__list"><li key={lead.id} className="door-device__lead"><LeadParcel recent={lead} arrived={arrived(lead)} onArchive={archive} onDelete={remove} /></li></ul>;
  return <section className="door-device" aria-labelledby="door-device-title">
    <div className="door-device__heading">
      <h2 id="door-device-title">{t('peek.onThisDevice')}</h2>
      {!asking && <div className="door-device__tools">
        {searchable && <button ref={searchToggle} type="button" className="door-device__icon" aria-expanded={searching} aria-controls="door-device-search"
          aria-label={t(searching ? 'view.hideSearch' : 'view.search')} onClick={() => searching ? closeSearch() : setSearching(true)}>
          <Icon name="search" />
        </button>}
        {kept && <button type="button" className="door-device__icon" aria-label={t('account.export')} onClick={() => void downloadDeviceExport(recents, orders)}>
          <Icon name="download" />
        </button>}
        {/* Unlike the deliveries', it stays on a touch screen: below the door, the list is seldom at the top of the
            page, where a pull refreshes it. */}
        {active.length > 0 && <button type="button" className="door-device__icon" aria-label={t(refreshing ? 'app.refreshing' : 'app.refresh')}
          aria-busy={refreshing} disabled={refreshing} data-refreshing={refreshing || undefined} onClick={() => void refreshWithButton()}>
          <span ref={refreshIcon} className="refresh-glyph"><Icon name="refresh" /></span>
        </button>}
        <button type="button" className="door-device__forget" onClick={() => { setFailed(false); setAsking(true); }}>{t('door.recents.forgetAll')}</button>
      </div>}
    </div>
    {searching && searchable && <div id="door-device-search" className="door-device__find" role="search">
      <label>
        <span className="sr-only">{t('view.search')}</span>
        <Icon name="search" />
        <input type="search" autoFocus value={query} placeholder={t('view.searchPlaceholder')} enterKeyHint="search" autoComplete="off"
          onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => {
            // Escape while an input method is composing, as for Chinese or Japanese, is the composition's own.
            if (event.key !== 'Escape' || event.nativeEvent.isComposing || event.keyCode === 229) return;
            event.preventDefault();
            closeSearch();
            searchToggle.current?.focus({ preventScroll: true });
          }} />
      </label>
      <p className="sr-only" aria-live="polite">{matches && t('view.shown', { count: matches.length + (orderMatches?.length ?? 0) })}</p>
    </div>}
    {asking && <div ref={question} className="door-device__question" role="group" aria-labelledby="door-device-question" tabIndex={-1}>
      <p id="door-device-question" aria-live="polite">{forgetting && forgetting.count > 1
        ? t('door.recents.forgetting', forgetting)
        : t('door.recents.forget.many', { count: recents.length + stranded + orders.length })}</p>
      <div>
        <button type="button" className="door-device__cancel" disabled={!!forgetting} onClick={() => setAsking(false)}>{t('common.cancel')}</button>
        <button type="button" className="door-device__confirm" disabled={!!forgetting} onClick={() => void forget()}>{t('door.recents.forget.yes')}</button>
      </div>
    </div>}
    {failed && <p className="door-message" role="alert">{t('door.recents.forget.failed')}</p>}
    {down && listed && <MaintenanceStrip notice={down} at={deviceListReadAt(recents)} />}
    {/* A search lists what it found in the list's order, archived parcels and orders said so, and no card leads. */}
    {matches && (matches.length || orderMatches?.length
      ? <ListSearch.Provider value={query}><ul className="door-device__list door-device__found">
        {matches.map((recent) => <li key={recent.id}><DeviceParcel recent={recent} archived={!!recent.archivedAt} /></li>)}
        {orderMatches && <DeviceOrders orders={orderMatches} onOpen={openOrderPage} marked />}
      </ul></ListSearch.Provider>
      : <p className="door-message">{t('view.noResultsTitle')}</p>)}
    {/* Hidden under a search, which lists what it found instead; the parcel's page over the list leaves it be. */}
    <PullToRefresh hidden={!!matches || !kept} enabled={active.length > 0 && !covered && !asking && !forgetting && !refreshing && !openOrder} onRefresh={refreshNow}>
      <div ref={cards} className="door-device__cards" hidden={!active.length && !listedOrdersHere.length}>
        {!leadMoving && leadCard}
        {onTheWay > 0 && <div className="parcel-section__heading"><h3 id="door-moving-title">{t('app.onTheWaySection')}</h3><span>{onTheWay}</span></div>}
        {leadMoving && leadCard}
        {attention.length > 0 && <section className="door-section" aria-labelledby="door-attention-title">
          <h3 id="door-attention-title" className="sr-only">{t('app.needsAttention')}</h3>
          <ul className="door-device__list">
            {attention.map(({ recent, reason }) => <li key={recent.id}>
              <DeviceParcel recent={card(recent)} arrived={arrived(recent)} onArchive={archive} onDelete={remove}
                notice={arrived(recent) ? undefined : attentionNotice(recent.snapshot.parcel, reason, t, languageTag, now)} />
            </li>)}
          </ul>
        </section>}
        {/* The orders end the parcels on their way, in their list: an odd parcel leaves no empty cell before them. */}
        {(coming.length > 0 || (!matches && listedOrdersHere.length > 0)) && <ul className="door-device__list">
          {coming.map((recent) => <li key={recent.id}><DeviceParcel recent={card(recent)} arrived={arrived(recent)} onArchive={archive} onDelete={remove} /></li>)}
          {!matches && <DeviceOrders orders={listedOrdersHere} onOpen={openOrderPage} onArchive={archiveOrder} onDelete={removeOrder} />}
        </ul>}
        {deliveredOnes.length > 0 && <DeviceSection id="door-past-title" title={t('app.pastDeliveries')} count={deliveredOnes.length} className="door-section--past">
          {deliveredOnes.map((recent) => <li key={recent.id}><DeviceParcel recent={card(recent)} arrived={arrived(recent)} onArchive={archive} onDelete={remove} /></li>)}
        </DeviceSection>}
        {returned.length > 0 && <DeviceSection id="door-returned-title" title={t('app.returned')} count={returned.length} className="door-section--past">
          {returned.map((recent) => <li key={recent.id}><DeviceParcel recent={card(recent)} arrived={arrived(recent)} onArchive={archive} onDelete={remove} /></li>)}
        </DeviceSection>}
      </div>
    </PullToRefresh>
    {archived.length + archivedOrders.length > 0 && !matches && <ArchivedParcels archived={archived} orders={archivedOrders} onOpen={openOrderPage} />}
    <p className="door-aside">
      {t('door.recents.kept')}
      {account !== 'signed-in' && kept && <>{' '}<button type="button" className="door-link" onClick={onSignIn}>{t('door.recents.signIn')}</button></>}
      {movable && <>{account !== 'signed-in' ? <span aria-hidden="true"> · </span> : ' '}<button type="button" className="door-link" onClick={() => { trackAction('parcels-move', 'started'); setMovingSheet(true); }}>{t('door.recents.move')}</button></>}
    </p>
    {movingSheet && <MoveSheet recents={recents} orders={orders} onClose={() => setMovingSheet(false)} />}
    {orderPage && openOrder && <OrderPage
      key={openOrder.id}
      order={asParcelOrder(openOrder)}
      origin={orderPage.origin}
      forNumber={orderPage.forNumber}
      lock="note.guestWeb"
      onClose={closeOrderPage}
      onRename={async (label) => {
        changeDeviceOrder(openOrder.id, { name: label, note: openOrder.note ?? null });
        trackAction('order-edit', 'success');
      }}
      onSaveNote={async (note) => {
        changeDeviceOrder(openOrder.id, { name: openOrder.name, note });
        trackAction('order-edit', 'success');
      }}
      onArchive={async () => {
        archiveDeviceOrder(openOrder.id, true);
        trackAction('order-archive', 'success');
        announceNotice('app.archivedToast', { name: openOrder.name }, 'archive');
        closeOrderPage();
      }}
      onRestore={async () => {
        archiveDeviceOrder(openOrder.id, false);
        trackAction('order-restore', 'success');
        announceNotice('app.restoredAnnouncement', { name: openOrder.name });
      }}
      onDelete={async () => {
        forgetDeviceOrder(openOrder.id);
        trackAction('order-remove', 'success');
        closeOrderPage();
      }}
      onAddNumber={async (text) => {
        // The page goes first, and its step in the history with it: the keyboard goes back to the card as a page
        // closes, and the lookup may open the parcel's page at once. The door's field takes the number after that.
        await leaveOrderPage();
        onAddNumber(openOrder, text);
      }}
    />}
    <ToastRegion>{covered ? null : undo ? <div className="undo-toast">
      <ToastMark kind="archive" />
      <span className="undo-toast__message"><span>{t('app.archivedToast', { name: undo.title })}</span></span>
      <button type="button" onClick={restore}>{t('app.undo')}</button>
    </div> : refreshNotice && <div className="action-toast">
      <ToastMark kind={refreshNotice.mark} />
      <span>{refreshNotice.text}</span>
    </div>}</ToastRegion>
  </section>;
}
