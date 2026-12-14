import { AutoCarrierNotice } from './AutoCarrierNotice';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { deliveringCarrierId, deliveryLineKey, displayedCarrierId, carrierInfo } from '../lib/carriers';
import { localizedDatePhrase, localizedDeliveryEstimate, useI18n } from '../i18n';
import { estimateDays, localizedRelativeTime, numberToCheck } from '../lib/messages';
import { useParcelCheck, useSweepInStep } from '../lib/parcelCheck';
import { useDateTitle } from '../lib/dateTitle';
import { hasNewUpdate, useMarkNewUpdates } from '../lib/newUpdate';
import { awaitedCarrier, listedDeliveryEstimate, localizedParcelCompletionDate, parcelCompletionScan, parcelHasCarrierUpdate, parcelRoundOver, parcelStatusLabel, shownCarrier, writtenAheadLine, writtenAheadOnly, writtenAheadStep, writtenAheadStepLine } from '../lib/parcelStatus';
import { useRoundOverShown } from '../lib/roundOverShown';
import { trackAction } from '../lib/analytics';
import { shopReason, useShopLine } from '../lib/shopShown';
import { shopStopped, useShopStoppedShown } from '../lib/shopStopped';
import { useWrittenAheadShown } from '../lib/writtenAheadShown';
import { pickupPoint } from '../lib/pickupPoint';
import { currentEvent, isDelivered } from '../lib/stages';
import { userErrorMessage } from '../lib/userMessages';
import type { ParcelWithEvents } from '../types';
import { CarrierMark } from './CarrierMark';
import { ShopCardLine } from './ShopStoppedNotice';
import { carrierBrand } from '../lib/carrierBrand';
import { Icon } from './Icon';
import { CardRoute, NextUpEngraving, useParcelRoute } from './ParcelMap';
import { ParcelStamp } from './ParcelStamp';
import { bindSwipeRow, type SwipeRow } from '../lib/swipeRow';
import { Glyph } from '../peek/parcel/glyphs';
import { NameWithMark } from './note/NoteMark';
import { hasNote } from '../lib/parcelNote';
import { searchRanges } from '../lib/searchMatch';
import { NoteMatch, SearchMarked, useListSearch, useNoteMatch } from './SearchMark';
import { peekAiCardLikely, peekAiCardWords } from '../lib/peekAi';
import { usePeekAiLikelyShown } from '../lib/peekAiLikelyShown';
import { PeekAiPhrase, useParcelPeekAi } from './PeekAi';

