import { Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CarrierTruck } from '../../components/CarrierMark';
import { Icon } from '../../components/Icon';
import { orderStatus } from '../../components/orders/OrderCards';
import { ToastMark } from '../../components/ToastMark';
import { ToastRegion } from '../../components/ToastRegion';
import { useI18n } from '../../i18n';
import type { ApiAuth } from '../../lib/apiClient';
import { carrierBrand } from '../../lib/carrierBrand';
import { carrierInfo, displayedCarrierId, formatTrackingNumber } from '../../lib/carrierAnswers';
import { useSheetDialog } from '../../lib/modal';
import { useParcels } from '../../store/ParcelsContext';
import type { ParcelRepo } from '../../types';
import { asParcelOrder, deviceOrderFor, useDeviceOrders, type DeviceOrder } from '../deviceOrders';
import { usePendingKeep } from '../pending';
import { recentFor, useRecents, type RecentParcel } from '../recents';
import { bringable, bringableOrders, bringAlong, bringAlongInDemo, bringOrdersAlong, markOffered, type BroughtAlong } from './deviceParcels';
import { parcelDetail, parcelHeadline } from './summary';

/** A long number keeps its two ends: "DEMOGLS…0001". */
function shortNumber(number: string): string {
  return number.length > 14 ? `${number.slice(0, 7)}…${number.slice(-4)}` : number;
}

function Row({ recent, checked, onChange }: { recent: RecentParcel; checked: boolean; onChange: (checked: boolean) => void }) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const { parcel } = recent.snapshot;
  const carrier = carrierInfo(displayedCarrierId(parcel), locale);
  const detail = parcelDetail(parcel, { t, languageTag, locale, use24HourTime });
  return <label className="peekp-bring__row" style={carrierBrand(carrier).style}>
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    <CarrierTruck carrier={carrier} />
    <span>
      <strong>{recent.name ?? (parcel.trackingNumber ? shortNumber(formatTrackingNumber(parcel.trackingNumber, parcel.carrier)) : carrier.name)}</strong>
      <small>{[parcelHeadline(parcel, t, languageTag), detail].filter(Boolean).join(' · ')}</small>
    </span>
  </label>;
}

/** An order waiting for its number: its name, and where it stands, as its card says. */
function OrderRow({ order, checked, onChange }: { order: DeviceOrder; checked: boolean; onChange: (checked: boolean) => void }) {
  const { t } = useI18n();
  return <label className="peekp-bring__row peekp-bring__row--order">
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    <Icon name="hourglass" />
    <span>
      <strong>{order.name}</strong>
      <small>{orderStatus(asParcelOrder(order), t)}</small>
    </span>
  </label>;
}

/** What the question offers: the device's parcels, then its orders. */
interface Offer {
  parcels: RecentParcel[];
  orders: DeviceOrder[];
}
const NO_OFFER: Offer = { parcels: [], orders: [] };
const offered = (offer: Offer) => offer.parcels.length + offer.orders.length;

function Sheet({ offer, onBring, onClose }: {
  offer: Offer;
  onBring: (chosen: Offer) => Promise<void>;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const close = useRef<HTMLButtonElement>(null);
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set());
  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dialog, dismiss] = useSheetDialog<HTMLDivElement>(true, onClose, close, working);
  const chosen: Offer = { parcels: offer.parcels.filter((recent) => !left.has(recent.id)), orders: offer.orders.filter((order) => !left.has(order.id)) };
  const choose = (id: string) => (checked: boolean) => setLeft((previous) => {
    const next = new Set(previous);
    if (checked) next.delete(id); else next.add(id);
    return next;
  });

  async function bring() {
    if (working || !offered(chosen)) return;
    setWorking(true);
    setFailed(false);
    try {
      await onBring(chosen);
    } catch {
      setFailed(true);
      setWorking(false);
    }
  }

  return createPortal(<div className="sheet-backdrop" onClick={dismiss}>
    <div ref={dialog} className="sheet peekp-bring" role="dialog" aria-modal="true" aria-labelledby="peekp-bring-title" aria-describedby="peekp-bring-body" tabIndex={-1} onClick={(event) => event.stopPropagation()}>
      <div className="sheet__grabber" aria-hidden="true" />
      <div className="sheet__heading">
        <h2 className="sheet__title" id="peekp-bring-title">{t('link.bring.title')}</h2>
        <button ref={close} className="sheet__close" type="button" disabled={working} onClick={dismiss} aria-label={t('common.close')}><Icon name="close" /></button>
      </div>
      <p className="sheet__intro" id="peekp-bring-body">{t('link.bring.body')}</p>
      <div className="peekp-bring__list">
        {offer.parcels.map((recent) => <Row key={recent.id} recent={recent} checked={!left.has(recent.id)} onChange={choose(recent.id)} />)}
        {offer.orders.map((order) => <OrderRow key={order.id} order={order} checked={!left.has(order.id)} onChange={choose(order.id)} />)}
      </div>
      {failed && <p className="sheet__error" role="alert">{t('link.bring.failed')}</p>}
      <div className="peekp-bring__actions">
        <button type="button" className="button button--primary" disabled={working || !offered(chosen)} aria-busy={working} onClick={() => void bring()}>
          {t('link.bring.add.many', { count: offered(chosen) })}
        </button>
        <button type="button" className="text-button" disabled={working} onClick={dismiss}>{t('onboarding.notifications.notNow')}</button>
      </div>
    </div>
  </div>, document.body);
}

