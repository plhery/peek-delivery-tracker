import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { useDateTitle } from '../lib/dateTitle';
import { dayAndTime, localizedCalendarDate, localizedClockTime, scanDate, timeZoneName } from '../lib/format';
import { countryFlag, countryName } from 'universal-parcel-scraper/app';
import { stageLabel, useI18n } from '../i18n';
import { useStepNameShown } from '../lib/returningShown';
import { scanPlace } from '../lib/scanPlace';
import { foreignWording, localizedScanWording, scanStep, stepsAbove } from '../lib/scanWording';
import { currentEvent, sortEventsDesc, withRelays } from '../lib/stages';
import type { EventPlace as EventPlaceData, PlannedEvent, TrackingEvent, WrittenPlace } from '../types';

/** A folded journal keeps this many days open, and this many more as one line each. */
const FOLD_FROM_EVENTS = 12;
const OPEN_DAYS = 2;
const LISTED_DAYS = 3;

/**
 * The whole journey grouped by local calendar day, newest first. With `fold`,
 * a long journey shows its newest days, the days before as one line each to
 * open, and keeps the oldest behind a button. One line opens it when the
 * carrier's site shows steps that are no scans: those it planned (`planned`)
 * and those it wrote in advance whose time has passed (`written`). It says
 * they're only predictions and keeps them folded behind it, apart from the
 * scans. For a carrier that writes its route ahead (`writtenAheadBy`, its name),
 * the line says it's that carrier's schedule, not real scans, and it shows even
 * with no step to list. With `planOpen`, the steps show at first, still greyed and
 * apart from the scans: the page says under the status that the carrier posts a
 * schedule (`writtenAheadLine`).
 */