export function ParcelCard({ parcel, onOpen, onArchive, notice, variant = 'regular', arrived = false, footer }: {
  parcel: ParcelWithEvents;
  onOpen: (parcel: ParcelWithEvents, source: HTMLButtonElement) => void;
  onArchive?: (parcel: ParcelWithEvents) => Promise<unknown>;
  notice?: string;
  variant?: 'regular' | 'hero';
  /**
   * Just delivered, and still shown where it stood: the card says so before it leaves for the past deliveries. For a
   * moment it shows the parcel as it was, while the line it showed fades out.
   */
  arrived?: boolean;
  /** A line under the card, its own button: the passport's news on a delivered parcel. */
  footer?: ReactNode;
}) {
  const { locale, languageTag, t, use24HourTime } = useI18n();
  const carrier = shownCarrier(parcel, carrierInfo(displayedCarrierId(parcel), locale), t, locale);
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const deliveryCarrier = deliveringCarrierId(parcel);
  const deliveryLabel = deliveryCarrier ? t(deliveryLineKey(parcel, current?.stage), { carrier: carrierInfo(deliveryCarrier, locale).name }) : null;
  // None while the carrier has only the label, whose day often doesn't hold: the card gives the stage alone.
  const estimate = listedDeliveryEstimate(parcel);
  const expectedDelivery = estimate ? localizedDeliveryEstimate(parcel.expectedDeliveryFrom, estimate, t, languageTag, undefined, use24HourTime) : null;
  // As the card writes it: "expected today", never a bare day, which reads as the day a delivered parcel came.
  const expectedDay = expectedDelivery && t('parcel.expectedDay', { date: expectedDelivery });
  const statusLabel = parcelStatusLabel(parcel, t, locale, languageTag);
  // Re-checked on opening, its stage and date shimmer and no word is added; a carrier that didn't answer leaves the
  // check's age said.
  const rechecking = useParcelCheck(parcel);
  const sweeping = rechecking === 'checking' || rechecking === 'slow';
  const sweep = sweeping ? ' check-sweep' : '';
  const unanswered = rechecking === 'failed' && (parcel.checkedAt ?? parcel.lastSyncedAt)
    ? t('check.checkedAgo', { age: localizedRelativeTime((parcel.checkedAt ?? parcel.lastSyncedAt)!, t, languageTag) }) : null;
  const stageWords = sweeping ? <span className="check-sweep">{statusLabel}</span> : statusLabel;
  useRoundOverShown(parcel.id, parcelRoundOver(parcel));
  const completionDate = localizedParcelCompletionDate(parcel, languageTag, t);
  // The date in full on hovering it, on a desktop.
  const dateTitle = useDateTitle();
  const estimatedDays = estimate ? estimateDays(parcel.expectedDeliveryFrom, estimate) : null;
  const estimateTitle = dateTitle(estimatedDays && { date: estimatedDays.first, until: estimatedDays.last });
  const shownDateTitle = expectedDelivery ? estimateTitle : dateTitle(parcelCompletionScan(parcel));
  // Peek AI's own estimate, named as Peek's: under the carrier's date, or in its place; beside the status on Next up.
  const peekAi = useParcelPeekAi(parcel);
  const peekAiWords = peekAi && !completionDate ? peekAiCardWords(peekAi, expectedDelivery ? estimate : null, { t, languageTag, use24HourTime }) : null;
  usePeekAiLikelyShown(parcel.id, !!peekAi && !!peekAiWords && peekAiCardLikely(peekAi, { t, languageTag, use24HourTime }) !== null);
  // A parcel waiting for collection says where.
  const pickupPlace = current?.stage === 'ready_for_pickup' ? pickupPoint(parcel.pickupPoint)?.name : undefined;
  const parcelName = parcel.label || t('common.parcel');
  // The shop it was bought from, under its name, unless its name says it already ("Amazon order").
  const { shop: fromShop, line: shopLine } = useShopLine(parcel.id, parcelName, parcel.fromShop, t);
  // A parcel only the phone's reads of its shop follow says when they stopped, after the shop line.
  const stopped = shopStopped(parcel);
  useShopStoppedShown(parcel.id, 'card', stopped);
  const stoppedWords = stopped && t('parcel.shopStopped');
  const branding = carrierBrand(carrier);
  const hero = variant === 'hero';
  // Next up draws its route across the card; every other card carries it small, at its end.
  const { placed, route } = useParcelRoute(parcel, languageTag);
  // Customs and a pickup say all they need in the status line; after a missed delivery or a problem, or while customs asks
  // the reader for something, the carrier waits on the reader.
  const actionNeeded = Boolean(current?.recipientAction) || ['failed_attempt', 'exception'].includes(current?.stage ?? '');
  const carrierIssue = !actionNeeded && ['customs', 'ready_for_pickup'].includes(current?.stage ?? '');
  // The carrier's site being down tells why no update comes, unless the carrier waits on the reader.
  const outage = parcel.carrierOutage && !actionNeeded
    ? t('attention.carrier_outage', { carrier: carrierInfo(parcel.carrierOutage.carrier, locale).name }) : null;
  // A number to check, or a carrier that could not be reached yet, says so in the status line: no update was missed.
  const flag = (notice && !carrierIssue && !outage ? notice : null) ?? outage
    ?? (parcel.syncStatus === 'error' && !numberToCheck(parcel.syncError) && !awaitedCarrier(parcel) ? t('attention.sync_error') : null);
  const flagIcon = notice && actionNeeded ? <Glyph name="warning" /> : <Icon name={parcel.syncStatus === 'error' || outage ? 'refresh' : 'clock'} />;
  // Counted when the chip says how far the carrier's pre-written route goes, or that it posts a pre-written timeline, not
  // while the carrier's site down takes its place.
  const writtenStep = writtenAheadStep(parcel);
  useWrittenAheadShown(parcel.id, !flag || flag !== notice ? null
    : writtenStep && notice === writtenAheadStepLine(parcel, writtenStep, t, languageTag) ? 'step'
      : writtenAheadOnly(parcel) && notice === writtenAheadLine(parcel, t) ? 'timeline' : null);
  // Delivered where it stands, the card lets go of the flag it showed: the flag fades as the card shrinks to its new
  // height, so that the cards under it glide up.
  const turned = arrived && isDelivered(parcel.events);
  const unflagging = turned && Boolean(flag);
  const chip = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const flagged = chip.current;
    if (!unflagging || !flagged?.animate || !flagged.parentElement) return;
    const gap = parseFloat(getComputedStyle(flagged.parentElement).rowGap) || 0;
    const { height, marginTop, paddingTop, paddingBottom } = getComputedStyle(flagged);
    const leaving = flagged.animate([
      { height, marginTop, paddingTop, paddingBottom, opacity: 1 },
      { height: '0px', marginTop: `${-gap}px`, paddingTop: '0px', paddingBottom: '0px', opacity: 0 },
    ], { duration: 320, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'forwards' });
    return () => leaving.cancel();
  }, [unflagging]);
  const flagChip = flag && <span ref={chip} className={`parcel-card__notice${flag === outage ? ' parcel-card__notice--calm' : ''}`}
    data-leaving={unflagging ? '' : undefined}>{flagIcon}{flag}</span>;
  const row = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const ears = useRef<HTMLSpanElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const swipe = useRef<SwipeRow | null>(null);
  const [open, setOpen] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const latest = useRef({ parcel, onArchive, t });
  useEffect(() => { latest.current = { parcel, onArchive, t }; });
  const swipeable = Boolean(onArchive);
  useEffect(() => {
    if (!swipeable || !row.current || !button.current || !tray.current || !block.current || !ears.current || !action.current) return;
    const controller = bindSwipeRow({ row: row.current, card: button.current, tray: tray.current, block: block.current, ears: ears.current, action: action.current }, {
      // The next parcel takes the hero's place, so the page keeps its height.
      reflow: !hero,
      onOpenChange: setOpen,
      onArchiveStart: () => { setArchiveError(null); setArchiving(true); },
      onArchive: async () => {
        const { parcel, onArchive, t } = latest.current;
        try {
          await onArchive?.(parcel);
          return true;
        } catch (reason) {
          setArchiving(false);
          setArchiveError(userErrorMessage(reason, t, 'detail.archiveFailed'));
          return false;
        }
      },
    });
    swipe.current = controller;
    return () => { controller.destroy(); swipe.current = null; };
  }, [swipeable, hero]);
  const statusSummary = completionDate ? `${statusLabel} ${localizedDatePhrase(completionDate, t)}`
    : pickupPlace ? `${statusLabel} · ${pickupPlace}` : statusLabel;
  // A private note shows as a quiet mark after the name, and the row says so.
  const noted = hasNote(parcel);
  // While the reader's own list is searching, the name marks the match, and a match in the note shows its few words.
  const nameRanges = searchRanges(parcel.label ?? '', useListSearch());
  const noteHit = useNoteMatch(parcel.note, parcel.files?.map((file) => file.name) ?? []);
  const spokenName = noteHit ? `${parcelName}, ${t('note.title')}: ${noteHit.text}` : noted ? `${parcelName}, ${t('note.hasNote')}` : parcelName;
  const statusAria = expectedDelivery ? t('parcel.ariaExpected', { name: spokenName, status: statusSummary, date: expectedDelivery })
    : t('parcel.aria', { name: spokenName, status: statusSummary });
  const shownName = noted ? <NameWithMark name={parcelName} files={Boolean(parcel.files?.length)} ranges={nameRanges} />
    : <SearchMarked text={parcelName} ranges={nameRanges} />;
  const noteMatch = noteHit && <NoteMatch snippet={noteHit} className="parcel-card__note-match" />;

  // New since the parcel was last opened: a dot before the status line, which a screen reader hears first.
  const marked = useMarkNewUpdates() && hasNewUpdate(parcel);
  const described = [statusAria, sweeping && t('check.aria', { carrier: carrier.name }), unanswered,
    peekAiWords && t('peekAi.says', { words: peekAiWords }), !unflagging && flag, shopLine, stoppedWords, deliveryLabel].filter(Boolean).join('. ');
  const placedLabel = hero && !arrived ? `${t('app.nextUp')}: ${described}` : described;
  const label = marked ? `${t('parcel.newUpdate')}. ${placedLabel}` : placedLabel;
  // Always there, so it fades and the words slide back as it clears.
  const mark = <i className="parcel-card__new" data-on={marked ? '' : undefined} aria-hidden="true" />;

  const check = current?.stage === 'delivered' && <Icon name="check" />;
  useSweepInStep(button, sweeping);

  return <div ref={row} data-parcel-id={parcel.id} data-carrier={carrier.id} data-arrived={turned ? '' : arrived ? 'turning' : undefined} style={branding.style} className={`parcel-card-swipe${hero ? ' parcel-card-swipe--hero' : ''}`}>
    <div className="parcel-card-swipe__clip">
      {onArchive && <div ref={tray} className="parcel-card-swipe__tray">
        <div ref={block} className="parcel-card-swipe__block">
          <span ref={ears} className="parcel-card-swipe__ears" />
          <button ref={action} type="button" className="parcel-card-swipe__archive" aria-label={t('parcel.archiveAria', { name: parcelName })}
            aria-hidden={!open} tabIndex={open ? 0 : -1} disabled={archiving} onClick={() => swipe.current?.archive()}><Icon name="archive" /><span>{t('parcel.archive')}</span></button>
        </div>
      </div>}
      <button ref={button} type="button" className={`parcel-card${hero ? ' parcel-card--hero' : ''}${placed ? (hero ? ' parcel-card--map' : ' parcel-card--route') : ''}${parcel.archivedAt ? ' parcel-card--archived' : ''}`}
        disabled={archiving} aria-busy={archiving} aria-label={label}
        onClick={(event) => {
          if (swipe.current?.consumeClick()) return;
          if (fromShop) trackAction('shop-line-open', undefined, undefined, shopReason(fromShop));
          onOpen(parcel, event.currentTarget);
        }}>
        {hero ? <>
          {placed && <NextUpEngraving route={route} stage={current?.stage} />}
          <span className="parcel-card__hero-top"><CarrierMark carrier={carrier} /><span className="parcel-card__next-label">{t('app.nextUp')}</span></span>
          <span className="parcel-card__hero-main"><strong className="parcel-card__label">{shownName}</strong><ParcelStamp parcel={parcel} /></span>
          {noteMatch}
          <ShopCardLine line={shopLine} stopped={stoppedWords} />
          {deliveryLabel && <span className="parcel-card__sender">{deliveryLabel}</span>}
          <AutoCarrierNotice parcel={parcel} className="parcel-card__sender" />
          <span className="parcel-card__summary"><span className="parcel-card__state">{mark}{arrived && check}{stageWords}</span>{pickupPlace && <><span aria-hidden="true">·</span><span className="parcel-card__place">{pickupPlace}</span></>}{(expectedDelivery || (arrived && completionDate)) && <><span aria-hidden="true">·</span><span className={`parcel-card__eta${sweep}`} title={shownDateTitle}>{expectedDay || completionDate}</span></>}{peekAiWords && <><span aria-hidden="true">·</span><PeekAiPhrase words={peekAiWords} className="parcel-card__eta" /></>}{unanswered && <><span aria-hidden="true">·</span><span className="parcel-card__checked">{unanswered}</span></>}</span>
          {flagChip}
        </> : <>
          {placed && <CardRoute route={route} />}
          <span className="parcel-card__top"><CarrierMark carrier={carrier} />{peekAiWords
            ? <span className="parcel-card__dates">{expectedDay && <span className={`parcel-card__eta${sweep}`} title={estimateTitle}>{expectedDay}</span>}<PeekAiPhrase words={peekAiWords} /></span>
            : (expectedDay || completionDate) && <span className={completionDate ? 'parcel-card__completion' : `parcel-card__eta${sweep}`} title={shownDateTitle}>{expectedDay || completionDate}</span>}</span>
          <strong className="parcel-card__label">{shownName}</strong>
          {noteMatch}
          <ShopCardLine line={shopLine} stopped={stoppedWords} />
          {deliveryLabel && <span className="parcel-card__sender">{deliveryLabel}</span>}
          <AutoCarrierNotice parcel={parcel} className="parcel-card__sender" />
          {(!flag || parcelHasCarrierUpdate(parcel)) && <span className="parcel-card__state">{mark}{check}{stageWords}{pickupPlace && <><span aria-hidden="true">·</span><span className="parcel-card__place">{pickupPlace}</span></>}{unanswered && <><span aria-hidden="true">·</span><span className="parcel-card__checked">{unanswered}</span></>}</span>}
          {flagChip}
        </>}
      </button>
    </div>
    {footer}
    {archiveError && <p className="parcel-card__error" role="alert">{archiveError}</p>}
  </div>;
}
