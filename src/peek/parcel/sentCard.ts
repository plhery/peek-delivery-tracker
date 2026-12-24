import type { CardCarrier } from '../../lib/carrierAnswers';
import type { Locale } from '../../lib/locale';
import type { ParcelAttention } from '../../lib/parcelPriority';
import { attentionLabel, autoChangeLine } from '../../lib/parcelStatus';
import { returnInProgress, wasSentBack } from '../../lib/stages';
import type { Stage } from '../../types';
import { sentCardReader } from '../earlyRead';
import { firstCheckLanded, type ParcelLinkView } from '../linkModel';
import { plainCard, type PageWording, type ParcelCard } from './parcelCard';

/** A line of the card: its words, or the shape of words only the reader's browser can write (`shapeOf`), whose room it keeps. */
export type SentLine = string | { shape: string };

/** Where the card is drawn, on a phone and on a screen with room for two columns. */
type Layout = Pick<ParcelCard, 'figure' | 'beside'>;

/** The card as some readers see it, by the day and the clock they read it on (`sentCardReader`). */
export interface SentFace {
  readers: string[];
  carrier: CardCarrier;
  delivery: CardCarrier | null;
  stage: Stage | null;
  written: Stage | null;
  returning: boolean;
  sentBack: boolean;
  headline: string;
  detail: SentLine | null;
  detailMuted: boolean;
  notes: SentLine[];
  /** The line on a carrier Peek corrected a moment ago. */
  changed: string | null;
  flag: { reason: ParcelAttention; words: SentLine } | null;
  outage: string | null;
  /** Above the card: that the link was shared with the reader, and until when it works. */
  shared: SentLine;
  phone: Layout;
  wide: Layout;
}

/**
 * A parcel's card as the server sends it with the page: what the card draws and nothing else about the parcel, so
 * neither its number, nor a scan, a place or a name is in the page's data.
 */
export interface SentCard {
  /** The language its words are in. */
  locale: Locale;
  /** One where every reader sees the same; each reader is in one at most. */
  faces: SentFace[];
}

/** The offsets from UTC the places of the world keep, in minutes. */
const OFFSETS = [
  ...Array.from({ length: 27 }, (_, hour) => (hour - 12) * 60),
  -570, -210, -150, 210, 270, 330, 345, 390, 525, 570, 630, 765, 825,
];
/**
 * The languages Safari writes dates in otherwise than the server: "Чт 2 марта" for "чт 2 мар", "1月1日 周四" for
 * "1月1日周四". Outside English, so it does the hours of a 12-hour clock: "1:07 PM" for "1:07 p.m.".
 */
const OWN_DATES: ReadonlySet<Locale> = new Set(['ru', 'zh']);
const MINUTE = 60_000;
const DAY = 86_400_000;
const INSTANT = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})/g;

/** The same story read `minutes` further east: every moment is that much later on the server's clock, and a day stays that day. */
function movedEast(view: ParcelLinkView, minutes: number): ParcelLinkView {
  if (!minutes) return view;
  return JSON.parse(JSON.stringify(view).replace(INSTANT, (instant) => {
    const at = Date.parse(instant);
    return Number.isNaN(at) ? instant : new Date(at + minutes * MINUTE).toISOString();
  })) as ParcelLinkView;
}

/** The room a line takes, without what it says: a letter and a digit for each of its own. */
function shapeOf(line: string): string {
  return line.replace(/\p{Script=Han}/gu, '口').replace(/(?!口)\p{L}/gu, 'n').replace(/\p{N}/gu, '0');
}

/** What a card shows of a carrier, without the rest of its catalog entry. */
const only = ({ id, name, color }: CardCarrier): CardCarrier => ({ id, name, color });

type SentWording = PageWording & {
  locale: Locale;
  /** Whether Peek AI doubts the carrier's date: the page writes that beside it. */
  doubted: () => boolean;
};

/** The card one reader sees, `minutes` east of UTC, or null where it needs more than text. */
function faceAt(view: ParcelLinkView, minutes: number, wording: SentWording): Omit<SentFace, 'readers'> | null {
  const { t, locale, languageTag } = wording;
  // The server's own zone is one of them: its offset is taken off.
  const east = minutes + new Date(wording.now).getTimezoneOffset();
  const now = wording.now + east * MINUTE;
  const seen = movedEast(view, east);
  const card = plainCard({ view: seen, trouble: null, name: null, shop: null, offline: false, wide: false }, { checking: !firstCheckLanded(view), previousEstimate: null },
    { t, locale, languageTag, now, get use24HourTime() { return wording.use24HourTime; } });
  if (!card) return null;
  const layoutOn = (wide: boolean): Layout => { const { figure, beside } = card.layoutOn(wide); return { figure, beside }; };
  const { parcel } = view;
  return {
    carrier: only(card.displayed), delivery: card.delivering && only(card.delivering),
    stage: card.stage, written: card.writtenStep?.stage ?? null, returning: returnInProgress(parcel), sentBack: wasSentBack(parcel),
    headline: card.headline, detail: card.detail && wording.doubted() ? { shape: shapeOf(card.detail) } : card.detail, detailMuted: !!card.passedDay,
    notes: card.notes, changed: autoChangeLine(parcel, t, locale, wording.now),
    flag: card.outageFlag || !card.flag ? null : { reason: card.flag, words: attentionLabel(card.flag, seen.parcel, t, languageTag, now) }, outage: card.outageFlag,
    shared: card.worksUntil ? t('share.withYouUntil', { date: card.worksUntil }) : t('share.withYou'),
    phone: layoutOn(false), wide: layoutOn(true),
  };
}