export function TrackingJournal({ events: allEvents, planned = [], written = [], writtenAheadBy, planOpen = false, syncing = false, fold = false, returnHeld = false, sentBack = false, checkingWith }: {
  events: TrackingEvent[]; planned?: PlannedEvent[]; written?: PlannedEvent[]; writtenAheadBy?: string; planOpen?: boolean; syncing?: boolean; fold?: boolean;
  /** The server holds the parcel's return (`currentEvent`). */
  returnHeld?: boolean;
  /** The parcel reads "Sent back" (`wasSentBack`), and so does a scan of its return without words. */
  sentBack?: boolean;
  /** The carrier being asked right now (`useParcelCheck`): a placeholder row tops today's scans until it answers. */
  checkingWith?: string;
}) {
  const { languageTag, locale, t, use24HourTime } = useI18n();
  const dateTitle = useDateTitle();
  const [oldestShown, setOldestShown] = useState(false);
  const { listed: events, relays } = withRelays(allEvents);
  const current = currentEvent(events, returnHeld);
  const wording = (event: TrackingEvent) => localizedScanWording(event, t, locale) || scanStep(event, t, sentBack);
  const groups = new Map<string, { date: Date | null; events: TrackingEvent[] }>();
  for (const event of sortEventsDesc(events)) {
    const date = scanDate(event)?.date ?? null;
    const key = date ? `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}` : event.occurredAt;
    if (!groups.has(key)) groups.set(key, { date, events: [] });
    groups.get(key)!.events.push(event);
  }
  const now = new Date();
  const predicted = [...planned.filter((step) => plannedAhead(step, now.getTime())), ...written];
  const note = writtenAheadBy ? t('timeline.writtenAhead.note', { carrier: writtenAheadBy }) : t('timeline.predicted.note');
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const dayLabel = (date: Date | null, fallback: string) => !date ? fallback
    : sameDay(date, now) ? t('time.today') : sameDay(date, yesterday) ? t('time.yesterday')
      : localizedCalendarDate(date, languageTag, now.getTime());
  const updates = (count: number) => t(count === 1 ? 'detail.updateCount.one' : 'detail.updateCount.many', { count });
  // A carrier's run of the very same update shows as its newest scan, saying since when the parcel sat: the first
  // scan's time when that was on the newest's day, its day otherwise. A first scan dated by that day alone has neither to say.
  const sameSince = (event: TrackingEvent) => {
    const first = event.firstOfRun ? relays.get(event.id)?.find((row) => row.id === event.firstOfRun) : undefined;
    const start = first && scanDate(first);
    if (!start) return null;
    const end = scanDate(event);
    if (!end || !sameDay(start.date, end.date)) return t('timeline.sameSince.day', { day: localizedCalendarDate(start.date, languageTag, now.getTime()) });
    return start.timed ? t('timeline.sameSince.time', { time: localizedClockTime(start.date, languageTag, use24HourTime) }) : null;
  };
  // A line under a scan told on another day than it says that day: a carrier's notices stand under the scan the parcel
  // was left at, and the newest of them can be days younger.
  const relayLine = (row: TrackingEvent, event: TrackingEvent) => {
    const [told, at] = [scanDate(row), scanDate(event)];
    const words = wording(row);
    return !told || (at && sameDay(told.date, at.date)) ? words : `${words} · ${localizedCalendarDate(told.date, languageTag, now.getTime())}`;
  };
  const zone = useReaderTimeZone(languageTag);
  // The times are the reader's, wherever the carrier scanned: one quiet line says so under the history.
  const timed = events.some((event) => scanDate(event)?.timed) || predicted.some((step) => scanDate(step)?.timed);

  // A scan dated by its day alone can sort among the day before's scans, west of the carrier's zone.
  const days = [...groups].sort(([, a], [, b]) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
  const folded = fold && events.length > FOLD_FROM_EVENTS && days.length > OPEN_DAYS;
  const listed = folded && !oldestShown ? days.slice(0, OPEN_DAYS + LISTED_DAYS) : days;
  const oldest = days.slice(listed.length).reduce((count, [, group]) => count + group.events.length, 0);
  const todayFirst = listed[0]?.[1].date ? sameDay(listed[0][1].date, now) : false;
  // Screen readers hear the check from the page's status line; this row is only its picture.
  const ghost = checkingWith && <li className="tracking-journal__checking" aria-hidden="true">
    <span className="tracking-journal__checking-bar" />
    <div><p className="check-sweep">{t('check.with', { carrier: checkingWith })}</p></div>
  </li>;

  // A reader of another language than a carrier's words reads the scan's step above them.
  const steps = new Map(days.flatMap(([, group]) => [...stepsAbove(group.events, t, locale, sentBack)]));
  useStepNameShown(events[0]?.parcelId ?? '', (folded ? days.slice(0, OPEN_DAYS) : days).some(([, group]) => group.events.some(({ id }) => steps.has(id))));

  const scans = (group: { events: TrackingEvent[] }, top?: ReactNode) => <ol className="tracking-journal__events">
    {top}
    {group.events.map(event => {
      const when = scanDate(event);
      const isCurrent = event.id === current?.id;
      // A copy's words stay in sight, in case it was a scan of its own; words composed another way are the same words.
      const seen = new Set([wording(event).normalize('NFC')]);
      const relayed = (relays.get(event.id) ?? []).filter(row => {
        const words = wording(row).normalize('NFC');
        if (seen.has(words)) return false;
        seen.add(words);
        return true;
      });
      const since = sameSince(event);
      return <li key={event.id} className={isCurrent ? 'tracking-journal__current' : undefined} aria-current={isCurrent ? 'step' : undefined}>
        {/* A scan dated by its day alone has no time to show: the empty element draws a dot in its place (ParcelDetail.css). */}
        {when && !when.timed ? <time dateTime={event.day} />
          : <time dateTime={when ? event.occurredAt : undefined} title={dateTitle(when)}>{when ? localizedClockTime(when.date, languageTag, use24HourTime) : '—'}</time>}
        <div>
          {steps.has(event.id) && <p className="tracking-journal__step">{steps.get(event.id)}</p>}
          <p lang={foreignWording(event, t, locale)}>{syncing && isCurrent && event.stage === 'pending' ? t('timeline.syncing') : wording(event)}</p>
          {event.location?.trim() && <EventPlace location={event.location} placed={event.place} written={event.writtenPlace} />}
          {relayed.map(row => <p key={row.id} className="tracking-journal__relay">{relayLine(row, event)}</p>)}
          {since && <p className="tracking-journal__relay">{since}</p>}
        </div>
      </li>;
    })}
  </ol>;

  return <details className={use24HourTime ? 'tracking-journal' : 'tracking-journal tracking-journal--am-pm'} open>
    <summary><h2>{t('timeline.label')}</h2><span className="tracking-journal__count">{updates(events.length)}<svg aria-hidden="true" viewBox="0 0 20 20"><path d="m5 8 5 5 5-5" /></svg></span></summary>
    {predicted.length > 0 ? <PredictedSteps steps={predicted} note={note} open={planOpen} />
      : writtenAheadBy && <p className="tracking-journal__predicted-note">{note}</p>}
    {!events.length ? <p className="timeline-empty">{t(syncing ? 'timeline.emptySyncing' : 'timeline.empty')}</p>
      : <ol className="tracking-journal__days" aria-label={t('timeline.label')}>
        {ghost && !todayFirst && <li key="checking">
          <h3>{t('time.today')}</h3>
          <ol className="tracking-journal__events">{ghost}</ol>
        </li>}
        {listed.map(([key, group], index) => <li key={key}>
          {folded && index >= OPEN_DAYS && index < OPEN_DAYS + LISTED_DAYS ? <details className="tracking-journal__day">
            <summary><h3 title={dateTitle(group.date && { date: group.date })}>{dayLabel(group.date, key)}</h3><span className="tracking-journal__count">{updates(group.events.length)}<svg aria-hidden="true" viewBox="0 0 20 20"><path d="m8 5 5 5-5 5" /></svg></span></summary>
            {scans(group)}
          </details> : <>
            <h3 title={dateTitle(group.date && { date: group.date })}>{dayLabel(group.date, key)}</h3>
            {scans(group, index === 0 && todayFirst ? ghost : undefined)}
          </>}
        </li>)}
      </ol>}
    {oldest > 0 && <button type="button" className="tracking-journal__oldest" onClick={() => setOldestShown(true)}>
      <svg aria-hidden="true" viewBox="0 0 20 20"><path d="m5 8 5 5 5-5" /></svg>{t('link.showOldest.many', { count: oldest })}
    </button>}
    {timed && zone && <p className="tracking-journal__zone">{t('timeline.timeZone', { zone })}</p>}
  </details>;
}

const DAY_MS = 24 * 60 * 60 * 1000;

const never = () => () => undefined;

/**
 * The zone the reader's browser shows times in, named in the reader's language; null on the server and while the page
 * comes alive, which only know the server's zone: a page drawn there names none rather than a wrong one.
 */
function useReaderTimeZone(languageTag: string): string | null {
  return useSyncExternalStore(never, () => timeZoneName(languageTag), () => null);
}

/**
 * Whether a planned step's time is still ahead, as the server serves it (plannedSteps.ts): a step dated by its day
 * alone stands through that day, which starts at `occurredAt` in the carrier's zone. One whose time passes while the
 * page is open goes at the next render, so a carrier's pre-written "Delivered" never shows as planned for a time gone by.
 */
export function plannedAhead(step: Pick<PlannedEvent, 'occurredAt' | 'day' | 'expiresAt'>, now: number): boolean {
  if (step.expiresAt) return Date.parse(step.expiresAt) > now;
  const at = Date.parse(step.occurredAt);
  return Number.isFinite(at) && (step.day ? at + DAY_MS : at) > now;
}

/**
 * The steps the carrier's site shows that no scan confirms, behind one line (`note`) that says they're only predictions:
 * opened, they list newest first, greyed, each on a dashed mark instead of a time, with the day it was predicted for,
 * or, once that day has passed, the day it was written in advance for. They are no scans and count as no update.
 * `open` shows them at first.
 */
function PredictedSteps({ steps, note, open }: { steps: PlannedEvent[]; note: string; open: boolean }) {
  const { languageTag, locale, t, use24HourTime } = useI18n();
  const dateTitle = useDateTitle();
  const now = new Date();
  const offset = (days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days).toDateString();
  const when = (step: PlannedEvent) => {
    const scan = scanDate(step);
    if (!scan) return '';
    const { date, timed } = scan;
    const day = date.toDateString() === offset(0) ? t('time.today') : date.toDateString() === offset(1) ? t('time.tomorrow')
      : date.toDateString() === offset(-1) ? t('time.yesterday') : localizedCalendarDate(date, languageTag, now.getTime());
    return t(plannedAhead(step, now.getTime()) ? 'timeline.predicted.when' : 'timeline.writtenAhead.when',
      { when: timed ? dayAndTime(day, localizedClockTime(date, languageTag, use24HourTime), languageTag) : day });
  };
  const newestFirst = [...steps].sort((a, b) => (scanDate(b)?.date.getTime() ?? 0) - (scanDate(a)?.date.getTime() ?? 0));
  return <details className="tracking-journal__predicted" open={open}>
    <summary><span className="tracking-journal__predicted-note">{note}</span>{' '}
      <span className="tracking-journal__predicted-show">{t('timeline.predicted.show')}</span>
      <span className="tracking-journal__predicted-hide">{t('timeline.predicted.hide')}</span></summary>
    <ol className="tracking-journal__events">
      {newestFirst.map((step, index) => <li key={`${step.occurredAt}-${index}`}>
        <svg className="tracking-journal__predicted-mark" aria-hidden="true" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" /></svg>
        <div>
          <p>{localizedScanWording(step, t, locale) || stageLabel(t, step.stage)}</p>
          <time className="tracking-journal__predicted-when" dateTime={step.day ?? step.occurredAt} title={dateTitle(scanDate(step))}>{when(step)}</time>
          {step.location?.trim() && <EventPlace location={step.location} placed={step.place} written={step.writtenPlace} />}
        </div>
      </li>)}
    </ol>
  </details>;
}

/**
 * The flag leads and the country closes the place, named in the reader's language, as the server read the words
 * (`written`): a final code that is also a state or canton ("Haiger, DE", "Wilmington, DE") names a country only when
 * the scan was placed in that country or one of the parcel's countries writes its regions so. A place written in a
 * script other than Latin and the reader's own is named by the town it was placed in (`scanPlace`), a planned step's
 * as a scan's.
 */
function EventPlace({ location, placed, written }: { location: string; placed?: EventPlaceData | null; written?: WrittenPlace }) {
  const { languageTag, locale } = useI18n();
  const { country, place } = scanPlace(location, placed, locale, written);
  if (!country) return <span className="tracking-journal__location">{place}</span>;
  const name = countryName(country, languageTag);
  return <span className="tracking-journal__location">
    <span className="tracking-journal__flag" aria-hidden="true">{countryFlag(country)}</span>
    {place ? `${place}, ${name}` : name}
  </span>;
}
