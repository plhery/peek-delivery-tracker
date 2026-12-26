import { useEffect, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { AutoCarrierNotice } from '../../components/AutoCarrierNotice';
import { CarrierMark } from '../../components/CarrierMark';
import { Icon, PARCEL, ParcelIllustration } from '../../components/Icon';
import { coveredBoth, useCoveredBox } from '../../components/coveredBox';
import type { Rect } from '../../components/map/layout';
import { ShopBadge, useShopUnder } from '../../components/ShopBadge';
import { ProgressTrack } from '../../components/ProgressTrack';
import { useI18n } from '../../i18n';
import { carrierBrand } from '../../lib/carrierBrand';
import type { CardCarrier } from '../../lib/carrierAnswers';
import { attentionLabel } from '../../lib/parcelStatus';
import { goesToPickupPoint, returnInProgress, wasSentBack } from '../../lib/stages';
import type { FromShop, ParcelWithEvents, Stage } from '../../types';
import { PIP_TRANSITION_NAME } from '../route';
import { Glyph } from './glyphs';
import type { ParcelAttention } from '../../lib/parcelPriority';

/** In a gift's card, beside the carrier: the way into the alerts. */
export function CardBell({ label, on, onOpen }: {
  /** "Notify me", or "Notifications on" once this browser has them. */
  label: string;
  on: boolean;
  onOpen: () => void;
}) {
  return <button type="button" className="peekp-bell" data-on={on || undefined} onClick={onOpen}>
    <Icon name="bell" /><span>{label}</span>
  </button>;
}

/** Where the sparks stand around the box, in parts of Pip's own frame. */
const SPARKS = [
  { left: '-6%', top: '4%', size: 16, color: '#C99B35', delay: .5 },
  { left: '90%', top: '16%', size: 11, color: '#D6AE48', delay: .7 },
  { left: '-20%', top: '62%', size: 9, color: '#B594BE', delay: .9 },
  { left: '98%', top: '66%', size: 14, color: '#C99B35', delay: .6 },
];

/**
 * The kraft Pip. A parcel that arrived opens its box: closed for a frame,
 * so the opening is seen, then open for good, its carrier's label still on
 * its side. When a parcel is revealed, golden sparks twinkle once around the box.
 */
function KraftPip({ carrier, number, open, hero, sparks, ribbon = false }: {
  carrier: CardCarrier | null;
  number: string | null;
  open: boolean;
  hero: boolean;
  sparks: boolean;
  /** Wrapped as a gift: a ribbon instead of the carrier's label. */
  ribbon?: boolean;
}) {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => setOpened(true));
    return () => cancelAnimationFrame(frame);
  }, [open]);
  return <div className={`peekp-pip${hero ? ' peekp-pip--hero' : ''}${open && opened ? ' peekp-pip--open' : ''}`} style={{ viewTransitionName: PIP_TRANSITION_NAME }}>
    <ParcelIllustration label={carrier && !ribbon ? { carrier, number } : undefined} ribbon={ribbon} />
    {sparks && <div className="peekp-pip__sparks" aria-hidden="true">
      {SPARKS.map(({ left, top, size, color, delay }) => <svg key={left} width={size} height={size} viewBox="-1 -1 2 2"
        style={{ left, top, animationDelay: `${delay}s` }}><path d={PARCEL.glint} fill={color} /></svg>)}
    </div>}
  </div>;
}

/**
 * A second carrier's mark, or the shop's badge, adds a line to the card's top row; both add two. Its map is taller than
 * the opened card's, so the route only starts below them, keeping the room it has on any other card, and the card grows
 * by that much, all of it map. ParcelPage.css gives the same height.
 */
const HANDOVER_ROOM = 24;