/** After a parcel was kept on its own, the list says so first; the question comes when that has been seen. */
const ASK_AFTER_KEEPING_MS = 1_600;

/** How long the word after bringing parcels along stays: longer when it says what to do about a full account. */
const SAID_MS = 4_000;
const FULL_SAID_MS = 8_000;

/**
 * Stands beside the deliveries of someone who just signed in, and asks once
 * about the other parcels this device followed, and with `ordersToo` about the
 * orders it kept. It waits for a parcel that is being kept on its own, so that
 * one is not asked about twice. A parcel or an order the account had no room
 * for is asked about again another time.
 */
function BringAlong({ bring, ordersToo = false }: {
  bring: (parcels: RecentParcel[], orders: DeviceOrder[]) => Promise<BroughtAlong>;
  ordersToo?: boolean;
}) {
  const { t } = useI18n();
  const { retryLoad } = useParcels();
  const recents = useRecents();
  const orders = useDeviceOrders();
  const pendingId = usePendingKeep();
  const [asked, setAsked] = useState<Offer | null>(null);
  // What the account took, and how many parcels it had no room for.
  const [said, setSaid] = useState<{ brought: number; full: number } | null>(null);
  // Whether a parcel was being kept when the deliveries opened, and whether its word has had its moment.
  const [keeping] = useState(pendingId !== null);
  const [settled, setSettled] = useState(!keeping);
  useEffect(() => {
    if (settled || pendingId) return;
    const timer = setTimeout(() => setSettled(true), ASK_AFTER_KEEPING_MS);
    return () => clearTimeout(timer);
  }, [settled, pendingId]);
  const candidates: Offer = asked ? NO_OFFER : { parcels: bringable(recents, pendingId), orders: ordersToo ? bringableOrders(orders) : [] };
  // The list is fixed once the question is on screen: parcels do not come and go under it.
  const offer = asked ?? (pendingId || !settled || !offered(candidates) ? null : candidates);

  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(null), said.full ? FULL_SAID_MS : SAID_MS);
    return () => clearTimeout(timer);
  }, [said]);

  function close(shown: Offer, again: ReadonlySet<string> = new Set()) {
    markOffered([...shown.parcels.map((recent) => recent.id), ...shown.orders.map((order) => order.id)].filter((id) => !again.has(id)));
    setAsked(NO_OFFER);
  }

  return <>
    {/* It names the carriers of parcels the account's list doesn't hold: it opens once they can be named. */}
    <Suspense fallback={null}>{offer && offered(offer) > 0 && <Sheet offer={offer} onClose={() => close(offer)} onBring={async (chosen) => {
      setAsked(offer);
      let outcome: BroughtAlong;
      try {
        outcome = await bring(chosen.parcels, chosen.orders);
      } catch (error) {
        // A request that failed after another answered: what that one kept is in the account, and no longer here to offer.
        const still: Offer = { parcels: offer.parcels.filter((recent) => recentFor(recent.id)), orders: offer.orders.filter((order) => deviceOrderFor(order.id)) };
        if (offered(still) < offered(offer)) {
          setAsked(still);
          void retryLoad();
        }
        throw error;
      }
      const { brought, refused } = outcome;
      const full = new Set(refused.filter(({ reason }) => reason === 'quota').map(({ id }) => id));
      close(offer, full);
      if (brought || full.size) setSaid({ brought, full: full.size });
      if (brought) void retryLoad();
    }} />}</Suspense>
    <ToastRegion>{said && <div className="action-toast">
      <ToastMark kind={said.brought ? 'success' : 'archive'} />
      <span className="undo-toast__message">
        {said.brought > 0 && <span>{t('link.bring.done.many', { count: said.brought })}</span>}
        {said.full > 0 && <small role="alert">{t('link.bring.full.many', { count: said.full })}</small>}
      </span>
    </div>}</ToastRegion>
  </>;
}

/** After signing in: the account takes the chosen parcels with one request, then the chosen orders one by one. */
export function BringAlongParcels({ auth }: { auth: ApiAuth }) {
  return <BringAlong ordersToo bring={async (parcels, orders) => {
    const brought = await bringAlong(parcels, auth);
    const kept = await bringOrdersAlong(orders, auth);
    return { brought: brought.brought + kept.brought, refused: [...brought.refused, ...kept.refused] };
  }} />;
}

/** The demo's counterpart: the chosen parcels move into the demo deliveries, which keep no orders. */
export function BringAlongInDemo({ repo }: { repo: ParcelRepo }) {
  return <BringAlong bring={(parcels) => bringAlongInDemo(parcels, repo)} />;
}
