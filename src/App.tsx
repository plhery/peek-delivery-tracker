import { trackAction, trackScreen } from './lib/analytics';
import { focusClickedButton } from './lib/modal';
import { glideNextListChange } from './lib/listGlide';
import { ON_THE_WAY, useDeliveredHold } from './lib/deliveredHold';
import { DELIVERY_CARDS } from './lib/deliveredMove';
import { takeResumedScreen, type ResumedScreen } from './lib/pwaUpdates';
import { REFRESH_MESSAGES, refreshOutcome, userErrorMessage } from './lib/userMessages';
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ParcelAddedBurst } from './components/ParcelAddedBurst';
import { AccountMenu } from './components/AccountMenu';
import { AppFoot } from './components/AppFoot';
import { NotificationPrompt } from './components/NotificationPrompt';
import { AppNavigation, type AppTab } from './components/AppNavigation';
import { ParcelCard } from './components/ParcelCard';
import { ListSearch } from './components/SearchMark';
import { createFriendsClient } from './lib/friends';
import { captureCardOrigin, type CardOrigin } from './lib/cardTransition';
import { Icon, ParcelIllustration } from './components/Icon';
import { PeekLockup, PeekMark } from './components/PeekMark';
import { ParcelViewControls } from './components/ParcelViewControls';
import { PullToRefresh } from './components/PullToRefresh';
import { ToastMark } from './components/ToastMark';
import { ToastRegion } from './components/ToastRegion';
import { useRefreshAnimation } from './lib/useRefreshAnimation';
import {
  type MessageKey,
  useI18n,
} from './i18n';
import type { ApiAuth } from './lib/apiClient';
import type { SignInMethods } from './peek/session';
import {
  isActiveParcel,
  nextPriorityParcel,
  parcelAttention,
  prioritizeActiveParcels,
  type ParcelAttention,
} from './lib/parcelPriority';
import { attentionNotice } from './lib/cardFlag';
import { useMarkNewUpdatesChoice, useSeenWhileOpen } from './lib/newUpdate';
import { useShowPeekAiChoice } from './lib/peekAi';
import {
  DEFAULT_PARCEL_SORT,
  parcelComparator,
  sortPastParcels,
  viewParcels,
  type ParcelSort,
  type ParcelStatusFilter,
} from './lib/parcelView';
import { viewOrders, viewShopWaits, type OrderViewOptions } from './lib/orderView';
import {
  clearSharedParcelInput,
  readSharedParcel,
  type ShareFailure,
  type SharedParcel,
} from './lib/shareTarget';
import { takePendingAdd } from './peek/pendingAdd';
import { linkNames, takeTrackLink, type TrackLink } from './peek/trackAddress';
import type { AppShortcut } from './lib/appShortcut';
import { takeAppShortcut } from './lib/appShortcutLaunch';
import { useWidgetBoard } from './lib/widgetBoardPage';
import { openingShown, openingWorks } from './lib/openingTimes';
import { listedSource, usePageTools } from './lib/pageTools';
import { currentStage, isDelivered } from './lib/stages';
import { shopPageUrl } from './lib/shopWaitsApi';
import { loadNotificationPreferences, saveShownUnits, useNotificationPreferences } from './store/notificationPreferences';
import { useParcels } from './store/ParcelsContext';
import { MaintenanceStrip } from './components/MaintenanceStrip';
import { onKeepOutcome, type KeepOutcome } from './peek/pending';
import { CheckFailedError, type CarrierId, type ParcelWithEvents } from './types';
import { usePassportNews } from './components/passport/news';
import { ShopWaitCards, shopWaitName } from './components/shopLink/ShopWaitCards';
import { ShopWaitPage } from './components/shopLink/ShopWaitPage';
import { useShopWaits } from './components/shopLink/useShopWaits';
import { OrderCards } from './components/orders/OrderCards';
import { usePageStep } from './lib/pageStep';
import { useTappedParcels } from './lib/notificationTap';
import { useParcelOrders } from './components/orders/useParcelOrders';
import { keepOrder } from './lib/parcelOrdersApi';
import type { ApiParcelOrder, ApiShopWait } from './generated/apiContract';
import { NewStampLine } from './components/passport/NewStampLine';
import { ShopStoppedBanners } from './components/ShopStoppedNotice';
import { accountScreensCode } from './accountCode';

const DETAIL_HISTORY_KEY = 'parcelPostDetail';
/** Whether the step before a parcel's page is another parcel's. */
const OVER_PARCEL_KEY = 'parcelPostOverParcel';

/** Something just archived, which the undo toast brings back. */
type UndoItem = { kind: 'parcel'; parcel: ParcelWithEvents } | { kind: 'order'; order: ApiParcelOrder };
const undoId = (item: UndoItem) => item.kind === 'parcel' ? item.parcel.id : item.order.id;
const PARCEL_VIEW_CONTROLS_ID = 'parcel-view-controls';

/** How keeping a parcel from its link ended, as the deliveries say it. */
const KEEP_MESSAGES = {
  kept: 'link.kept',
  already: 'link.already.title',
  quota: 'linkapp.full',
  unavailable: 'link.gone.title',
  failed: 'add.failed',
} as const satisfies Record<KeepOutcome['outcome'], MessageKey>;
/** The same, for someone who signed in to be emailed and now is. */
const KEEP_EMAIL_MESSAGES: Partial<Record<KeepOutcome['outcome'], MessageKey>> = {
  kept: 'link.keptEmail',
  already: 'link.alreadyEmail',
};

/** The parcel an address or a notification names: by its own id, or by that of a leg it took in. */
const parcelNamed = (parcels: readonly ParcelWithEvents[], id: string) =>
  parcels.find((parcel) => parcel.id === id || parcel.originalParcelId === id || parcel.mergedParcel?.id === id);

/** Why something shared to the installed app did not come through, as the add sheet says it. */
const SHARE_FAILURE_MESSAGES = {
  'too-large': 'add.shareTooLarge',
  failed: 'add.shareFailed',
} as const satisfies Record<ShareFailure, MessageKey>;

