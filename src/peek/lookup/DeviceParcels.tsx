import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { CarrierMark } from '../../components/CarrierMark';
import { Icon } from '../../components/Icon';
import { MaintenanceStrip } from '../../components/MaintenanceStrip';
import { listedOrders, OrderCard } from '../../components/orders/OrderCards';
import { OrderPage } from '../../components/orders/OrderPage';
import { captureCardOrigin, type CardOrigin } from '../../lib/cardTransition';
import { usePageStep } from '../../lib/pageStep';
import { NameWithMark } from '../../components/note/NoteMark';
import { ListSearch, NoteMatch, SearchMarked, useListSearch, useNoteMatch } from '../../components/SearchMark';
import { searchRanges } from '../../lib/searchMatch';
import { pipMood } from '../../components/map/Pip';
import { defaultMode } from '../../components/map/route';
import { WorldMap } from '../../components/map/WorldMap';
import { CardRoute, useParcelRoute } from '../../components/ParcelMap';
import { PeekAiPhrase, useParcelPeekAi } from '../../components/PeekAi';
import { ProgressTrack } from '../../components/ProgressTrack';
import { localizedExpectedDay, useI18n, type Locale } from '../../i18n';
import { carrierBrand } from '../../lib/carrierBrand';
import { ON_THE_WAY, useDeliveredHold } from '../../lib/deliveredHold';
import type { CardList } from '../../lib/deliveredMove';
import { carrierInfo, displayedCarrierId, formatTrackingNumber, normalizeTrackingNumber } from '../../lib/carriers';
import { useMarkNewUpdates } from '../../lib/newUpdate';
import { listedDeliveryEstimate, localizedParcelCompletionDate, parcelDeliveryEstimate, parcelRoundOver, parcelStatusLabel } from '../../lib/parcelStatus';
import { useRoundOverShown } from '../../lib/roundOverShown';
import { trackAction, trackOverlay } from '../../lib/analytics';
import { useWidgetBoard } from '../../lib/widgetBoardPage';
import { noteSearchText } from '../../lib/parcelNote';
import { parcelMatchesSearch } from '../../lib/parcelView';
import { peekAiCardLikely, peekAiCardWords } from '../../lib/peekAi';
import { usePeekAiLikelyShown } from '../../lib/peekAiLikelyShown';
import type { Translate } from '../../lib/messages';
import { pickupPoint } from '../../lib/pickupPoint';
import { shopReason, useShopLine } from '../../lib/shopShown';
import { shopStopped, useShopStoppedShown } from '../../lib/shopStopped';
import { ShopCardLine } from '../../components/ShopStoppedNotice';
import { fromShop, type FromShop } from '../../lib/shops';
import { isFinal } from '../../lib/stages';
import { maskedNumber } from '../links';
import { asParcelOrder, changeDeviceOrder, forgetAllDeviceOrders, forgetDeviceOrder, useDeviceOrders, type DeviceOrder } from '../deviceOrders';
import { deviceNoteFilesOf, useAllDeviceNoteFiles, type DeviceNoteFile } from '../noteFiles';
import { useMedia, useNow } from '../parcel/hooks';
import { parcelDetail, parcelFreshness, parcelHeadline, parcelStage } from '../parcel/summary';
import { frozenOnTheWay, hasUnopenedNews, strandedParcels, useRecents, type RecentParcel } from '../recents';
import { openParcelLink, parcelLinkPath } from '../route';
import { usePeekSession } from '../session';
import { downloadDeviceExport } from './deviceExport';
import { MoveSheet } from './MoveSheet';
import { deviceListDown, deviceListReadAt, forgetDeviceParcels, leadParcel, onDeviceListDown, watchDeviceParcels } from './deviceList';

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
 * The shop a card names under its name, as an account's parcel's card does: the one the device keeps for the parcel,
 * read against the name the card shows; and, for its owner, "Updates stopped" after it while only the phone's reads of
 * the shop follow the parcel and they stopped.
 */
