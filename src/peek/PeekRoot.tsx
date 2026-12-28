import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { ParcelIllustration } from '../components/Icon';
import { useI18n } from '../i18n';
import { trackAction } from '../lib/analytics';
import { everyCarrierPages } from '../lib/carrierPagesCode';
import { catalogCode } from '../lib/catalogCode';
import { whenIdle } from '../lib/idle';
import { modelContext } from '../lib/modelContext';
import { AlertEveryParcel } from './alertsForAll';
import { deviceOrderFor, forgetDeviceOrder } from './deviceOrders';
import type { TrackedParcel } from './FrontDoor';
import { frontDoorCode } from './frontDoorCode';
import { forgetParcelLink, type ParcelLinkView } from './links';
import { afterDoor } from './lookup/doorCode';
import { catalogParts, parcelCode, parcelStart } from './parcelCode';
import { NoticeToast } from './parcel/Toast';
import { forgetRecent, halfTypedLookups, noteParcel, recentFor, rememberParcel } from './recents';
import { openParcelLink, parcelLinkIdFromPath, parcelLinkPath, useParcelLinkRoute } from './route';
import { SAMPLE_LINK_ID } from './sample';
import { PeekSessionProvider, type PeekSession } from './session';

type ViewTransitions = { startViewTransition?: (update: () => void) => { ready?: Promise<unknown> } | undefined };

/**
 * What someone without an open deliveries app sees: the parcel page at
 * `/p/<id>`, the front door anywhere else. It owns the hand-over between the
 * two: when a lookup answers, the address becomes the parcel's own and the
 * page opens with that answer. The sample parcel is handed over the same way.
 * A page opened from the door lies over it: the door waits underneath, and
 * the page closes back into the card it came from.
 */