const FLAG_ICONS: Record<ParcelAttention, ReactNode> = {
  sync_error: <Icon name="refresh" />,
  stalled: <Icon name="clock" />,
  generated: <Glyph name="warning" />,
  not_announced: <Icon name="clock" />,
  exception: <Glyph name="warning" />,
  failed_attempt: <Glyph name="warning" />,
  customs_tax_id: <Glyph name="warning" />,
  customs_duties: <Glyph name="warning" />,
  customs_documents: <Glyph name="warning" />,
  address: <Glyph name="warning" />,
  customs: <Glyph name="warning" />,
  ready_for_pickup: <Icon name="location" />,
  returning: <Icon name="back" />,
};

/**
 * The parcel's card, in its carrier's colours: the status as the headline,
 * what is known about its arrival, and Pip. `figure` says how Pip appears:
 * on the `map` drawn across the card, as the `kraft` parcel in its corner, as
 * the open box in the middle (`hero`), or not at all when the map beside the
 * card has him.
 */
export function CardFace({ stage, written, returning, sentBack, toPoint, carrier, delivery, headline, name, shop = null, detail, detailMark, detailMuted, notes, flag, outage, changed, figure, number, map, bell, settled, gift, sweep, check, early = false }: {
  stage: Stage | null;
  /** The stage the carrier's route written in advance reaches past the scans (`writtenAheadStep`), dashed on the track. */
  written?: Stage | null;
  /** On its way back to its sender, and back with them. */
  returning: boolean;
  sentBack: boolean;
  /** Out on a round to a shop or a locker (`goesToPickupPoint`). */
  toPoint: boolean;
  /** Null while no carrier is known. */
  carrier: CardCarrier | null;
  /** The carrier that delivers a parcel handed over by the first: its mark stands under the first one. */
  delivery: CardCarrier | null;
  headline: string;
  name: string | null;
  /** The shop it came from: its pill stands beside the carrier's mark where it has room, else under the marks. */
  shop?: FromShop | null;
  detail: ReactNode;
  /** The detail is a day that passed ("Was expected Tue 17 Nov"), said quietly. */
  /** What follows the detail on its line: Peek AI's "?" after a date of the carrier's that it doubts. */
  detailMark?: ReactNode;
  detailMuted?: boolean;
  /** Each a line of text, or an element with its own key. */
  notes: readonly (string | ReactElement)[];
  flag: { reason: ParcelAttention; words: ReactNode } | null;
  /** The carrier's site down, said calmly in place of the flag. */
  outage?: string | null;
  /** The line on a carrier Peek corrected a moment ago. */
  changed: ReactNode;
  figure: 'map' | 'kraft' | 'hero' | 'none';
  /** What the label on Pip's side says: the number, masked for a viewer. */
  number: string | null;
  /** The map across the top of the card, told what the card writes over it and how much lower its route starts. */
  map?: (covered: Rect | null, room: number) => ReactNode;
  /** A wrapped gift's way into the alerts, in the card's corner. */
  bell?: ReactNode;
  /** The reveal's settle beat: the newest step fills and the sparks twinkle. */
  settled: boolean;
  /** The parcel is being checked with its carrier as the link opened: the headline and detail shimmer (parcelCheck.ts). */
  sweep?: boolean;
  /** What the page says of that check: still at it from 10 s, or that the carrier didn't answer (`failed`). */
  check?: { words: string; failed?: boolean } | null;
  /**
   * A gift. Its recipient gets the lilac card with the ribboned Pip while it
   * is `wrapped`, and the open box once it is `opened`; its sender (`own`)
   * keeps the usual card, marked as a gift.
   */
  gift?: 'wrapped' | 'opened' | 'own';
  /** The page's code is still on its way: the box of a parcel that arrived waits, closed, for the whole page to open it. */
  early?: boolean;
}) {
  const { t } = useI18n();
  const open = stage === 'delivered' && !early;
  const present = gift === 'wrapped' || gift === 'opened';
  const card = useRef<HTMLElement>(null);
  const handedOver = carrier && delivery;
  const shopped = carrier && shop;
  // The second mark, and the shop's badge under the marks, stand over the map, which keeps clear of them.
  const [deliveryMark, deliveryMarkBox] = useCoveredBox<HTMLSpanElement>(card, figure === 'map' && !!handedOver);
  const [shopMark, shopMarkBox] = useCoveredBox<HTMLSpanElement>(card, figure === 'map' && !!shopped);
  // Beside the carrier's mark, the pill adds no line to the top row; under the marks it adds one, as a second mark does.
  const marks = useRef<HTMLSpanElement>(null);
  const shopUnder = useShopUnder(marks, !!shopped);
  const rows = (handedOver ? 1 : 0) + (shopped && shopUnder ? 1 : 0);
  return <section ref={card} className={`peekp-card peekp-card--${figure}${carrier ? '' : ' peekp-card--neutral'}${rows ? ` peekp-card--rows${rows}` : ''}${present ? ` peekp-card--gift peekp-card--${gift}` : ''}`} aria-label={headline} data-settled={settled || undefined}>
    {figure === 'map' && map?.(coveredBoth(deliveryMarkBox, shopMarkBox), rows * HANDOVER_ROOM)}
    <div className="peekp-card__top">
      {carrier && (handedOver || shopped) ? <span ref={marks} className="peekp-card__marks">
        <span className="peekp-card__carriers">
          <CarrierMark carrier={carrier} />
          {handedOver && <span ref={deliveryMark} className="peekp-card__delivery" style={carrierBrand(delivery).style}><CarrierMark carrier={delivery} /></span>}
        </span>
        <ShopBadge ref={shopMark} shop={shopped || null} />
      </span>
        : carrier ? <CarrierMark carrier={carrier} />
        : <span className="peekp-card__nocarrier"><Icon name="detect" />{t('link.unknown.carrier')}</span>}
      {bell}
    </div>
    {figure === 'hero' && <KraftPip carrier={carrier} number={number} open={open} hero sparks={false} ribbon={present} />}
    <div className="peekp-card__body">
      <div className="peekp-card__text">
        {gift === 'own' && <p className="peekp-card__gift"><Icon name="gift" />{t('share.gift.marker')}</p>}
        {name && <p className="peekp-card__name">{name}</p>}
        <h1 className={sweep ? 'check-sweep' : undefined}>{headline}</h1>
        {detail && <p className={`peekp-card__detail${detailMuted ? ' peekp-card__detail--muted' : ''}${sweep ? ' check-sweep' : ''}`}>{detail}{detailMark}</p>}
        {check && <p className={`peekp-card__check${check.failed ? ' peekp-card__check--failed' : ''}`} aria-hidden="true">{check.words}</p>}
        {notes.map((note) => <p key={typeof note === 'string' ? note : note.key} className="peekp-card__note">{note}</p>)}
        {changed}
      </div>
      {figure === 'kraft' && <KraftPip carrier={carrier} number={number} open={open} hero={false} sparks={settled && stage !== 'delivered'} />}
    </div>
    {outage ? <p className="peekp-card__flag peekp-card__flag--calm"><Icon name="refresh" /><span>{outage}</span></p>
      : flag && <p className="peekp-card__flag">{FLAG_ICONS[flag.reason]}<span>{flag.words}</span></p>}
    {gift !== 'opened' && <div className="peekp-card__progress"><ProgressTrack stage={stage} written={written} returning={returning} sentBack={sentBack} toPoint={toPoint} /></div>}
  </section>;
}

/** The card of a parcel the page has read. */
export function LinkCard({ parcel, flag, ...face }: Omit<ComponentProps<typeof CardFace>, 'flag' | 'returning' | 'sentBack' | 'toPoint' | 'changed'> & {
  parcel: ParcelWithEvents;
  flag: ParcelAttention | null;
}) {
  const { languageTag, t } = useI18n();
  return <CardFace {...face} returning={returnInProgress(parcel)} sentBack={wasSentBack(parcel)} toPoint={goesToPickupPoint(parcel)}
    flag={flag && { reason: flag, words: attentionLabel(flag, parcel, t, languageTag) }}
    changed={<AutoCarrierNotice parcel={parcel} className="peekp-card__note" />} />;
}