function useCardShop(recent: RecentParcel, archived = false) {
  const { t } = useI18n();
  const line = useShopLine(recent.id, useParcelTitle(recent), fromShop(recent.shop), t);
  const stopped = archived ? null : shopStopped(recent.snapshot.parcel);
  useShopStoppedShown(recent.id, 'card', stopped);
  return { ...line, stopped: stopped && t('parcel.shopStopped') };
}

/**
 * A modified click opens the link the browser's way, in a new tab or window. Any other opens the page out of the card.
 * A card that names its shop counts the open, as an account's does.
 */
function openOnClick(id: string, shop: FromShop | null = null) {
  return (event: MouseEvent<HTMLElement>) => {
    if (shop) trackAction('shop-line-open', undefined, undefined, shopReason(shop));
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    openParcelLink(id, { from: event.currentTarget });
  };
}

/** The list's cards, for what moves when one of its parcels has arrived. */
const DOOR_CARDS: CardList = { card: '[data-parcel-link]', id: 'data-parcel-link', name: '.door-nextup__name, strong', large: '.door-nextup', blocks: '.door-device__list > li' };

/**
 * A card of the list, with the parcel's route small at its end once a scan has a place. `arrived` marks one whose
 * parcel has just been delivered; `archived`, one found by a search though archived.
 */