export function PeekRoot({ session, serverLinkId = null }: {
  session: PeekSession;
  /** The link id the server rendered the page for. */
  serverLinkId?: string | null;
}) {
  const linkId = useParcelLinkRoute(serverLinkId);
  // A parcel's address fetches the parcel page's code at once, and starts with the page's first part. The door fetches it
  // once it is live, after its own code: by the time a lookup answers, its page is ready.
  const screens = parcelCode.useCode(linkId !== null);
  const [revealed, setRevealed] = useState<{ id: string; view: ParcelLinkView } | null>(null);
  // The reveal belongs to one arrival: coming back to the page later opens it like any link.
  if (revealed && revealed.id !== linkId) setRevealed(null);
  // Once the door has shown it stays, under any page opened afterwards. A parcel's own address opens without it.
  const [door, setDoor] = useState(linkId === null);
  if (linkId === null && !door) setDoor(true);
  // A number typed at the door may be any carrier's, whose own pages the parcel's page links, or none's.
  useEffect(() => whenIdle(() => {
    void afterDoor(parcelCode.load).then(() => door ? Promise.all([catalogParts.load(), everyCarrierPages.load()]) : undefined).catch(() => undefined);
  }), [door]);
  // A lookup or the sample is done with once its page shows: the door starts over underneath.
  const [visit, setVisit] = useState(0);

  const reveal = useCallback((id: string, view: ParcelLinkView) => {
    const show = () => {
      setRevealed({ id, view });
      setVisit((count) => count + 1);
      openParcelLink(id);
    };
    // The address and the answer change in one render, so the page mounts with its answer.
    const handOver = () => flushSync(show);
    const open = () => {
      // Another parcel's page was opened from the door meanwhile: it stays, and this parcel waits in the door's list.
      if (parcelLinkIdFromPath(window.location.pathname)) {
        setVisit((count) => count + 1);
        return;
      }
      const transitions = document as ViewTransitions;
      // A tab in the background has nothing to animate: the browser would skip the transition anyway.
      const still = document.visibilityState === 'hidden' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (still || typeof transitions.startViewTransition !== 'function') handOver();
      // Pip keeps one transition name across both views, so the browser moves it from the door into the page. A
      // transition the browser skips still runs the hand-over; only the animation is lost.
      else void transitions.startViewTransition(handOver)?.ready?.catch(() => undefined);
    };
    // An answer that comes before the page's code waits for it. If the code cannot be fetched, the browser opens the
    // parcel's address itself.
    if (parcelCode.read() && catalogParts.read()) open();
    else void Promise.all([parcelCode.load(), catalogParts.load()]).then(open, () => window.location.assign(parcelLinkPath(id)));
  }, []);

  const onTracked = useCallback(({ id, key, response, order }: TrackedParcel) => {
    // The start of this number, looked up here minutes ago and with no scan yet, was the number half typed: this
    // lookup takes its place, here and on the service.
    // A lookup fetches the catalog before it asks the service, so it is here to read the numbers with.
    const catalog = catalogCode.read();
    const halfTyped = catalog ? halfTypedLookups(response.parcel.trackingNumber, catalog.normalizeTrackingNumber).filter((recent) => recent.id !== id) : [];
    // An order's number: the parcel takes the order's name, its shop and its note, and the order makes room for it.
    const ordered = order ? deviceOrderFor(order) : null;
    if (ordered) forgetDeviceOrder(ordered.id);
    // The owner key is given once: it is on the device before anything else happens.
    rememberParcel({ id, key, view: response, ...(ordered ? { name: ordered.name, ...(ordered.shop ? { shop: ordered.shop } : {}) } : {}) });
    if (ordered) {
      if (ordered.note && !recentFor(id)?.note) noteParcel(id, ordered.note);
      trackAction('order-number', 'success');
    }
    for (const recent of halfTyped) {
      void forgetParcelLink(recent.id, recent.key).catch(() => undefined);
      forgetRecent(recent.id);
    }
    reveal(id, response);
  }, [reveal]);
  const onSample = useCallback((sample: ParcelLinkView) => reveal(SAMPLE_LINK_ID, sample), [reveal]);

  const signIn = session.signIn;
  const onSignIn = useCallback(() => signIn(), [signIn]);

  // A visitor's parcels live in this browser: an agent built into it, such as Gemini in Chrome, reads them and opens a
  // parcel or Add (devicePageTools.ts), fetched only by a browser that has one. Someone signed in has their account's.
  const visitor = session.account === 'visitor';
  const { t, locale } = useI18n();
  useEffect(() => {
    if (!visitor || !modelContext()) return;
    const registration = new AbortController();
    void import('./devicePageTools').then(({ registerDevicePageTools }) => registerDevicePageTools({ t, locale }, registration.signal))
      .catch(() => undefined);
    return () => registration.abort();
  }, [visitor, t, locale]);
  const answer = revealed?.id === linkId ? revealed.view : undefined;

  // Over the door, the page opens whole.
  const Page = linkId ? (screens ?? (door ? undefined : parcelStart))?.ParcelEntry : null;
  const doorShows = door || !Page;
  const landing = frontDoorCode.useCode(doorShows);
  return <PeekSessionProvider value={session}>
    {/* An address that became a parcel's before its page's code arrived keeps the door until it does. */}
    {/* This holder stays when the door starts over (`key`), and with it the `inert` an open page put on it (modal.ts). */}
    {doorShows && <div style={{ display: 'contents' }}>{landing
      ? <landing.FrontDoor key={visit} onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} covered={Boolean(Page)} />
      : <div className="auth-loading" role="status"><ParcelIllustration /><span>{t('auth.loading')}</span></div>}</div>}
    {Page && linkId && <Page key={linkId} linkId={linkId} entrance={answer ? 'reveal' : 'direct'} initial={answer} over={door} />}
    {session.account === 'visitor' && <AlertEveryParcel />}
    {/* A word that outlives the page it was said on, such as a parcel forgotten. */}
    <NoticeToast />
  </PeekSessionProvider>;
}
