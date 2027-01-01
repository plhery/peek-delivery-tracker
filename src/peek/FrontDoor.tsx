import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react';
import { AddWays } from '../components/AddWays';
import { AndroidTestBanner } from '../components/AndroidTest';
import { useShopLinkReadingWith } from '../components/shopLink/shopLinkReading';
import { Icon } from '../components/Icon';
import { GuestSettings } from '../components/GuestSettings';
import { PeekLockup } from '../components/PeekMark';
import { useI18n } from '../i18n';
import { trackAction, trackScreen } from '../lib/analytics';
import { readCarrierHandoff, takeCarrierHandoff } from '../lib/carrierHandoff';
import { DOOR_FIELD_ID } from '../lib/carrierHandoffConfig';
import { DOOR_BOOTSTRAP } from '../lib/doorWaitConfig';
import { landingLoads } from '../lib/inPlace';
import { takeAppShortcut } from '../lib/appShortcutLaunch';
import { clearSharedParcelInput, readSharedParcel } from '../lib/shareTarget';
import { carrierBrand } from '../lib/carrierBrand';
import { catalogCode } from '../lib/catalogCode';
import { pasteClipboard } from '../lib/clipboard';
import { sentences } from '../lib/format';
import { whenIdle } from '../lib/idle';
import { focusClickedButton } from '../lib/modal';
import { openingWorks } from '../lib/openingTimes';
import { useTabTitle } from '../lib/tabTitle';
import { runsInstalled } from '../lib/webStore';
import { useSite } from '../SiteContext';
import type { CarrierId } from '../types';
import { AppJourney } from './landing/AppDoor';
import { CarrierRibbon } from './landing/CarrierRibbon';
import { seen as countShown } from './landing/counts';
import { LandingIcon } from './landing/glyphs';
import { HeroPills } from './landing/HeroPills';
import { HeroPip } from './landing/HeroPip';
import { Landing } from './landing/Landing';
import { LandingFooter } from './landing/Who';
import { followInPlace } from './landing/links';
import { SAMPLE_COUNT, SampleLine, SampleText } from './landing/Sample';
import { useLive, useReducedMotion } from './landing/useLive';
import { useSampleLoop } from './landing/useSampleLoop';
import { isParcelLinkId, sampleStory, startSample, type ParcelLinkView, type ParcelLookup } from './links';
import { deviceCode } from './lookup/deviceCode';
import { afterDoor, doorCode } from './lookup/doorCode';
import { DoorIcon } from './lookup/DoorNote';
import { DoorShopLink } from './lookup/DoorShopLink';
import { doorWaits, endDoorWait, startDoorWait, useDoorWaits } from './lookup/doorWait';
import { countdown } from './lookup/resting';
import { DOOR_STOPS, doorStops } from './lookup/stops';
import { useLookup, type Relinking } from './lookup/useLookup';
import { LookupVerification } from './lookup/LookupVerification';
import { canVerifyLookup, LookupVerificationError, watchLookupProof } from './lookup/verification';
import { deviceOrderFor, forgetDeviceOrder, keepDeviceOrder, useDeviceOrders, type DeviceOrder } from './deviceOrders';
import { askedAdd, onAskedAdd, takeAskedAdd } from './askedAdd';
import { clearPendingAdd, rememberPendingAdd } from './pendingAdd';
import { cleanParcelName, MAX_NAME_LENGTH, noteParcel, recentFor, recentsRoom, renameParcel, shopParcel, useRecents } from './recents';
import { usePeekSession } from './session';
import { linkNames, takeTrackLink, type TrackLink } from './trackAddress';
import { TrackLinkApp } from './TrackLinkApp';
import { UnlockSheet, type UnlockReason } from './Unlock';

const subscribeToHydration = () => () => undefined;
const subscribeToDisplay = (notify: () => void) => {
  const query = window.matchMedia?.('(display-mode: standalone)');
  query?.addEventListener?.('change', notify);
  return () => query?.removeEventListener?.('change', notify);
};

/**
 * An order's number the device already follows: its parcel opens with no lookup, and takes the order's name and shop,
 * and its note when it has none, as the parcel of a lookup does (`PeekRoot`). The order goes.
 */
function foldOrder(orderId: string, parcelId: string): void {
  const ordered = deviceOrderFor(orderId);
  if (!ordered || !recentFor(parcelId)) return;
  forgetDeviceOrder(ordered.id);
  renameParcel(parcelId, ordered.name);
  shopParcel(parcelId, ordered.shop);
  if (ordered.note && !recentFor(parcelId)?.note) noteParcel(parcelId, ordered.note);
  trackAction('order-number', 'success');
}