function DeviceParcel({ recent, arrived = false, archived = false }: { recent: RecentParcel; arrived?: boolean; archived?: boolean }) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const { parcel } = recent.snapshot;
  useRoundOverShown(parcel.id, parcelRoundOver(parcel));
  const carrier = carrierInfo(displayedCarrierId(parcel), locale);
  const stale = frozenOnTheWay(recent);
  const estimate = stale ? null : listedDeliveryEstimate(parcel);
  const when = estimate ? localizedExpectedDay(parcel.expectedDeliveryFrom, estimate, t, languageTag, undefined, use24HourTime) : localizedParcelCompletionDate(parcel, languageTag, t);
  const title = useParcelTitle(recent);
  const shop = useCardShop(recent, archived);
  const { placed, route } = useParcelRoute(parcel, languageTag);
  const news = useNewUpdate(recent);
  // Peek AI's own estimate, as on the account's cards: under the carrier's date, or in its place.
  const peekAi = useParcelPeekAi(parcel);
  const peekAiWords = peekAi && !stale ? peekAiCardWords(peekAi, estimate, { t, languageTag, use24HourTime }) : null;
  usePeekAiLikelyShown(parcel.id, !!peekAi && !!peekAiWords && peekAiCardLikely(peekAi, { t, languageTag, use24HourTime }) !== null);
  return <a className={`door-parcel${placed ? ' door-parcel--route' : ''}`} style={carrierBrand(carrier).style} href={parcelLinkPath(recent.id)} data-parcel-link={recent.id} data-arrived={arrived ? '' : undefined} onClick={openOnClick(recent.id, shop.shop)}>
    {placed && <CardRoute route={route} />}
    <span className="door-parcel__top">{news.said}<CarrierMark carrier={carrier} />{peekAiWords
      ? <span className="door-parcel__dates">{when && <span className="door-parcel__when">{when}</span>}<PeekAiPhrase words={peekAiWords} /></span>
      : when && <span className="door-parcel__when">{when}</span>}</span>
    <strong><CardName recent={recent} title={title} /></strong>
    <CardNoteMatch recent={recent} />
    <ShopCardLine line={shop.line} stopped={shop.stopped} />
    <span className="door-parcel__state">{news.dot}{parcelStatusLabel(parcel, t, locale, languageTag)}{stale && ` · ${t('link.frozen.label')}`}{archived && ` · ${t('app.archived')}`}</span>
  </a>;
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
function LeadParcel({ recent, arrived = false }: { recent: RecentParcel; arrived?: boolean }) {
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
  // A parcel waiting to be collected says where.
  const detail = parcelDetail(parcel, wording) ?? (stage === 'ready_for_pickup' ? pickupPoint(parcel.pickupPoint)?.name : null);
  const mood = pipMood(stage ?? undefined);
  const news = useNewUpdate(recent);
  const peekAi = useParcelPeekAi(parcel);
  const estimate = parcelDeliveryEstimate(parcel, now);
  const peekAiWords = peekAi && !frozenOnTheWay(recent) ? peekAiCardWords(peekAi, estimate, { t, languageTag, use24HourTime, now }) : null;
  usePeekAiLikelyShown(parcel.id, !!peekAi && !!peekAiWords && peekAiCardLikely(peekAi, { t, languageTag, use24HourTime, now }) !== null);
  return <a className="door-nextup" style={carrierBrand(carrier).style} href={parcelLinkPath(recent.id)} data-parcel-link={recent.id} data-arrived={arrived ? '' : undefined} onClick={openOnClick(recent.id, shop.shop)}>
    <span className="door-nextup__map" aria-hidden="true">
      {route && <WorldMap route={route} mode={defaultMode(route, stage ?? undefined)} time={time} look="tint" labels="ends" context={false}
        live={!stage || !isFinal(stage)} pip={mood && { mood, ceiling: LEAD_CEILING, floor: beside ? undefined : LEAD_FLOOR }} languageTag={languageTag}
        insets={beside ? LEAD_INSETS.beside : LEAD_INSETS.under} className="door-nextup__canvas" />}
    </span>
    <span className="door-nextup__top">
      {news.said}
      <CarrierMark carrier={carrier} />
      <span className="door-nextup__fresh">{freshness.dot && <i aria-hidden="true" />}{freshness.label}</span>
    </span>
    <span className="door-nextup__text">
      <span className="door-nextup__name"><CardName recent={recent} title={title} /></span>
      <ShopCardLine line={shop.line} stopped={shop.stopped} />
      <strong>{news.dot}{parcelHeadline(parcel, t, languageTag, now)}</strong>
      {detail && <span className="door-nextup__detail">{detail}</span>}
      {peekAiWords && <PeekAiPhrase words={peekAiWords} className="door-nextup__ai" />}
    </span>
    {/* The headline already says how far the parcel is. */}
    <div className="door-nextup__progress" aria-hidden="true"><ProgressTrack stage={stage} /></div>
  </a>;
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

/** Whether an order answers a search: its name or its note. */
function orderFound(order: DeviceOrder, query: string): boolean {
  return searchRanges(order.name, query).length > 0 || searchRanges(order.note ?? '', query).length > 0;
}

/** An order's page, open out of its card. */
interface OpenDeviceOrder { id: string; origin: CardOrigin | null; forNumber: boolean }

/** The orders kept on this device, on the cards an account's orders have and in their order: each opens its page. */
function DeviceOrders({ orders, onOpen, className = '' }: {
  orders: readonly DeviceOrder[];
  onOpen: (page: OpenDeviceOrder) => void;
  className?: string;
}) {
  if (!orders.length) return null;
  return <ul className={`door-device__list door-orders ${className}`.trim()}>
    {listedOrders(orders.map(asParcelOrder)).map((order) => <li key={order.id}>
      <OrderCard door order={order} onOpen={(_, card, forNumber) => onOpen({ id: order.id, origin: captureCardOrigin(card), forNumber })} />
    </li>)}
  </ul>;
}

/** The parcels archived on this device, folded away at the end of the list. */
function ArchivedParcels({ archived }: { archived: RecentParcel[] }) {
  const { t } = useI18n();
  // Opening it is counted as opening the account's archived parcels is.
  return <details className="door-archived" onToggle={(event) => { if (event.currentTarget.open) trackAction('archive-open'); }}>
    <summary>
      <Icon name="archive" /><span>{t('app.archived')}</span>
      <span className="door-archived__count">{archived.length}</span>
      <Icon name="chevron" className="door-archived__chevron" />
    </summary>
    <ul className="door-archived__list">
      {archived.map((recent) => <li key={recent.id}><DeviceParcel recent={recent} /></li>)}
    </ul>
  </details>;
}

/**
 * "On this device": the parcels this browser looked up or opened, each in its
 * carrier's colours with its route. The one that matters now leads the list
 * on a card of its own, the orders still waiting for a tracking number follow
 * the parcels, and the archived ones wait folded at its end. A longer list can
 * be searched, archived parcels included, and any downloads as a file. They
 * live in the browser only; forgetting them all also forgets, on the server,
 * the lookups this device made.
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
  const { t, locale } = useI18n();
  const { account } = usePeekSession();
  const recents = useRecents();
  const orders = useDeviceOrders();
  // The order whose page is open: it is renamed, noted and removed in this browser.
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
  const [moving, setMoving] = useState(false);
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
  const searchable = recents.length + orders.length >= SEARCH_FROM;
  const searched = searching && searchable && query.trim();
  const matches = searched ? recents.filter((recent) => found(recent, noteFiles, query, t, locale)) : null;
  const orderMatches = searched ? orders.filter((order) => orderFound(order, query)) : null;
  const watching = listed && !covered;
  useEffect(() => watching ? watchDeviceParcels(() => list.current) : undefined, [watching]);
  useEffect(() => { if (asking) question.current?.focus(); }, [asking]);
  // A parcel delivered since the list was last shown says so where its card stands, before the list is led by another.
  const cards = useRef<HTMLUListElement>(null);
  const parcels = useMemo(() => active.map((recent) => ({ ...recent.snapshot.parcel, id: recent.id })), [active]);
  // The Widgets Board's widget lists a visitor's parcels still updated, under the names this device gave them; an
  // account's list writes its own.
  const board = useMemo(() => active.filter((recent) => !recent.frozen)
    .map((recent) => ({ ...recent.snapshot.parcel, id: recent.id, label: recent.name || recent.snapshot.parcel.label })), [active]);
  useWidgetBoard(account === 'visitor' ? board : null, true);
  const delivered = useDeliveredHold(parcels, watching && !asking && !matches, cards, DOOR_CARDS, ON_THE_WAY.device);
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
  const shown = new Map(delivered.arranged.map((parcel) => [parcel.id, parcel]));
  const led = leadParcel(active.map((recent) => ({ ...recent, snapshot: { ...recent.snapshot, parcel: shown.get(recent.id) ?? recent.snapshot.parcel } })));
  const lead = active.find((recent) => recent.id === led?.id) ?? null;
  const arrived = (recent: RecentParcel) => delivered.arrived({ ...recent.snapshot.parcel, id: recent.id });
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
    {/* A search lists what it found in the list's order, archived parcels said so, and no card leads. */}
    {matches && (matches.length || orderMatches?.length
      ? <ListSearch.Provider value={query}><ul className="door-device__list door-device__found" hidden={!matches.length}>
        {matches.map((recent) => <li key={recent.id}><DeviceParcel recent={recent} archived={!!recent.archivedAt} /></li>)}
      </ul></ListSearch.Provider>
      : <p className="door-message">{t('view.noResultsTitle')}</p>)}
    {orderMatches && <DeviceOrders orders={orderMatches} onOpen={openOrderPage} className="door-device__found" />}
    <ul ref={cards} className="door-device__list" hidden={!active.length || !!matches}>
      {lead && <li key={lead.id} className="door-device__lead"><LeadParcel recent={lead} arrived={arrived(lead)} /></li>}
      {active.filter((recent) => recent !== lead).map((recent) => <li key={recent.id}><DeviceParcel recent={recent} arrived={arrived(recent)} /></li>)}
    </ul>
    {!matches && <DeviceOrders orders={orders} onOpen={openOrderPage} />}
    {archived.length > 0 && !matches && <ArchivedParcels archived={archived} />}
    <p className="door-aside">
      {t('door.recents.kept')}
      {account !== 'signed-in' && kept && <>{' '}<button type="button" className="door-link" onClick={onSignIn}>{t('door.recents.signIn')}</button></>}
      {movable && <>{account !== 'signed-in' ? <span aria-hidden="true"> · </span> : ' '}<button type="button" className="door-link" onClick={() => { trackAction('parcels-move', 'started'); setMoving(true); }}>{t('door.recents.move')}</button></>}
    </p>
    {moving && <MoveSheet recents={recents} orders={orders} onClose={() => setMoving(false)} />}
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
      onRemove={() => {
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
  </section>;
}
