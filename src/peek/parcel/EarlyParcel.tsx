import { Component, useRef, type ReactNode } from 'react';
import { useI18n } from '../../i18n';
import { CatalogNeeded, carrierInfo } from '../../lib/carrierAnswers';
import { carrierBrand } from '../../lib/carrierBrand';
import { useParcelCheck, useSweepInStep } from '../../lib/parcelCheck';
import type { ParcelLinkView } from '../links';
import { SAMPLE_LINK_ID } from '../sample';
import { usePeekSession } from '../session';
import type { ParcelLinkState } from '../useParcelLink';
import { AlreadyFollowed, SharedWithYou } from './AboveCard';
import { LinkCard } from './Card';
import { Shell } from './Frame';
import { useNow, useOffline, useWideLayout } from './hooks';
import { MapFrame } from './MapFrame';
import { cardCheck, cardNotes, parcelCard, type PageWording } from './parcelCard';
import { parcelTabTitle } from './summary';

interface EarlyPage {
  linkId: string;
  state: ParcelLinkState;
  view: ParcelLinkView;
  onHome: () => void;
}

/**
 * The card as the whole page will draw it, or null for a page that needs more than its start holds: a carrier Peek has
 * no page for, a number without a carrier, a gift, the sample, a line with a carrier's help page in it, Peek AI's "?",
 * and whatever a read that failed changes.
 */
function earlyCard({ linkId, state, view }: Pick<EarlyPage, 'linkId' | 'state' | 'view'>, screen: { offline: boolean; wide: boolean }, wording: PageWording) {
  const { parcel } = view;
  if (linkId === SAMPLE_LINK_ID || state.frozen || state.trouble || screen.offline || parcel.peekAi?.says === 'later') return null;
  try {
    const card = parcelCard({ view, trouble: state.trouble, name: state.name, shop: state.shop, ...screen }, wording);
    if (card.present || !card.carrierKnown) return null;
    // The card's own line on a carrier that changed names the one before it.
    if (parcel.autoChangedFrom) carrierInfo(parcel.autoChangedFrom, wording.locale);
    const notes = cardNotes(view, card, { checking: state.checking, previousEstimate: state.previousEstimate, unknownNote: () => '' }, wording);
    const lines = notes.filter((note) => typeof note === 'string');
    return lines.length === notes.length ? { ...card, notes: lines } : null;
  } catch (reason) {
    if (reason instanceof CatalogNeeded) return null;
    throw reason;
  }
}

/** Whatever goes wrong in the early card, the page says it is loading, as it does without one. */
class OrWaiting extends Component<{ waiting: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.waiting : this.props.children; }
}

/**
 * A parcel's page while its code is on its way: the card with its status, at the place and in the words of the whole
 * page (`ParcelPage`), which takes over with everything around it. `waiting` stands in where the start can't tell.
 */
export function EarlyParcel({ waiting, ...page }: EarlyPage & { waiting: ReactNode }) {
  return <OrWaiting waiting={waiting}><EarlyCard waiting={waiting} {...page} /></OrWaiting>;
}

function EarlyCard({ linkId, state, view, onHome, waiting }: EarlyPage & { waiting: ReactNode }) {
  const { t, locale, languageTag, use24HourTime } = useI18n();
  const session = usePeekSession();
  const { parcel } = view;
  const now = useNow();
  const wide = useWideLayout();
  const offline = useOffline();
  const rechecking = useParcelCheck(parcel);
  const sweeping = rechecking === 'checking' || rechecking === 'slow';
  const columns = useRef<HTMLDivElement>(null);
  useSweepInStep(columns, sweeping);
  const wording = { t, locale, languageTag, now, use24HourTime };
  const card = earlyCard({ linkId, state, view }, { offline, wide }, wording);
  if (!card) return waiting;
  const { displayed, figure } = card;
  const signedIn = session.account === 'signed-in';
  const followed = signedIn && parcel.trackingNumber
    ? session.deliveries?.find((own) => own.trackingNumber === parcel.trackingNumber) : undefined;
  return <Shell onHome={onHome} title={parcelTabTitle({ parcel, name: card.name, checking: state.checking, unseen: state.unseen }, wording)}
    brand={carrierBrand(displayed).style} entrance="direct" live={state.live}>
    <div ref={columns} className="peekp-columns" data-beside={card.beside || undefined}>
      <div className="peekp-column">
        {followed && <AlreadyFollowed name={followed.label || t('common.parcel')} onOpen={() => session.openDeliveries?.(followed.id)} />}
        {!card.owner && <SharedWithYou visitor={!signedIn} until={card.worksUntil} />}
        <LinkCard early parcel={parcel} stage={card.stage} written={card.writtenStep?.stage} carrier={displayed} delivery={card.delivering}
          headline={card.headline} name={card.name} shop={card.shop} detail={card.detail} detailMuted={!!card.passedDay} notes={card.notes}
          flag={card.outageFlag ? null : card.flag} outage={card.outageFlag} figure={figure} number={card.number} settled={false}
          sweep={sweeping} check={cardCheck(rechecking, displayed.name, t)} gift={view.link.gift ? 'own' : undefined}
          map={figure === 'map' ? () => <MapFrame shape="card" /> : undefined} />
      </div>
      {card.beside && <div className="peekp-column"><MapFrame shape="tile" /></div>}
    </div>
  </Shell>;
}