/** One card for all of `faces`: a line they don't agree on is sent as its shape. Null where they differ in more than that. */
function agreed(faces: readonly (Omit<SentFace, 'readers'> | null)[]): Omit<SentFace, 'readers'> | null {
  const [first] = faces;
  if (!first || faces.some((face) => !face)) return null;
  const all = faces as Omit<SentFace, 'readers'>[];
  const line = <Line extends SentLine | null>(read: (face: Omit<SentFace, 'readers'>) => Line): Line => {
    const words = read(first);
    return typeof words !== 'string' || all.every((face) => read(face) === words) ? words : { shape: shapeOf(words) } as Line;
  };
  // What no line can wait for: the headline, and which lines there are.
  const frame = (face: Omit<SentFace, 'readers'>) => JSON.stringify({
    ...face, detail: face.detail !== null, notes: face.notes.length, flag: face.flag?.reason, shared: null,
  });
  if (all.some((face) => frame(face) !== frame(first))) return null;
  return {
    ...first, detail: line((face) => face.detail), notes: first.notes.map((_, index) => line((face) => face.notes[index])),
    flag: first.flag && { ...first.flag, words: line((face) => face.flag!.words) }, shared: line((face) => face.shared),
  };
}

/** The card without its dates, which the reader's browser may write in other letters: their lines go as shapes. Null for a headline with one. */
function undated(face: Omit<SentFace, 'readers'>): Omit<SentFace, 'readers'> | null {
  // A time on a 24-hour clock is written alike everywhere.
  const dated = (words: string) => /\p{N}/u.test(words.replace(/\d{2}:\d{2}/g, ''));
  const line = <Line extends SentLine | null>(words: Line): Line => typeof words === 'string' && dated(words) ? { shape: shapeOf(words) } as Line : words;
  return dated(face.headline) ? null : {
    ...face, detail: line(face.detail), notes: face.notes.map(line), flag: face.flag && { ...face.flag, words: line(face.flag.words) }, shared: line(face.shared),
  };
}

/**
 * The card a visitor who opens the link sees first, for whoever they are: the server knows neither the reader's time zone
 * nor their clock. It is drawn as in every zone of the world and on both clocks, once for the readers of each day and
 * clock that see it alike: their browser picks its own (`EARLY_READ_BOOTSTRAP`). A line that still depends on the hour
 * where it is read, or that browsers write each their own way, goes as its shape, for the page to write. Readers whose
 * whole card would depend on it are left out; null where that is everyone, for a card that needs more than text
 * (`plainCard`), and for the owner, whose page says more.
 */
export function sentCard(view: ParcelLinkView, wording: Omit<SentWording, 'use24HourTime'>): SentCard | null {
  if (view.link.role === 'owner' || view.link.gift) return null;
  const { now } = wording;
  let doubt: boolean | undefined;
  const words = { ...wording, doubted: () => doubt ??= wording.doubted() };
  const faces = new Map<string, SentFace>();
  const today = Math.floor(now / DAY);
  for (const day of [-1, 0, 1]) {
    const there = OFFSETS.filter((minutes) => Math.floor((now + minutes * MINUTE) / DAY) - today === day);
    // Most cards name no hour: they are the same on both clocks.
    let tellsHours = false;
    const on = (use24HourTime: boolean) => {
      const face = agreed(there.map((minutes) => faceAt(view, minutes, { ...words, get use24HourTime() { tellsHours = true; return use24HourTime; } })));
      return face && OWN_DATES.has(wording.locale) ? undated(face) : face;
    };
    const face24 = on(true);
    // Outside English, a line that reads otherwise on the 12-hour clock is left to the page (`OWN_DATES`).
    const face12 = !tellsHours ? face24 : wording.locale === 'en' ? on(false) : agreed([on(false), face24]);
    for (const [use24HourTime, face] of [[true, face24], [false, face12]] as const) {
      if (!face) continue;
      const reader = sentCardReader(day, use24HourTime);
      const same = JSON.stringify(face);
      const known = faces.get(same);
      if (known) known.readers.push(reader); else faces.set(same, { readers: [reader], ...face });
    }
  }
  return faces.size ? { locale: wording.locale, faces: [...faces.values()] } : null;
}