export default function App({
  accountEmail,
  onSignOut,
  onExportAccount,
  onDeleteAccount,
  apiAuth,
  signIn,
  onExitDemo,
  onOpenLanding,
}: {
  accountEmail?: string;
  onSignOut?: () => Promise<void>;
  onExportAccount?: () => Promise<void>;
  onDeleteAccount?: (confirmation: string) => Promise<void>;
  apiAuth?: ApiAuth;
  /** The ways to sign in again, for what in Settings needs a recent sign-in. */
  signIn?: SignInMethods;
  onExitDemo?: () => void;
  /** Shows the landing: at its own address for an account, at `/` for the demo of a visitor. */
  onOpenLanding?: () => void;
} = {}) {
  const { locale, languageTag, t, use24HourTime, distanceUnit } = useI18n();
  const {
    parcels,
    loading,
    refreshing,
    error,
    authenticationRequired,
    usingCachedData,
    down,
    readAt,
    mode,
    addParcel,
    renameParcel,
    saveParcelNote,
    removeEmailNote,
    answerSameParcel,
    addParcelFile,
    removeParcelFile,
    changeParcelCarrier,
    setParcelNotificationsMuted,
    setParcelEmailMuted,
    markParcelSeen,
    removeParcel,
    restoreParcel,
    markParcelDelivered,
    deleteParcel,
    refresh,
    refreshParcel,
    retryLoad,
    resetDemoData,
    currentParcels,
  } = useParcels();
  const shopWaits = useShopWaits(mode, apiAuth, () => void refresh());
  const parcelOrders = useParcelOrders(mode, apiAuth);
  // The order or the wait for a shop whose page is open, out of its card.
  const [cardPage, openCardPage, closeCardPage] = usePageStep<
    { kind: 'order'; id: string; origin: CardOrigin | null; forNumber: boolean } | { kind: 'wait'; id: string; origin: CardOrigin | null }>();
  const openOrder = cardPage?.kind === 'order'
    ? parcelOrders.orders.find((order) => order.id === cardPage.id) ?? parcelOrders.archived.find((order) => order.id === cardPage.id) ?? null : null;
  const openWait = cardPage?.kind === 'wait' ? shopWaits.waits.find((wait) => wait.id === cardPage.id) ?? null : null;
  // A page whose order became a parcel, or whose shop shipped, closes: the list shows what took its place.
  const cardPageGone = Boolean(cardPage) && !openOrder && !openWait;
  // Each page counts as a screen of its own: what is done on it is counted there.
  const awaitedPage = openOrder ? 'order' : openWait ? 'shop-wait' : null;
  useEffect(() => {
    if (cardPageGone) closeCardPage();
  }, [cardPageGone, closeCardPage]);
  // The order Add gives its number to, with what its page's field held: Add has something to ask about it first.
  const [numberFor, setNumberFor] = useState<{ order: ApiParcelOrder; text: string } | null>(null);
  // What the passport earned that this device has not shown: a line on the delivered card and a dot on the tab. An
  // account's passport counts once its list was read without an error, not while a first read that failed shows none.
  const passportLoaded = !loading && !error && (mode !== 'api' || readAt !== null);
  const passportNews = usePassportNews(parcels, mode === 'api' && apiAuth ? apiAuth.userId : 'guest', !passportLoaded);
  // The Widgets Board's widget lists the account's parcels as the server last gave them; the demo's never reach it.
  useWidgetBoard(mode === 'api' && passportLoaded ? parcels : null);
  // What was shared to the installed app, handed to the add sheet it opens.
  const [shared, setShared] = useState<SharedParcel | null>(null);
  const [adding, setAdding] = useState(false);
  // The add sheet opened from the app icon's "Paste tracking number" pastes as it opens.
  const [pasteOnOpen, setPasteOnOpen] = useState(false);
  // The add sheet a link to a number opened, until it has closed: the parcel it adds is counted.
  const fromLink = useRef<TrackLink | null>(null);
  useEffect(() => { if (!adding) fromLink.current = null; }, [adding]);
  const closeAdd = () => {
    setAdding(false);
    setShared(null);
    setNumberFor(null);
    setPasteOnOpen(false);
  };
  // Settings asked to open on a page: Add's Emails or ChatGPT.
  const [settingsAt, setSettingsAt] = useState<{ page: 'inbox' | 'assistants'; at: number }>();
  const appShortcut = useRef<AppShortcut | null>(null);
  const trackLink = useRef<TrackLink | null | undefined>(undefined);
  const [parcelBurst, setParcelBurst] = useState<string | null>(null);
  const finishParcelBurst = useCallback(() => setParcelBurst(null), []);
  // What was just archived, a parcel or an order: the toast offers to bring it back.
  const [undoItem, setUndoItem] = useState<UndoItem | null>(null);
  const [undoing, setUndoing] = useState(false);
  const [undoError, setUndoError] = useState<string | null>(null);
  // Working notices report a refresh in progress and stay until it ends.
  const [refreshNotice, setRefreshNotice] = useState<{ text: string; mark: 'pending' | 'success'; working?: boolean } | null>(null);
  const { icon: refreshIcon, busy: refreshAnimating, run: animateRefresh } = useRefreshAnimation();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ParcelStatusFilter>('all');
  const [carrierFilter, setCarrierFilter] = useState<CarrierId | ''>('');
  const [sort, setSort] = useState<ParcelSort>(DEFAULT_PARCEL_SORT);
  const [viewControlsOpen, setViewControlsOpen] = useState(false);
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const filtersToggle = useRef<HTMLButtonElement>(null);
  const searchShell = useRef<HTMLDivElement>(null);
  // Search and the filters fold shut before they go, and the list rises with them. A narrowed list keeps its chips.
  function closeViewControls() {
    const closed = () => { setViewControlsOpen(false); setAdvancedFiltersOpen(false); };
    const shell = searchShell.current;
    if (!shell?.animate || hasCustomView || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { closed(); return; }
    if (shell.dataset.leaving) return;
    shell.dataset.leaving = 'true';
    const { height, marginBottom } = getComputedStyle(shell);
    void shell.animate([{ height, marginBottom, opacity: 1 }, { height: '0px', marginBottom: '0px', opacity: 0 }],
      { duration: 220, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }).finished.catch(() => undefined).then(closed);
  }
  // Each button opens its part; the last one closed folds the whole panel.
  function toggleSearch() {
    if (!viewControlsOpen) setViewControlsOpen(true);
    else if (advancedFiltersOpen) setViewControlsOpen(false);
    else closeViewControls();
  }
  function toggleFilters() {
    if (!advancedFiltersOpen) { trackAction('filters-open'); setAdvancedFiltersOpen(true); }
    else if (viewControlsOpen) setAdvancedFiltersOpen(false);
    else closeViewControls();
  }
  const deliveriesPage = useRef<HTMLDivElement>(null);
  const [viewNow, setViewNow] = useState(() => Date.now());
  const [openParcelId, setOpenParcelId] = useState<string | null>(null);
  const [detailOrigin, setDetailOrigin] = useState<CardOrigin | null>(null);
  const [tab, setTab] = useState<AppTab>('deliveries');
  const scrollPositions = useRef({ deliveries: 0, passport: 0, friends: 0 });

  useEffect(() => {
    trackScreen(adding ? 'add-parcel' : openParcelId ? 'parcel' : awaitedPage ?? tab, mode === 'demo' ? 'demo' : 'account');
  }, [adding, openParcelId, awaitedPage, tab, mode]);
  useEffect(() => {
    if (!query.trim()) return;
    const timer = setTimeout(() => trackAction('search'), 800);
    return () => clearTimeout(timer);
  }, [query]);

  const friendsClient = useMemo(() => createFriendsClient(mode === 'demo', apiAuth), [mode, apiAuth]);

  // An account's notification preferences are read once per sign-in: a parcel's alerts
  // and the email offer show them without asking again. Settings reads them when it opens.
  useEffect(() => {
    if (mode === 'api' && apiAuth) void loadNotificationPreferences(apiAuth, { once: true }).catch(() => undefined);
  }, [mode, apiAuth]);

  // The delivery email writes a time and a distance as the app does, on the clock of where the reader is: the app last
  // opened tells the account how, and its time zone once that changed.
  const preferences = useNotificationPreferences(mode === 'api' ? apiAuth : undefined);
  useEffect(() => {
    if (mode !== 'api' || !apiAuth || !preferences) return;
    const tell = () => {
      if (document.visibilityState === 'visible') void saveShownUnits({ clock: use24HourTime ? '24' : '12', distance: distanceUnit }, apiAuth).catch(() => undefined);
    };
    tell();
    // Whoever comes back to the page may be in another time zone since.
    document.addEventListener('visibilitychange', tell);
    return () => document.removeEventListener('visibilitychange', tell);
  }, [mode, apiAuth, preferences, use24HourTime, distanceUnit]);

  // The account's choices to mark new updates and to show Peek AI reach this browser with that read, not when Settings
  // opens, and one made here that the account has not taken goes to it then.
  useMarkNewUpdatesChoice(mode === 'api' ? apiAuth : undefined);
  useShowPeekAiChoice(mode === 'api' ? apiAuth : undefined);

  // A share opens the add sheet: filled in with what came, or saying why nothing did. So does what a visitor typed at
  // the door before signing in to follow it, and a link to a number (`/track#<number>`), which waits there to be added.
  // The app icon's menu opens it too, to type a number or with the clipboard's.
  const userId = apiAuth?.userId;
  useEffect(() => {
    let active = true;
    // Kept for a second run of this effect, as in development: the address no longer names them then.
    appShortcut.current ??= takeAppShortcut();
    if (trackLink.current === undefined) trackLink.current = takeTrackLink();
    const shortcut = appShortcut.current;
    const linked = trackLink.current;
    void readSharedParcel().then((received) => {
      if (!active) return;
      if (received && 'input' in received) trackAction('parcel-share-received');
      const waiting = received ? null : takePendingAdd(userId);
      const link = received || (waiting && linked && linkNames(linked, waiting)) ? null : linked;
      // Another number in each: the field takes both, the link's first, and Add offers the two.
      const given = [link?.text, waiting].filter(Boolean).join('\n');
      const opened = received ?? (given ? { input: { label: '', trackingInput: given } } : null);
      if (link) {
        trackAction('track-link-shown', undefined, 'add', ...link.address ? ['address'] as const : []);
        fromLink.current = link;
      }
      if (opened) {
        setShared(opened);
        setAdding(true);
      } else if (shortcut) {
        setPasteOnOpen(shortcut === 'paste');
        setAdding(true);
      }
    }).finally(() => clearSharedParcelInput());
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!undoItem || undoing || undoError) return;
    const timeout = window.setTimeout(() => setUndoItem(null), 7_000);
    return () => window.clearTimeout(timeout);
  }, [undoItem, undoing, undoError]);

  useEffect(() => {
    if (!refreshNotice || refreshNotice.working) return;
    const timeout = window.setTimeout(() => setRefreshNotice(null), 4_000);
    return () => window.clearTimeout(timeout);
  }, [refreshNotice]);

  // A parcel kept from its link joins the list: say how that ended, once.
  const [keptParcelId, setKeptParcelId] = useState<string | null>(null);
  useEffect(() => onKeepOutcome(({ outcome, packageId, email }) => {
    if (outcome === 'kept' && packageId) setKeptParcelId(packageId);
    // The parcel was in the account already: open it, unless the address already does.
    if (outcome === 'already' && packageId && new URLSearchParams(window.location.search).get('parcel') !== packageId) {
      window.history.pushState(window.history.state, '', `?parcel=${encodeURIComponent(packageId)}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    setRefreshNotice({
      mark: outcome === 'kept' || outcome === 'already' ? 'success' : 'pending',
      text: t((email && KEEP_EMAIL_MESSAGES[outcome]) || KEEP_MESSAGES[outcome]),
    });
  }), [t]);
  // The kept parcel's card celebrates once the list has it.
  if (keptParcelId && parcels.some((parcel) => parcel.id === keptParcelId)) {
    setKeptParcelId(null);
    setParcelBurst(keptParcelId);
  }

  useEffect(() => {
    const interval = window.setInterval(() => setViewNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useLayoutEffect(() => {
    const onPopState = () => {
      setDetailOrigin(null);
      const params = new URLSearchParams(window.location.search);
      setOpenParcelId(params.get('parcel'));
      setTab(params.get('view') === 'friends' ? 'friends' : params.get('view') === 'passport' ? 'passport' : 'deliveries');
    };
    onPopState();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function switchTab(next: AppTab) {
    if (next === tab) return;
    scrollPositions.current[tab] = window.scrollY;
    const url = new URL(window.location.href);
    url.searchParams.delete('friend');
    if (next !== 'deliveries') url.searchParams.set('view', next);
    else url.searchParams.delete('view');
    window.history.pushState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    setTab(next);
    requestAnimationFrame(() => window.scrollTo({ top: scrollPositions.current[next], behavior: 'instant' }));
  }

  function openParcelDetail(packageId: string, source?: HTMLElement) {
    setDetailOrigin(captureCardOrigin(source));
    const url = new URL(window.location.href);
    url.searchParams.set('parcel', packageId);
    const currentState = typeof window.history.state === 'object' && window.history.state
      ? window.history.state
      : {};
    window.history.pushState(
      { ...currentState, [DETAIL_HISTORY_KEY]: packageId, [OVER_PARCEL_KEY]: openParcelId !== null },
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
    setOpenParcelId(packageId);
  }

  function closeParcelDetail(stepBack = true) {
    setDetailOrigin(null);
    if (stepBack && window.history.state?.[DETAIL_HISTORY_KEY] === openParcelId) {
      setOpenParcelId(null);
      window.history.back();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('parcel');
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
    setOpenParcelId(null);
  }

  const openParcel = useMemo(() => openParcelId === null ? null : parcelNamed(parcels, openParcelId) ?? null, [parcels, openParcelId]);
  // A tap on a notification opens its parcel over whatever is open here, a sheet with something typed included.
  useTappedParcels(mode === 'api' ? {
    lists: (id) => parcelNamed(currentParcels(), id) !== undefined,
    open: (id) => { if (!openParcel || parcelNamed(currentParcels(), id)?.id !== openParcel.id) openParcelDetail(id); },
  } : null);
  // A parcel whose page is open may leave the list in another window or on another device: the page closes, and a line
  // says why. A parcel deleted here closes its page itself, and an address that never showed one says nothing.
  const shownParcel = useRef<{ address: string; id: string } | null>(null);
  const deletingHere = useRef<string | null>(null);
  const leaveMissingParcel = useEffectEvent(() => {
    // Back on the page of another parcel, "this parcel" would be that one: the deliveries show instead.
    closeParcelDetail(!window.history.state?.[OVER_PARCEL_KEY]);
    setRefreshNotice({ mark: 'pending', text: t('native.parcelMissing') });
  });
  useEffect(() => {
    if (openParcel && openParcelId) {
      shownParcel.current = { address: openParcelId, id: openParcel.id };
      return;
    }
    const shown = shownParcel.current;
    shownParcel.current = null;
    if (shown && shown.address === openParcelId && shown.id !== deletingHere.current) leaveMissingParcel();
  }, [openParcel, openParcelId]);
  // An agent in the browser, such as Gemini in Chrome, reads the list and opens a parcel's page, or Add filled in with a
  // number, which the reader then adds or not (pageTools.ts). Add opens again with a new number.
  const [addSheet, setAddSheet] = useState(0);
  // The number an assistant gave is no link's: what it adds is not counted as one.
  useEffect(() => { if (addSheet) fromLink.current = null; }, [addSheet]);
  usePageTools(listedSource({ mode, readAt, retryLoad, currentParcels }, {
    open: (id) => {
      closeAdd();
      if (openParcelId !== id) openParcelDetail(id);
    },
    add: (text) => {
      if (openParcelId) closeParcelDetail();
      setNumberFor(null);
      setPasteOnOpen(false);
      setShared({ input: { label: '', trackingInput: text } });
      setAddSheet((count) => count + 1);
      setAdding(true);
    },
  }));
  // What opens over the deliveries comes once they are drawn, or at once when it is asked for first; until it is here,
  // what was asked for waits, and opens when it comes.
  const screens = accountScreensCode.useCode(!loading || adding || Boolean(openParcelId) || tab !== 'deliveries' || Boolean(cardPage));
  // How long the deliveries took is measured for some openings: until they stood, and until a card opens at once.
  useEffect(() => { if (mode === 'api' && !loading) openingShown('list'); }, [mode, loading]);
  useEffect(() => { if (mode === 'api' && !loading && screens) openingWorks('list'); }, [mode, loading, screens]);
  // Opening a parcel clears its mark for new updates, whether or not the mark is shown.
  useSeenWhileOpen(openParcel, markParcelSeen);

  // An update reload comes back to the same place: the address reopens the tab
  // and parcel, and the saved screen restores both scroll positions before the
  // first paint, without entrance motion.
  const resumed = useRef<ResumedScreen | null | undefined>(undefined);
  const parcelOpen = Boolean(openParcel && screens);
  useLayoutEffect(() => {
    if (loading) return;
    if (resumed.current === undefined) {
      const screen = resumed.current = takeResumedScreen();
      if (screen) {
        const root = document.documentElement;
        root.dataset.resumed = '';
        window.scrollTo({ top: screen.top, behavior: 'instant' });
        window.setTimeout(() => { delete root.dataset.resumed; }, 1_000);
      }
    }
    const screen = resumed.current;
    const detail = parcelOpen && screen?.detailTop ? document.querySelector<HTMLElement>('.detail') : null;
    if (detail && screen) {
      detail.scrollTop = screen.detailTop;
      screen.detailTop = 0;
    }
  }, [loading, parcelOpen]);

  const searched = query.trim().length > 0;
  const filtered = statusFilter !== 'all' || carrierFilter !== '' || sort !== DEFAULT_PARCEL_SORT;
  const hasCustomView = searched || filtered;
  // A browser opens and closes the archive by itself on a press: each view starts with it as that view wants it.
  const archiveShelf = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (archiveShelf.current) archiveShelf.current.open = hasCustomView || archiveOpen;
  }, [hasCustomView, archiveOpen]);
  // A parcel delivered since the list was last shown keeps its place until its card leaves for the past deliveries,
  // even one delivered while the list was out of view, but for the demo's.
  const delivered = useDeliveredHold(parcels, tab === 'deliveries' && !loading && !openParcel && !adding && !hasCustomView, deliveriesPage,
    DELIVERY_CARDS, mode === 'demo' ? undefined : ON_THE_WAY.deliveries);
  const listed = delivered.arranged;
  const visibleParcels = useMemo(
    () => viewParcels(listed, {
      query,
      status: statusFilter,
      carrier: carrierFilter || undefined,
      sort,
      now: viewNow,
      locale,
    }),
    [listed, query, statusFilter, carrierFilter, sort, viewNow, locale],
  );
  // The orders without a tracking number and the waits for a shop to ship are searched and filtered as the parcels are.
  // The search and the filters stand with the parcels: with none, every order shows.
  const orderView: OrderViewOptions = parcels.length
    ? { query, status: statusFilter, carrier: carrierFilter || undefined } : { query: '', status: 'all' };
  const visibleOrders = viewOrders(parcelOrders.orders, orderView);
  const shownWaits = (waits: readonly ApiShopWait[]) => viewShopWaits(waits, orderView, (wait) => shopWaitName(wait, t));
  const visibleWaits = shownWaits(shopWaits.waits);
  const visibleArchivedOrders = viewOrders(parcelOrders.archived, orderView);
  const visibleCount = visibleParcels.length + visibleOrders.length + visibleWaits.length + visibleArchivedOrders.length;
  const availableCarriers = useMemo(
    () => [...new Set(parcels.map((parcel) => parcel.carrier))]
      .sort((first, second) => first.localeCompare(second)),
    [parcels],
  );

  const activeParcels = useMemo(
    () => visibleParcels.filter(isActiveParcel),
    [visibleParcels],
  );
  const nextParcel = useMemo(() => hasCustomView ? null : nextPriorityParcel(listed, viewNow), [listed, viewNow, hasCustomView]);
  const prioritized = useMemo(
    () => prioritizeActiveParcels(activeParcels.filter((parcel) => parcel.id !== nextParcel?.id), viewNow, parcelComparator(sort, viewNow, locale)),
    [activeParcels, nextParcel, sort, viewNow, locale],
  );
  const deliveredParcels = useMemo(
    () => sortPastParcels(visibleParcels.filter((p) => !p.archivedAt && isDelivered(p.events))),
    [visibleParcels],
  );
  const returnedParcels = useMemo(
    () => sortPastParcels(visibleParcels.filter(
      (parcel) => !parcel.archivedAt && currentStage(parcel.events, parcel.returnHeld) === 'returned',
    )),
    [visibleParcels],
  );
  const archivedParcels = useMemo(
    () => sortPastParcels(
      visibleParcels.filter((parcel) => Boolean(parcel.archivedAt)),
    ),
    [visibleParcels],
  );
  const settingsPostcode = mode === 'api' ? preferences?.deliveryPostcode ?? null : null;

  // The other cards glide into place when a parcel leaves or returns.
  async function changeList(change: () => Promise<void>) {
    const stopGlide = glideNextListChange(deliveriesPage.current);
    try {
      await change();
    } catch (reason) {
      stopGlide();
      throw reason;
    }
  }

  // The toast no longer offers to bring back what was restored or deleted.
  const forgetUndo = (id: string) => setUndoItem((current) => current && undoId(current) === id ? null : current);

  async function handleArchive(parcel: ParcelWithEvents) {
    await changeList(() => removeParcel(parcel.id));
    if (openParcel?.id === parcel.id) closeParcelDetail();
    setUndoError(null);
    setUndoing(false);
    setUndoItem({ kind: 'parcel', parcel });
  }

  async function handleDelete(parcel: ParcelWithEvents) {
    deletingHere.current = parcel.id;
    try {
      await changeList(() => deleteParcel(parcel.id));
      if (openParcel?.id === parcel.id) closeParcelDetail();
    } finally {
      deletingHere.current = null;
    }
    forgetUndo(parcel.id);
    setRefreshNotice({ mark: 'success', text: t('app.deletedToast', {
      name: parcel.label || t('common.parcel'),
    }) });
  }

  // An order is archived, restored and deleted as a parcel is, from its card or its page, which closes.
  const orderPageOpen = (order: ApiParcelOrder) => cardPage?.kind === 'order' && cardPage.id === order.id;
  async function archiveOrder(order: ApiParcelOrder) {
    await changeList(() => parcelOrders.archive(order.id));
    if (orderPageOpen(order)) closeCardPage();
    setUndoError(null);
    setUndoing(false);
    setUndoItem({ kind: 'order', order });
  }

  async function restoreOrder(order: ApiParcelOrder) {
    await changeList(() => parcelOrders.restore(order.id));
    forgetUndo(order.id);
    if (orderPageOpen(order)) closeCardPage();
  }

  async function deleteOrder(order: ApiParcelOrder) {
    await changeList(() => parcelOrders.remove(order.id));
    if (orderPageOpen(order)) closeCardPage();
    forgetUndo(order.id);
    setRefreshNotice({ mark: 'success', text: t('app.deletedToast', { name: order.label }) });
  }

  function clearView() {
    setQuery('');
    setStatusFilter('all');
    setCarrierFilter('');
    setSort(DEFAULT_PARCEL_SORT);
  }

  async function handleRestore(parcel: ParcelWithEvents) {
    await changeList(() => restoreParcel(parcel.id));
    forgetUndo(parcel.id);
    if (openParcel?.id === parcel.id) closeParcelDetail();
  }

  async function undoArchive() {
    if (!undoItem || undoing) return;
    setUndoing(true);
    setUndoError(null);
    try {
      if (undoItem.kind === 'parcel') await handleRestore(undoItem.parcel);
      else await restoreOrder(undoItem.order);
    } catch (reason) {
      setUndoError(userErrorMessage(reason, t, undoItem.kind === 'parcel' ? 'detail.restoreFailed' : 'order.restoreFailed'));
    } finally {
      setUndoing(false);
    }
  }

  // The pull indicator shows its own result; the button reports through the toast.
  // A parcel's own failed check is said there too; any other failure's reason is in the shared error banner.
  function refreshWithButton() {
    return animateRefresh(async () => {
      setRefreshNotice({ text: t('app.refreshing'), mark: 'pending', working: true });
      let inBanner = false;
      const outcome = await refreshOutcome(refresh().catch((reason) => {
        inBanner = !(reason instanceof CheckFailedError);
        throw reason;
      }));
      setRefreshNotice(outcome === 'failed' && inBanner ? null
        : { text: t(REFRESH_MESSAGES[outcome]), mark: outcome === 'updated' || outcome === 'unchanged' ? 'success' : 'pending' });
    });
  }

  async function resetDemo() {
    await resetDemoData();
    setUndoItem(null); setUndoError(null); setRefreshNotice(null);
    setParcelBurst(null); setOpenParcelId(null); setDetailOrigin(null);
    setQuery(''); setStatusFilter('all'); setCarrierFilter('');
    setViewNow(Date.now());
  }

  // A card held where it stood is flagged for what its parcel needs now, which may be nothing. One just delivered keeps
  // the flag it showed, to let it go as its card turns Delivered.
  const noticeFor = (parcel: ParcelWithEvents, reason: ParcelAttention) => {
    return attentionNotice(parcel, listed === parcels ? reason : parcelAttention(parcel, viewNow), t, languageTag, viewNow);
  };
  const remainingDeliveries = [...prioritized.arrivingToday, ...prioritized.onTheWay];
  // A shop that hasn't shipped yet is still to come, as in the apps.
  /** A parcel that was just added shows in the list, and its card celebrates. */
  function showAdded(id: string) {
    if (!visibleParcels.some((parcel) => parcel.id === id)) clearView();
    setViewControlsOpen(false);
    switchTab('deliveries');
    setParcelBurst(id);
  }

  /** The orders and the waits for a shop just kept show in the list, as a parcel just added does: a wait whose link gave its order, as that order. */
  function showKept(orders: readonly ApiParcelOrder[], waits: readonly ApiShopWait[]) {
    const shown = new Set([...viewOrders([...parcelOrders.orders, ...orders], orderView), ...shownWaits(waits)].map(({ id }) => id));
    if (![...orders.map(({ id }) => id), ...waits.map((wait) => wait.order_id ?? wait.id)].every((id) => shown.has(id))) clearView();
  }

  /**
   * The number an order's page was given: one Add would save as it stands is added at once, and the order becomes its
   * parcel; for anything else Add's sheet opens over the page, with the text. A refusal is thrown for the page to say.
   */
  async function addOrderNumber(order: ApiParcelOrder, text: string) {
    const number = screens?.numberToAdd(text) ?? null;
    if (!number) {
      setNumberFor({ order, text });
      setAdding(true);
      return;
    }
    const parcel = await addParcel({
      ...number, label: order.label, orderId: order.id, carrierFrom: number.carrier === 'unknown' ? 'none' : 'format',
    });
    parcelOrders.taken(order.id);
    closeCardPage();
    showAdded(parcel.id);
  }

  const allArrived = !hasCustomView && listed.length > 0 && shopWaits.waits.length === 0 && parcelOrders.orders.length === 0
    && listed.every((parcel) => isDelivered(parcel.events));
  const openOrderCard = (order: ApiParcelOrder, card: HTMLElement, forNumber: boolean) =>
    openCardPage({ kind: 'order', id: order.id, origin: captureCardOrigin(card), forNumber });
  // The parcels still awaited follow the parcels on their way in the same grid, so that no cell is left empty between
  // them: those a shop has yet to ship, then the orders without a number.
  const onTheWayCards = remainingDeliveries.length > 0 || visibleWaits.length > 0 || visibleOrders.length > 0 ? (
    <div className="parcel-grid">
      {remainingDeliveries.map((parcel) => (
        <ParcelCard
          key={parcel.id}
          parcel={delivered.current(parcel)}
          arrived={delivered.arrived(parcel)}
          onOpen={(p, source) => openParcelDetail(p.id, source)}
          onArchive={handleArchive}
          onDelete={handleDelete}
        />
      ))}
      <ShopWaitCards waits={visibleWaits}
        onOpen={(wait, card) => openCardPage({ kind: 'wait', id: wait.id, origin: captureCardOrigin(card) })} />
      <OrderCards orders={visibleOrders} onOpen={openOrderCard} onArchive={archiveOrder} onDelete={deleteOrder} />
    </div>
  ) : null;
  const nextCard = nextParcel && <div className="delivery-next"><ParcelCard key={nextParcel.id} parcel={delivered.current(nextParcel)} arrived={delivered.arrived(nextParcel)} variant="hero" onOpen={(parcel, source) => openParcelDetail(parcel.id, source)} onArchive={handleArchive} onDelete={handleDelete} /></div>;
  const archivedCount = archivedParcels.length + visibleArchivedOrders.length;

  // The landing opens at its top: the links to it stand at the foot of the list and of Settings.
  const openLanding = onOpenLanding && (() => {
    onOpenLanding();
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  return (
    <div className={`app${tab === 'deliveries' ? ' app--deliveries' : ''}`} onClickCapture={focusClickedButton}>
      <a className="skip-link" href="#main-content">{t('web.skipContent')}</a>
      <header className="app__header">
        <div className="app__masthead">
          <span className="app__brand"><PeekMark size={30} /><PeekLockup /></span>
          <h1 className="app__title">{t(tab === 'deliveries' ? 'native.deliveries' : tab === 'passport' ? 'passport.title' : 'friends.title')}</h1>
          <div className="app__actions">
            <button type="button" className="app__add-button" aria-label={t('app.addParcelAria')} onClick={() => setAdding(true)}><Icon name="plus" /><span>{t('app.addParcel')}</span></button>
            <AccountMenu email={accountEmail} onExport={onExportAccount} onDelete={onDeleteAccount} onSignOut={onSignOut} onExitDemo={onExitDemo} onResetDemo={mode === 'demo' ? resetDemo : undefined} onOpenLanding={openLanding} apiAuth={apiAuth} signIn={signIn} openAt={settingsAt} />
          </div>
          <AppNavigation selected={tab} onSelect={switchTab} dotted={passportNews.unseen.length && tab !== 'passport' ? 'passport' : null} />
        </div>
      </header>
      {mode === 'demo' && <div className="demo-banner"><span>{t('app.demo')}</span>{onExitDemo && <button type="button" onClick={onExitDemo}>{t('native.exitDemo')}<Icon name="close" /></button>}</div>}
      <main className="app__content" id="main-content">
        {/* The server is down for maintenance: the list stays, and comes back up to date by itself. */}
        {down && <MaintenanceStrip notice={down} at={parcels.length > 0 ? readAt : null} />}
        {error && (
          <div className="error-banner" role="alert">
            <strong>
              {authenticationRequired ? t('app.signInNeeded') : t('app.trackingBreak')}
            </strong>
            {!authenticationRequired && <span>{userErrorMessage(new Error(error), t, 'app.loadFailed')}</span>}
            {usingCachedData && <span>{t('app.cachedData')}</span>}
            {authenticationRequired && (
              // Reloading clears the expired client session before authentication restarts.
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a className="error-banner__action" href="/">
                {t('app.signInAgain')}
              </a>
            )}
            {!authenticationRequired && (
              <button
                className="error-banner__action"
                type="button"
                onClick={() => void retryLoad()}
              >
                {t('app.tryAgain')}
              </button>
            )}
          </div>
        )}

        <PullToRefresh hidden={tab !== 'deliveries'} enabled={!loading && !refreshing && !refreshAnimating && !adding && !openParcel} onRefresh={() => refreshOutcome(refresh())}>
        {/* The reader's own list, the one place a search marks its matches and shows a note's words. */}
        <ListSearch.Provider value={searched ? query : ''}>
        <div ref={deliveriesPage} className="deliveries-page">
        <div className="delivery-active" role={activeParcels.length ? 'region' : undefined} aria-labelledby={activeParcels.length ? 'active-parcels-title' : undefined}>
        <div className="delivery-overview">
          {activeParcels.length > 0 && <div className="parcel-section__heading"><h2 id="active-parcels-title">{t('app.onTheWaySection')}</h2><span>{activeParcels.length}</span></div>}
          <div className="delivery-overview__actions">
            {!loading && parcels.length > 0 && <>
              {/* Sorting stands beside the search, never behind it: a dot says the list isn't in its usual order. */}
              <button
                ref={filtersToggle}
                type="button"
                className="icon-button delivery-filters"
                aria-label={t('view.sortFilter')}
                title={t('view.sortFilter')}
                aria-expanded={advancedFiltersOpen}
                aria-controls={PARCEL_VIEW_CONTROLS_ID}
                aria-describedby={filtered ? 'parcel-view-filtered' : undefined}
                onClick={toggleFilters}
              >
                <Icon name="filter" />
                {filtered && <><i className="delivery-overview__dot" aria-hidden="true" /><span className="sr-only" id="parcel-view-filtered">{t('view.customized')}</span></>}
              </button>
              <button
                ref={searchToggle}
                type="button"
                className="icon-button delivery-search"
                aria-label={viewControlsOpen ? t('view.hideSearch') : t('view.search')}
                title={viewControlsOpen ? t('view.hideSearch') : t('view.search')}
                aria-expanded={viewControlsOpen}
                aria-controls={PARCEL_VIEW_CONTROLS_ID}
                aria-describedby={searched ? 'parcel-view-searched' : undefined}
                onClick={toggleSearch}
              >
                <Icon name="search" />
                {searched && <><i className="delivery-overview__dot" aria-hidden="true" /><span className="sr-only" id="parcel-view-searched">{t('view.customized')}</span></>}
              </button>
            </>}
            <button type="button" className="icon-button delivery-refresh" aria-label={refreshing ? t('app.refreshing') : t('app.refresh')} aria-busy={refreshing || refreshAnimating} disabled={refreshing || refreshAnimating} data-refreshing={refreshAnimating || undefined} onClick={() => void refreshWithButton()}><span ref={refreshIcon} className="refresh-glyph"><Icon name="refresh" /></span></button>
          </div>
        </div>
        {/* As on the iPhone, what narrows the list stays in sight as chips once its controls are closed. */}
        {!loading && parcels.length > 0 && (viewControlsOpen || advancedFiltersOpen || hasCustomView) && (
          <div ref={searchShell} className="parcel-view-shell" onKeyDown={(event) => {
            if (event.key !== 'Escape' || event.nativeEvent.isComposing || event.keyCode === 229 || !(viewControlsOpen || advancedFiltersOpen)) return;
            event.preventDefault();
            closeViewControls();
            (viewControlsOpen ? searchToggle : filtersToggle).current?.focus({ preventScroll: true });
          }}>
            <ParcelViewControls
              id={PARCEL_VIEW_CONTROLS_ID}
              query={query}
              status={statusFilter}
              carrier={carrierFilter}
              sort={sort}
              carriers={availableCarriers}
              count={visibleCount}
              searchOpen={viewControlsOpen}
              advancedOpen={advancedFiltersOpen}
              hasCustomView={hasCustomView}
              onQueryChange={setQuery}
              onStatusChange={(value) => { setStatusFilter(value); trackAction('filter-status'); }}
              onCarrierChange={(value) => { setCarrierFilter(value); trackAction('filter-carrier'); }}
              onSortChange={(value) => { setSort(value); trackAction('sort-change'); }}
              onClearAll={clearView}
            />
          </div>
        )}
        {loading && (
          <div className="parcel-grid" role="status" aria-label={t('app.loadingParcels')}>
            <div className="parcel-card parcel-card--skeleton" />
            <div className="parcel-card parcel-card--skeleton" />
          </div>
        )}

        {!loading && !error && !down && parcels.length === 0 && !shopWaits.waits.length && !parcelOrders.orders.length && !parcelOrders.archived.length && (
          <div className="empty-state">
            <ParcelIllustration className="empty-state__parcel" />
            <p className="empty-state__eyebrow">{t('app.emptyEyebrow')}</p>
            <h2>{t('app.emptyTitle')}</h2>
            <p>{t('app.emptyDescription')}</p>
            <button className="button button--primary" type="button" onClick={() => setAdding(true)}><Icon name="plus" />{t('app.addParcel')}</button>
          </div>
        )}

        {!loading && parcels.length > 0 && visibleCount === 0 && (
          <div className="empty-state empty-state--filtered">
            <p className="empty-state__eyebrow">{t('view.search')}</p>
            <h2>{t('view.noResultsTitle')}</h2>
            <p>{t('view.noResultsDescription')}</p>
            <button
              type="button"
              className="button button--secondary"
              onClick={clearView}
            >
              {t('view.clear')}
            </button>
          </div>
        )}

        {!loading && <ShopStoppedBanners parcels={parcels} />}
        {!loading && nextCard}
        {!loading && prioritized.attention.length > 0 && (
          <section className="delivery-attention" aria-labelledby="attention-parcels-title">
            <h2 id="attention-parcels-title" className="sr-only">{t('app.needsAttention')}</h2>
            <div className="parcel-grid">
              {prioritized.attention.map(({ parcel, reason }) => (
                <ParcelCard key={parcel.id} parcel={delivered.current(parcel)} arrived={delivered.arrived(parcel)}
                  notice={noticeFor(delivered.arrived(parcel) ? delivered.was(parcel) : delivered.current(parcel), reason)}
                  onOpen={(p, source) => openParcelDetail(p.id, source)} onArchive={handleArchive} onDelete={handleDelete} />
              ))}
            </div>
          </section>
        )}
        {!loading && onTheWayCards}
        {!loading && !error && allArrived && (
          <div className="delivery-arrived">
            <Icon name="check" />
            <h2>{t('app.allArrived')}</h2>
            <p>{t('app.allArrivedDescription')}</p>
            <button type="button" className="button button--primary" onClick={() => setAdding(true)}>{t('app.trackAnother')}</button>
          </div>
        )}
        </div>
        <div className="parcel-sections">
        {!loading && deliveredParcels.length > 0 && (
          <section
            className="parcel-section parcel-section--past"
            aria-labelledby="past-parcels-title"
          >
            <div className="parcel-section__heading">
              <h2 id="past-parcels-title">{t('app.pastDeliveries')}</h2>
              <span>{deliveredParcels.length}</span>
            </div>
            <div className="parcel-grid">
              {deliveredParcels.map((parcel) => (
                <ParcelCard
                  key={parcel.id}
                  parcel={parcel}
                  onOpen={(p, source) => openParcelDetail(p.id, source)}
                  onArchive={handleArchive}
                  onDelete={handleDelete}
                  footer={<NewStampLine items={passportNews.byParcel.get(parcel.id)} onOpen={() => switchTab('passport')} />}
                />
              ))}
            </div>
          </section>
        )}

        {!loading && returnedParcels.length > 0 && (
          <section
            className="parcel-section parcel-section--past"
            aria-labelledby="returned-parcels-title"
          >
            <div className="parcel-section__heading">
              <h2 id="returned-parcels-title">{t('app.returned')}</h2>
              <span>{returnedParcels.length}</span>
            </div>
            <div className="parcel-grid">
              {returnedParcels.map((parcel) => (
                <ParcelCard
                  key={parcel.id}
                  parcel={parcel}
                  onOpen={(p, source) => openParcelDetail(p.id, source)}
                  onArchive={handleArchive}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </section>
        )}

        {!loading && archivedCount > 0 && (
          <section
            className="parcel-section archived-section"
            aria-labelledby="archived-parcels-title"
          >
            {/* A search or a filter shows the archived parcels it finds; without one, the archive is as the reader left it. */}
            <details ref={archiveShelf} open={hasCustomView || archiveOpen} onToggle={(event) => {
              const { open } = event.currentTarget;
              if (hasCustomView || open === archiveOpen) return;
              setArchiveOpen(open);
              if (open) trackAction('archive-open');
            }}>
              <summary>
                <Icon name="archive" /><span id="archived-parcels-title">{t('app.archived')}</span>
                <span className="archived-section__count">{archivedCount}</span>
                <Icon name="chevron" className="archived-section__chevron" />
              </summary>
              <div className="parcel-grid">
                {archivedParcels.map((parcel) => (
                  <ParcelCard
                    key={parcel.id}
                    parcel={parcel}
                    onOpen={(p, source) => openParcelDetail(p.id, source)}
                    footer={<NewStampLine items={passportNews.byParcel.get(parcel.id)} onOpen={() => switchTab('passport')} />}
                  />
                ))}
                <OrderCards orders={visibleArchivedOrders} onOpen={openOrderCard} />
              </div>
            </details>
          </section>
        )}
        </div>
        </div>
        </ListSearch.Provider>
        {/* The foot ends the deliveries and moves with them when they are pulled. It waits for them: under the
            placeholders it would stand mid-screen, then jump below the fold when they come in. */}
        {openLanding && !loading && <AppFoot onOpenLanding={openLanding} />}
        </PullToRefresh>
        {tab === 'passport' && screens && <screens.Passport news={passportNews} loading={loading} />}
        {tab === 'friends' && screens && <screens.Friends key={apiAuth?.userId ?? 'demo'} client={friendsClient} parcels={parcels} demo={mode === 'demo'} onExitDemo={onExitDemo} />}
      </main>

      {adding && screens && (
        <screens.AddParcelSheet
          key={addSheet}
          apiAuth={apiAuth}
          onAdd={(input) => {
            if (fromLink.current && !linkNames(fromLink.current, input.trackingNumber)) fromLink.current = null;
            return addParcel(input);
          }}
          onClose={closeAdd}
          onAdded={(id) => {
            if (fromLink.current) trackAction('track-link-add', undefined, 'add', ...fromLink.current.address ? ['address'] as const : []);
            fromLink.current = null;
            // The order whose number this was is the parcel now: its card and its page go.
            if (numberFor) {
              parcelOrders.taken(numberFor.order.id);
              closeCardPage();
            }
            showAdded(id);
          }}
          onOpenParcel={(parcelId) => openParcelDetail(parcelId)}
          parcels={parcels}
          settingsPostcode={settingsPostcode}
          initialLabel={shared && 'input' in shared ? shared.input.label : undefined}
          initialTrackingInput={numberFor ? numberFor.text : shared && 'input' in shared ? shared.input.trackingInput : undefined}
          pasteOnOpen={pasteOnOpen}
          shareError={shared && 'failure' in shared ? t(SHARE_FAILURE_MESSAGES[shared.failure]) : undefined}
          order={numberFor?.order}
          onKeepOrder={mode === 'api' && apiAuth && !shared ? async (label) => {
            showKept([await keepOrder(label, apiAuth)], []);
          } : undefined}
          onWaitKept={(kept) => showKept(kept.orders ?? [], kept.shop_waits)}
          onWay={mode === 'api' && apiAuth ? (way) => { closeAdd(); setSettingsAt({ page: way === 'emails' ? 'inbox' : 'assistants', at: Date.now() }); } : undefined}
        />
      )}

      {mode === 'api' && apiAuth && (
        <NotificationPrompt
          key={apiAuth.userId}
          apiAuth={apiAuth}
          eligible={tab === 'deliveries' && parcels.length > 0 && !loading && !error
            && !authenticationRequired && !adding && !openParcel && !cardPage && !parcelBurst
            && !undoItem && !refreshNotice}
        />
      )}

      {parcelBurst && <ParcelAddedBurst key={parcelBurst} parcelId={parcelBurst} onFinished={finishParcelBurst} />}

      {openParcel && screens && (
        <screens.ParcelDetail
          key={openParcel.id}
          onExitDemo={onExitDemo}
          parcel={openParcel}
          openingOrigin={detailOrigin}
          onBack={closeParcelDetail}
          onRename={(p, label) => renameParcel(p.id, label)}
          onSaveNote={(p, note, keepalive) => saveParcelNote(p.id, note, keepalive ? { keepalive } : undefined)}
          onAddNoteFile={(p, file, name, onProgress, signal) => addParcelFile(p.id, file, name, onProgress, signal)}
          onRemoveNoteFile={(p, fileId, keepalive) => removeParcelFile(p.id, fileId, keepalive ? { keepalive } : undefined)}
          onRereadNote={() => retryLoad()}
          onRemoveEmailNote={(p, note) => removeEmailNote(p.id, note)}
          onAnswerSameParcel={mode === 'api' ? (p, answer) => answerSameParcel(p.id, answer) : undefined}
          sameParcel={openParcel.sameParcelAs ? parcels.find((p) => p.id === openParcel.sameParcelAs) : undefined}
          onTrackSuggested={(p, number) => {
            trackAction('parcel-track-suggested');
            closeParcelDetail();
            setShared({ input: { label: p.label, trackingInput: number } });
            setAdding(true);
          }}
          onChangeCarrier={(p, input) => changeParcelCarrier(p.id, input)}
          parcels={parcels}
          settingsPostcode={settingsPostcode}
          apiAuth={apiAuth}
          accountEmail={mode === 'api' ? accountEmail : undefined}
          onSetNotificationsMuted={(p, muted) =>
            setParcelNotificationsMuted(p.id, muted)}
          onSetEmailMuted={mode === 'api' ? (p, muted) => setParcelEmailMuted(p.id, muted) : undefined}
          onRefresh={(p) => refreshParcel(p.id)}
          onRestore={(p) => handleRestore(p)}
          onArchive={(p) => handleArchive(p)}
          onMarkDelivered={(p, delivered) => markParcelDelivered(p.id, delivered)}
          onDelete={(p) => handleDelete(p)}
        />
      )}

      {cardPage?.kind === 'order' && openOrder && screens && (
        <screens.OrderPage
          key={openOrder.id}
          order={openOrder}
          origin={cardPage.origin}
          forNumber={cardPage.forNumber}
          busy={adding}
          onClose={closeCardPage}
          onRename={(label) => parcelOrders.change(openOrder.id, { label })}
          onSaveNote={(note, keepalive) => parcelOrders.change(openOrder.id, { note }, keepalive)}
          onArchive={() => archiveOrder(openOrder)}
          onRestore={() => restoreOrder(openOrder)}
          onDelete={() => deleteOrder(openOrder)}
          onAddNumber={(text) => addOrderNumber(openOrder, text)}
          onOpenParcel={(parcelId) => openParcelDetail(parcelId)}
          shopPage={mode === 'api' && apiAuth && openOrder.shop_page ? () => shopPageUrl({ orderId: openOrder.id }, apiAuth) : undefined}
        />
      )}

      {cardPage?.kind === 'wait' && openWait && (
        <ShopWaitPage
          key={openWait.id}
          wait={openWait}
          origin={cardPage.origin}
          onClose={closeCardPage}
          onRemove={() => {
            void shopWaits.remove(openWait.id);
            closeCardPage();
          }}
        />
      )}

      <ToastRegion>{undoItem ? (
        <div className="undo-toast">
          <ToastMark kind="archive" />
          <span className="undo-toast__message">
            <span>{t('app.archivedToast', { name: undoItem.kind === 'parcel' ? undoItem.parcel.label || t('common.parcel') : undoItem.order.label })}</span>
            {undoError && <small role="alert">{undoError}</small>}
          </span>
          <button type="button" disabled={undoing} onClick={() => void undoArchive()}>
            {undoing ? t('common.restoring') : undoError ? t('common.retry') : t('app.undo')}
          </button>
        </div>
      ) : refreshNotice && (
        <div className="action-toast">
          <ToastMark kind={refreshNotice.mark} />
          <span>{refreshNotice.text}</span>
        </div>
      )}</ToastRegion>
    </div>
  );
}