/** What the door hands over the moment a lookup answers. */
export interface TrackedParcel {
  id: string;
  /** The owner key, given this once. */
  key: string;
  carrier: CarrierId;
  response: ParcelLinkView;
  /** The device's order this lookup adds the number of: the parcel takes its name and note. */
  order?: string;
}

/** Words that can name an order: one line, short enough for a name, and not a link. */
function orderName(text: string): string | null {
  const typed = text.trim();
  if (!typed || /[\r\n]/.test(typed) || [...typed].length > MAX_NAME_LENGTH || /:\/\/|^www\./i.test(typed)) return null;
  return cleanParcelName(typed);
}

/**
 * The front door, and the landing it opens: one field that takes a number, a
 * link or a pasted message, recognises the carrier, asks for what is missing,
 * and opens the parcel's own page. Right under it stand the parcels this
 * device already looked up. A first visit gets the whole first screen: the
 * field shows what it takes until someone touches it, the ways Peek adds
 * parcels by itself stand under it, and Pip opens a sample parcel. Below, more
 * sections answer what a visitor asks next.
 *
 * The installed app opens as the iPad and Mac apps do, without the site's pitch: a first visit gets the sample parcel's
 * journey across the window under the question and its field (`AppJourney`), and parcels on the device get their list.
 */
export function FrontDoor({ onTracked, onSample, onSignIn, covered = false }: {
  onTracked: (tracked: TrackedParcel) => void;
  /** Pip's box is open: the sample parcel shows over the door. */
  onSample: (sample: ParcelLinkView) => void;
  onSignIn: () => void;
  /** A parcel's page lies over the door, which waits under it as it was left. */
  covered?: boolean;
}) {
  const { t, locale } = useI18n();
  const { account, email, openDeliveries, signInWith } = usePeekSession();
  const { source } = useSite();
  // Someone signed in reads the landing at its own address: the way back to their deliveries stands where signing in does.
  const mine = account === 'signed-in' && openDeliveries;
  const initial = email?.trim().charAt(0).toUpperCase();
  const recents = useRecents();
  const orders = useDeviceOrders();
  // With parcels or orders on this device the first screen is theirs: the field, then the list.
  const firstVisit = recents.length === 0 && orders.length === 0;
  // Their list, with its routes, is code a first visit comes without.
  const deviceList = deviceCode.useCode(!firstVisit);
  // The buttons wait for the page to be live; what was typed into the field before that stays.
  const ready = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  // The installed app, known once the page is live: until then its stylesheet shows only the name (AppDoor.css).
  const app = useSyncExternalStore(subscribeToDisplay, runsInstalled, () => false);
  const poster = app && firstVisit;
  const header = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  // What reads the field, the carrier catalog with it, is fetched once the page is live: until it is here the door
  // stands as the server drew it: Paste waits, and what is tracked is looked up then.
  const fetched = doorCode.useCode(true);
  const works = ready ? fetched : undefined;
  // A parcel's page that hands its number back for its carrier to be chosen names its link, which the choice moves.
  const relinking = useRef<Relinking | null>(null);
  // The order whose number the field is for, from its card's Add tracking number, until the lookup answers.
  const [orderId, setOrderId] = useState<string | null>(null);
  const filling = orderId ? orders.find((order) => order.id === orderId) ?? null : null;
  const filled = useRef<string | null>(null);
  useEffect(() => { filled.current = filling?.id ?? null; });
  // The number a link to it put in the field (`/track#<number>`), offered to the app on a phone; its first lookup is counted.
  const [linked, setLinked] = useState<string | null>(null);
  const fromLink = useRef<TrackLink | null>(null);
  /** Counts what became of a link to a number, and whether the number stood in the address. */
  const countLink = useCallback((name: string) => {
    if (fromLink.current) trackAction(name, undefined, 'door', ...fromLink.current.address ? ['address'] as const : []);
  }, []);
  const lookup = useLookup(works, useCallback(({ id, key, view }: ParcelLookup) => {
    countLink('track-link-add');
    fromLink.current = null;
    onTracked({ id, key, carrier: view.parcel.carrier, response: view, ...(filled.current ? { order: filled.current } : {}) });
  }, [onTracked, countLink]), relinking,
  useCallback((id: string) => { if (filled.current) foldOrder(filled.current, id); }, []));
  const { state, found: surveyed, retryIn, send } = lookup;
  // What signing in unlocks is asked here, over the door, and what was typed waits for the deliveries' add sheet.
  const [unlock, setUnlock] = useState<UnlockReason | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const signInWithText = useCallback(() => {
    // An empty field takes along nothing, nor what was typed before an earlier way in was given up. The field itself
    // is read: until the door's code is here, what is typed stands nowhere else.
    if (!rememberPendingAdd(field.current?.value ?? state.text, { step: true })) clearPendingAdd();
    onSignIn();
  }, [onSignIn, state.text]);
  const unlockFor = useCallback((reason: UnlockReason) => {
    if (signInWith) setUnlock(reason);
    else signInWithText();
  }, [signInWith, signInWithText]);
  const form = useRef<HTMLFormElement>(null);
  const pasting = useRef(false);
  // How the field's text last came, for the lookup to read it so once what reads the field is here.
  const came = useRef<'typing' | 'paste'>('typing');
  // The text is to be looked up as soon as it can be read: a carrier's page handed it over, or it was tracked before then.
  const pending = useDoorWaits();
  const [picking, setPicking] = useState(false);
  // The number waits for the browser's check, long enough to say so.
  const [verifying, setVerifying] = useState(false);
  // Each carrier chosen, in the picker or by a parcel's page, leads to the field it asks for (below).
  const [led, setLed] = useState(0);
  const hero = useRef<HTMLElement>(null);
  const live = useLive(hero);
  const still = useReducedMotion();
  // The field shows itself until someone touches it, and never again.
  const [touched, setTouched] = useState(false);
  const [unboxing, setUnboxing] = useState(false);
  // The sample is read while the box opens, so its page opens with it.
  const sample = useRef<Promise<ParcelLinkView> | null>(null);
  const touch = useCallback(() => setTouched(true), []);
  // A shop's tracking-page link names its parcel through the shop's platform, as in Add: the number it names, or the
  // link its carrier tracks by, goes in the field as if pasted, with its carrier. One that names none yet says so, in
  // place of "no tracking number".
  const shopLink = useShopLinkReadingWith(state.settled, Boolean(surveyed.match || surveyed.order) || surveyed.several.length > 0, undefined,
    (filled, carrier) => {
      if (carrier) send({ type: 'hint', carrier });
      if (field.current) field.current.value = filled;
      touch();
      send({ type: 'edit', text: filled, via: 'paste' });
    }, works?.shopLinkReader ?? null);
  const found = shopLink.applies && surveyed.nothing ? { ...surveyed, nothing: false } : surveyed;
  // Waiting for the shop is the account's: the link goes to the deliveries' Add, after signing in for a visitor.
  const waitForShop = () => {
    rememberPendingAdd(state.text, { step: true });
    if (mine) mine();
    else onSignIn();
  };
  const written = Boolean(state.text.trim());
  // Words without a number can be kept as an order, while the device has room for one.
  const keepable = found.nothing && !filling ? orderName(state.text) : null;
  const keepOrder = keepable && recentsRoom() > 0 ? () => {
    const kept = keepDeviceOrder(keepable);
    trackAction('order-add', kept ? 'success' : 'error');
    if (!kept) return;
    if (field.current) field.current.value = '';
    send({ type: 'edit', text: '', via: 'typing' });
    field.current?.focus();
  } : undefined;
  const beat = useSampleLoop(SAMPLE_COUNT, Boolean(works) && firstVisit && !app && !touched && !written && !unboxing && !still && live && !covered);
  // What reads numbers is fetched once the landing is idle, so a lookup does not wait for it; on a first visit, the
  // sample's story too, so Pip's box opens on it. Both after the door's own code.
  useEffect(() => whenIdle(() => {
    void afterDoor(catalogCode.load).catch(() => undefined);
    if (firstVisit) void afterDoor(sampleStory).catch(() => undefined);
  }), [firstVisit]);

  // While a saved sign-in is still being looked for, or a parcel's page lies over the door, nobody is looking at it.
  useEffect(() => {
    if (account !== 'checking' && !covered) trackScreen('front-door', account === 'signed-in' ? 'account' : 'anonymous');
  }, [account, covered]);
  // How long the field took to work is measured for some openings.
  useEffect(() => { if (works && account !== 'checking' && !covered) openingWorks('front'); }, [works, account, covered]);
  // A wait drawn before the page was live is counted then, by where its number was tracked: a page's box, or here.
  useEffect(() => {
    if (account !== 'checking' && !covered && doorWaits()) trackAction('door-wait', undefined, readCarrierHandoff() ? 'page' : 'door');
  }, [account, covered]);
  // The installed app's first screen is counted once a page load, as it shows (`app-door-view`).
  useEffect(() => {
    if (poster && account !== 'checking' && !covered) countShown('app-door', () => trackAction('app-door-view'));
  }, [poster, account, covered]);

  // Each notice or question that stops the door is counted once as it appears, never with what the field holds.
  // A failed browser check says why in one word.
  const stops = doorStops(state, found).join(' ');
  const failedCheck = state.trouble?.kind === 'verification' ? state.trouble.reason : undefined;
  const counted = useRef<string[]>([]);
  useEffect(() => {
    const shown = stops ? stops.split(' ') : [];
    for (const stop of shown) {
      if (counted.current.includes(stop)) continue;
      if (stop === DOOR_STOPS.verification && failedCheck) trackAction(stop, undefined, undefined, failedCheck);
      else trackAction(stop);
    }
    counted.current = shown;
  }, [stops, failedCheck]);

  // The tab asks the page's question, in the reader's language. Whatever follows the landing is the app again;
  // a page over the door names the tab itself.
  useTabTitle(covered ? null : `${t('app.title')} — ${sentences(t('peek.title'), t('preview.landing.tagline'))}`, `${t('app.title')} — ${t('app.tagline')}`);

  // The browser's check is the longest wait of a first lookup: it starts as the page comes alive for someone already in
  // the field, or whose number a carrier's page hands over, rather than once what reads the field is here.
  useEffect(() => {
    if (document.activeElement === field.current || field.current?.value || (account !== 'checking' && !covered && readCarrierHandoff())) {
      touch();
    }
  }, [account, covered, touch]);

  // A page whose field opened the landing in its place brought no document, whose script behind the field shows what was
  // handed over (`DOOR_BOOTSTRAP`): the door does it as it is first drawn.
  useLayoutEffect(() => {
    const handed = account === 'checking' || covered ? null : readCarrierHandoff();
    if (!handed || handed.pick || !field.current || field.current.value) return;
    field.current.value = handed.text;
    startDoorWait(handed.text);
  }, [account, covered]);

  // The field is the browser's own until what reads it is here: what was typed meanwhile is read once, and looked up if
  // it was tracked. What a carrier's page handed over stands in it too (`DOOR_BOOTSTRAP`), and is taken below.
  useEffect(() => {
    const typed = field.current?.value;
    if (!works || !typed || typed === readCarrierHandoff()?.text) return;
    touch();
    send({ type: 'edit', text: typed, via: doorWaits() ? 'sent' : came.current });
  }, [works, send, touch]);

  // The wait gives way to the lookup, which draws its own, or to what the visitor has to settle first.
  useEffect(() => {
    if (pending && works && (state.text ? state.job || state.intent === 'none' : !field.current?.value)) endDoorWait();
  }, [pending, works, state]);

  // One line fits a number; the field grows for a pasted link or message.
  useLayoutEffect(() => {
    const input = field.current;
    if (!input) return;
    input.style.height = '';
    input.style.height = `${input.scrollHeight}px`;
  }, [state.text]);

  /** Puts a text in the field as if it had been pasted there, or sent from a page's box. */
  const put = useCallback((text: string, via: 'paste' | 'sent' = 'paste') => {
    if (field.current) field.current.value = text;
    came.current = 'paste';
    touch();
    send({ type: 'edit', text, via });
  }, [send, touch]);

  /** The number an order's page was given: the field takes it for the order, and its lookup gives the parcel the order's name. */
  const addNumber = useCallback((order: DeviceOrder, text: string) => {
    setOrderId(order.id);
    // A number the device already follows opens its parcel as the field takes it, before the door is drawn again.
    filled.current = order.id;
    put(text);
    form.current?.scrollIntoView?.({ block: 'center', behavior: still ? 'instant' : 'smooth' });
    field.current?.focus({ preventScroll: true });
  }, [put, still]);

  // A number typed into a carrier's page's box arrives here, never in the address: once the page is live it is
  // put in the field as if pasted, which looks it up, unless something else was typed there meanwhile. Not while a saved sign-in is still being restored: the
  // landing drawn meanwhile gives way to the account's, which takes it. A parcel's page hands its number back for its
  // carrier to be chosen: once the page has left the door, the number waits in the field with the picker open, or
  // with the carrier the page named chosen and its field ready.
  useEffect(() => {
    if (account === 'checking' || covered || !works || landingLoads()) return;
    const handed = takeCarrierHandoff();
    if (!handed) return;
    if (!handed.pick) {
      // The page's carrier is asked first about the number, and alone about one no carrier's shape takes.
      if (handed.carrier && works.isCatalogCarrier(handed.carrier)) send({ type: 'hint', carrier: handed.carrier });
      if (!field.current?.value || field.current.value === handed.text) put(handed.text, 'sent');
      return;
    }
    relinking.current = handed.link && isParcelLinkId(handed.link) ? { id: handed.link, number: works.normalizeTrackingNumber(handed.text) } : null;
    if (field.current) field.current.value = handed.text;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- session storage, which only the live page can read
    touch();
    send({ type: 'edit', text: handed.text, via: 'typing' });
    send({ type: 'pause', text: handed.text });
    send({ type: 'blur' });
    if (handed.carrier && works.isCatalogCarrier(handed.carrier)) {
      send({ type: 'choose', carrier: handed.carrier, completing: relinking.current?.id });
      setLed((count) => count + 1);
    } else setPicking(true);
  }, [account, covered, works, put, send, touch]);

  // Something shared to the installed app opens it here for a visitor: what came is put in the field as if pasted,
  // and a share that brought nothing says so where a failed paste does. Not while a saved sign-in is still being
  // restored: the account's deliveries, which take the share in their add sheet, may be the ones to open.
  useEffect(() => {
    if (account === 'checking' || covered || !works) return;
    let active = true;
    void readSharedParcel().then((received) => {
      if (!active || !received) return;
      touch();
      if ('input' in received) {
        trackAction('parcel-share-received');
        put(received.input.trackingInput);
      } else {
        send({ type: 'pasteFailed', reason: received.failure === 'too-large' ? 'share-too-large' : 'share-failed' });
        field.current?.focus();
      }
    }).finally(() => { if (active) clearSharedParcelInput(); });
    return () => { active = false; };
  }, [account, covered, works, put, send, touch]);

  // The app icon's menu opens Peek here for a visitor, under the same wait: Paste reads the clipboard as the Paste
  // button does, and Add leaves the field ready to type in.
  useEffect(() => {
    if (account === 'checking' || covered || !works) return;
    const shortcut = takeAppShortcut();
    // A browser that can't read the clipboard leaves the reader to paste into the field.
    if (shortcut === 'paste' && typeof navigator.clipboard?.readText === 'function') void paste();
    else if (shortcut) field.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once the door can take it
  }, [account, covered, works]);

  // A link to a number opens Peek here for a visitor, under the same wait: the number goes in the field as if typed,
  // and waits there for the reader to track it. A link is someone else's: it asks no carrier and spends nothing of
  // the visitor's allowance until they do.
  useEffect(() => {
    if (account === 'checking' || covered || !works) return;
    const link = takeTrackLink();
    if (!link) return;
    const { text } = link;
    if (field.current) field.current.value = text;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address, which only the live page can read
    touch();
    send({ type: 'edit', text, via: 'typing' });
    send({ type: 'pause', text });
    fromLink.current = link;
    countLink('track-link-shown');
    setLinked(text);
    // Robots and assistants open these addresses too: how the browser check the field just started ends tells them from people.
    if (link.address && canVerifyLookup()) {
      void watchLookupProof().then((proof) => { if (proof) trackAction('track-link-check', 'success', 'door', 'address'); }, (error: unknown) => {
        const reason = error instanceof LookupVerificationError ? error.reason : 'other';
        if (reason !== 'other') trackAction('track-link-check', 'error', 'door', reason);
      });
    }
  }, [account, covered, works, send, touch, countLink]);

  // An assistant in the browser asked Add to hold a number (devicePageTools.ts), once a parcel's page over the door has
  // closed: the number goes in the field as if typed, under the same wait, and waits there for the reader to track it.
  const asked = useSyncExternalStore(onAskedAdd, askedAdd, () => null);
  useEffect(() => {
    if (!asked || account === 'checking' || covered || !works) return;
    const text = takeAskedAdd();
    if (!text) return;
    if (field.current) field.current.value = text;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- what the browser's agent asked, which only the live page hears
    touch();
    send({ type: 'edit', text, via: 'typing' });
    send({ type: 'pause', text });
    // The number is no link's: what it adds is not counted as one.
    fromLink.current = null;
    form.current?.scrollIntoView?.({ block: 'center', behavior: still ? 'instant' : 'smooth' });
    field.current?.focus({ preventScroll: true });
  }, [asked, account, covered, works, send, touch, still]);

  // Where going on stopped is where the visitor continues: the choice to make or the input to give.
  // Without either, the focus stays where it is; only a focus left nowhere is brought back.
  // A choice in the picker is counted in the drawing it belongs to: the effects of an earlier drawing, run late,
  // see the count they were drawn with and leave the leading to the drawing that has the field.
  const seen = useRef({ halted: state.halted, led });
  useEffect(() => {
    if (seen.current.halted === state.halted && seen.current.led === led) return;
    seen.current = { halted: state.halted, led };
    if (state.trouble && state.trouble.kind !== 'validation') return;
    const within = (selector: string) => form.current?.querySelector<HTMLElement>(selector);
    const asked = found.several.length ? within('.door-numbers input:checked')
      : found.need === 'carrier' ? within('.door-carriers input')
        : found.fields.length && found.match && !found.typo ? within('.door-input input[aria-invalid]') ?? within('.door-input input')
          : null;
    if (asked) asked.focus();
    else if (!form.current?.contains(document.activeElement)) (within('.door-action:not([data-idle]) button:enabled') ?? field.current)?.focus();
  });

  async function paste() {
    touch();
    const pasted = await pasteClipboard();
    if ('text' in pasted) {
      put(pasted.text);
      return;
    }
    send({ type: 'pasteFailed', reason: pasted.failure });
    field.current?.focus();
  }

  function track(event: FormEvent) {
    event.preventDefault();
    const typed = field.current?.value ?? '';
    if (!works) {
      if (!typed.trim()) return field.current?.focus();
      startDoorWait(typed);
      trackAction('door-wait', undefined, 'door');
      // The keyboard leaves the screen to the wait, as it does to a lookup.
      if (pointer === 'touch') field.current?.blur();
      return;
    }
    if (typed !== state.text) send({ type: 'edit', text: typed, via: 'typing' });
    if (fromLink.current && !linkNames(fromLink.current, typed)) fromLink.current = null;
    countLink('track-link-tap');
    send({ type: 'submit' });
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter tracks; a new line in a message takes Shift. The Enter that picks an input method's candidate
    // is not one: Safari sends it after the composition ended, with key code 229.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    form.current?.requestSubmit();
  }

  const opening = state.job?.type === 'lookup';
  const busy = Boolean(state.job);
  // Until the door can tell, what a wait shows is on the page and the stylesheet hides it (`DOOR_WAIT_ATTRIBUTE`).
  const mayWait = opening || pending || !works;
  const unlessWaiting = opening ? '' : ' door-waits';
  const carrier = works?.carrierInfo(found.carrier, locale);
  const named = Boolean(carrier && found.match) && found.source !== 'none' && found.carrier !== 'unknown' && found.carrier !== 'intl-post';
  const number = found.match && works ? works.formatTrackingNumber(found.match.trackingNumber, found.carrier) : '';
  const choosingCarrier = Boolean(found.match) && !found.typo && !found.several.length && found.check.status === 'several';
  const note = Boolean(state.paste) || (state.trouble !== null && state.trouble.kind !== 'validation');
  // Pip keeps the plain moments company; a question or a note takes its place.
  const panel = note || found.nothing || shopLink.applies || found.order || found.pickup || Boolean(found.typo) || found.several.length > 0 || choosingCarrier
    || found.fields.length > 0 || found.account === 'required' || found.account === 'unavailable';
  const pip = !panel && (written || firstVisit);
  const waiting = state.trouble?.kind === 'burst';
  const label = waiting ? t('door.burst.retry', { time: countdown(retryIn) })
    : found.several.length ? t('door.several.track')
      : found.onDevice ? t('link.open')
        : choosingCarrier && carrier && state.carrier !== 'auto' ? t('door.ambiguous.track', { carrier: carrier.name })
          : state.trouble?.kind === 'server' || state.trouble?.kind === 'offline' || state.trouble?.kind === 'unanswered' || state.trouble?.kind === 'verification' ? t('app.tryAgain') : t(filling ? 'order.addNumber' : 'peek.track');
  // On a phone the button stands at the foot of the screen once there is something to track.
  const idle = !written || busy || found.need === 'number' || found.need === 'order' || found.need === 'code' || found.need === 'account';
  const invalid = found.nothing || Boolean(found.typo) || (state.trouble?.kind === 'validation' && !found.fields.length);
  const canPaste = !ready || (typeof navigator !== 'undefined' && typeof navigator.clipboard?.readText === 'function');
  const pasteFirst = firstVisit && !written && canPaste;
  // Pip hops when a carrier answers: the sample's, or the one that knows the number in the field.
  const answered = named ? `${found.carrier}:${found.normalized}` : beat.phase === 'found' ? `sample:${beat.index}` : '';
  const pointer = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches ? 'touch' : 'keys';
  const tone = named && carrier ? {
    ...carrierBrand(carrier).style,
    '--tone': 'light-dark(var(--carrier-ink-light), var(--carrier-ink-dark))',
    '--tone-surface': 'light-dark(var(--carrier-surface-light), var(--carrier-surface-dark))',
  } as CSSProperties : undefined;

  // The sample opens as Pip's box does, without the box: its story is read as the door idles.
  const openSample = () => {
    setUnboxing(true);
    startSample(locale).then(onSample, () => setUnboxing(false));
  };

  return <div className="door" style={tone} data-view={firstVisit ? 'first' : 'device'} data-app={app || undefined} data-engaged={written || undefined}
    onClickCapture={focusClickedButton}>
    <header ref={header} className="door-header">
      <PeekLockup />
      <div className="door-header__actions">
        {!app && <a className="door-github" href={source} target="_blank" rel="noopener noreferrer"><LandingIcon name="github" />GitHub</a>}
        {account !== 'signed-in' && <GuestSettings className="door-settings" />}
        {mine
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- followed in place: the app itself answers at `/`
          ? <a className="door-signin door-mine" href="/" onClick={(event) => followInPlace(event, () => mine())}>
            <span className="door-mine__avatar" aria-hidden="true">{initial || <Icon name="account" />}</span>{t('landing.mine')}
          </a>
          : <button type="button" className="door-signin" disabled={!ready} onClick={signInWithText}>{t('arrival.signInTitle')}</button>}
      </div>
    </header>
    {!poster && <AndroidTestBanner />}
    <main>
      <section ref={hero} className="door-hero" aria-labelledby="door-title" data-resting={(ready && !live) || undefined}>
        {opening && named && <div className="door-wash" aria-hidden="true" />}
        <div ref={body} className="door-body">
          {firstVisit && !app && <HeroPills />}
          <h1 id="door-title">{t('peek.title')}</h1>
          {firstVisit && <p className="door-lead">{t(app ? 'native.pasteLead' : 'landing.lead')}</p>}
          <form ref={form} className="door-form" noValidate onSubmit={track}>
            {filling && <p id="door-for-order" className="door-for-order">
              <Icon name="hourglass" />
              <span className="door-for-order__text"><strong>{filling.name}</strong> · {t('order.addNumber')}</span>
              <button type="button" className="door-for-order__cancel" aria-label={t('common.cancel')} onClick={() => setOrderId(null)}><Icon name="close" /></button>
            </p>}
            <div className="door-entry">
              <div className="door-field" data-invalid={invalid || undefined}>
                <label htmlFor={DOOR_FIELD_ID} className="sr-only">{t('add.tracking')}</label>
                <span className="door-field__input" hidden={opening}><textarea ref={field} id={DOOR_FIELD_ID} rows={1} placeholder={t('add.trackingPlaceholder')}
                  data-number={works?.looksLikeNumber(state.text) || undefined} readOnly={busy}
                  autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="go"
                  aria-describedby={[filling && 'door-for-order', invalid && 'door-message'].filter(Boolean).join(' ') || undefined} aria-invalid={invalid ? true : undefined}
                  onFocus={touch}
                  onPaste={() => {
                    pasting.current = true;
                    // A paste may come in several inputs, one for each line; the next keystroke is no part of it.
                    setTimeout(() => { pasting.current = false; });
                  }}
                  onInput={(event) => {
                    touch();
                    endDoorWait();
                    came.current = pasting.current ? 'paste' : 'typing';
                    send({ type: 'edit', text: event.currentTarget.value, via: came.current });
                  }}
                  onBlur={() => send({ type: 'blur' })}
                  onKeyDown={onKeyDown} />
                  {/* Browsers cut a long placeholder off mid-letter in a multi-line field; this one ends in an ellipsis. */}
                  <span className="door-field__placeholder" aria-hidden="true">{t('add.trackingPlaceholder')}</span>
                  {firstVisit && !written && !app && <SampleText beat={beat} />}
                </span>
                {/* Right behind the field, so that a number handed over stands in it as it is first painted. */}
                {!ready && <script dangerouslySetInnerHTML={{ __html: DOOR_BOOTSTRAP }} />}
                {opening && <span className="door-field__number">{number}</span>}
                {mayWait && <span className={`door-field__check${unlessWaiting}`}><Icon name="check" /></span>}
                {!written && canPaste && <button type="button" className="door-paste" disabled={!works} data-press={beat.phase === 'paste' || undefined}
                  onClick={() => void paste()}><DoorIcon name="clipboard" />{t('add.paste')}</button>}
              </div>
              <div className="door-action" data-idle={idle || undefined} data-paste={pasteFirst || undefined}>
                <button type="submit" className={`button ${waiting ? 'button--secondary' : 'button--primary'}`} disabled={busy || waiting || pending}>{label}</button>
                {/* A phone's first visit has one button for both: it pastes, and what was pasted is tracked. It stands where Track will. */}
                {pasteFirst && <button type="button" className="button button--primary door-action__paste" disabled={!works} onClick={() => void paste()}>
                  <DoorIcon name="clipboard" />{t('landing.pasteAndTrack')}
                </button>}
              </div>
            </div>
            {/* The carrier's line has its place from the start, so neither a sample nor an answer moves what is below. */}
            <div className="door-says">
              {firstVisit && !written && !app && <SampleLine beat={beat} />}
              {/* An empty field's feedback is this box with nothing said, which the server draws too. */}
              {works ? <works.LookupFeedback lookup={found === surveyed ? lookup : { ...lookup, found }} verifying={verifying} pointer={pointer} onUnlock={unlockFor}
                onPickCarrier={() => setPicking(true)} onSuggestion={put} onKeepOrder={keepOrder} />
                : <div className="door-feedback"><div className="door-said" aria-live="polite" aria-busy={false} /></div>}
              {shopLink.applies && <DoorShopLink reading={shopLink.reading} signedIn={Boolean(mine)} onWait={waitForShop} />}
              {/* A check that passes after its notice looks the number up by itself, unless the visitor is at something else. */}
              <LookupVerification active={touched} onWait={setVerifying} onLate={() => { if (!covered && !unlock && !picking) send({ type: 'checked' }); }} />
            </div>
          </form>
          <p className="sr-only" role="status">{mayWait && <span className={unlessWaiting.trim() || undefined}>{t('door.opening')}</span>}</p>
          {linked && written && !app && !opening && <TrackLinkApp className="door-app" text={state.text.trim()} />}
          {/* A guest's Add: the other ways, which the server draws with the landing, counted there as its parts are. */}
          {account !== 'signed-in' && !opening && <AddWays className="door-ways" landing={firstVisit && !app} signedIn={false} onOpen={signInWithText} />}
          {pip && !poster && <HeroPip label={named && carrier ? { carrier, number } : undefined} sample={firstVisit && !written && !pending} happy={beat.phase === 'found'}
            hop={answered} named={!covered} onOpening={() => { setUnboxing(true); sample.current = startSample(locale); }}
            onOpen={() => void sample.current?.then(onSample)} />}
          {mayWait && <div className={`door-skeleton${unlessWaiting}`} aria-hidden="true"><span /><span /><span /></div>}
          {deviceList && <deviceList.DeviceParcels onSignIn={signInWithText} onForgotten={() => field.current?.focus()} onAddNumber={addNumber} covered={covered} />}
        </div>
        {poster && <AppJourney header={header} body={body} paused={written || unboxing || covered} onOpen={openSample} />}
        {(firstVisit || !app) && <CarrierRibbon />}
      </section>
      {!app && <Landing onSignIn={signInWithText} />}
    </main>
    {!app && <LandingFooter />}
    {unlock && signInWith && <UnlockSheet reason={unlock} methods={signInWith} before={() => rememberPendingAdd(state.text)}
      onClose={() => { clearPendingAdd(); setUnlock(null); }} />}
    {picking && found.match && works && <works.CarrierPickerSheet
      selected={state.carrier}
      auto={{
        description: found.check.status === 'asking' ? t('add.checkingServices')
          : found.check.status === 'found' ? t('add.recognized', { carrier: works.carrierInfo(found.check.carrier, locale).name })
            : works.shapeCarrier(found.match) ? t('picker.auto.detected', { carrier: works.carrierInfo(found.match.carrier, locale).name })
              : t('door.picker.auto'),
        recommended: true,
        busy: found.check.status === 'asking',
      }}
      sections={works.carrierChoiceSections({
        detection: found.match,
        check: found.check,
        // The carriers of the parcels on this device stand in for "used before".
        used: works.usedCarrierIds(recents.map((recent) => ({ carrier: recent.carrier, createdAt: recent.lastSeenAt })), (id) => works.carrierInfo(id).capabilities.selectable),
        t,
      })}
      tags={works.carrierChoiceTags(found.check, t)}
      onSelect={(choice) => {
        send({ type: 'choose', carrier: choice });
        setPicking(false);
        // A carrier that asks for something leads straight to its field.
        setLed((count) => count + 1);
      }}
      onClose={() => setPicking(false)}
    />}
  </div>;
}
