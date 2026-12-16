import { carrierInfo, displayedCarrierId, type CarrierInfo } from './carriers';
import type { Locale } from './locale';
import { localizedDeliveryEstimate, type MessageKey, type Translate } from './messages';
import { isActiveParcel, nextPriorityParcel, prioritizeActiveParcels } from './parcelPriority';
import { localizedParcelCompletionDate, parcelDeliveryEstimate, parcelCompletionScan, parcelStatusLabel, shownCarrier } from './parcelStatus';
import { parcelPeekAi, peekAiCardWords, peekAiDoubts } from './peekAi';
import { pickupPoint } from './pickupPoint';
import { currentEvent, currentStage } from './stages';
import type { ParcelWithEvents } from '../types';
import type { WidgetData, WidgetLength, WidgetLine, WidgetPicture, WidgetSize, WidgetSnapshot, WidgetSurface, WidgetTile, WidgetTone, WidgetView } from './widgetBoard';
import {
  HALF_WIDTH,
  WIDGET_BOX,
  WIDGET_RADIUS,
  tileHeight,
  widgetPictureUrl,
  type WidgetPictureRequest,
  type WidgetSurfaceTheme,
  type WidgetTheme,
} from './widgetPictures';

/** How many midnights ahead the app words the widget, which then keeps the last words until the app opens again. */
const DAYS_AHEAD = 7;
/** How long a delivered parcel stays on the widget, as on the iPhone's. */
const DELIVERED_STAYS = 86_400_000;
/** The cards each size holds: one, two one above the other, three. Twice as many parcels are passes, more are rows. */
const CARDS: Record<WidgetSize, number> = { small: 1, medium: 2, large: 3 };
/** The board's type: the line heights of its small, default and large text. */
const LINE = { small: 16, default: 20, large: 28 };
/** The room above and below the words on a card and on a pass; the template frames their sides by a card's. */
const CARD_INSET = 10;
const PASS_INSET = 8;
/** The board's spacings the layouts use, by name. */
const SPACING = { None: 0, Small: 8, Default: 12 } as const;
type Spacing = keyof typeof SPACING;
const px = (value: number): WidgetLength => `${Math.round(value)}px`;
const NO_SURFACE: WidgetSurface = { light: '', dark: '', any: '' };

export interface WidgetWording {
  t: Translate;
  locale: Locale;
  languageTag: string;
  use24HourTime: boolean;
  /** The app's own address, which the widget's pictures come from. */
  origin: string;
  /** Whether Peek AI's words show, as Settings has it. */
  peekAi: boolean;
  /** The theme of the app's page, for a board that doesn't say its own. */
  theme: WidgetTheme;
  /** The parcels are a visitor's links, each opened at its own page, rather than an account's. */
  links?: boolean;
}

/**
 * The widget's words for the account's parcels, or a visitor's: at `now`, then at each moment they change while the app stays closed,
 * the next midnights, the end of each delivery round, and when a delivered parcel leaves the widget.
 */
export function widgetSnapshot(parcels: ParcelWithEvents[], wording: WidgetWording, now = Date.now()): WidgetSnapshot {
  const frames: WidgetSnapshot['frames'] = [];
  let last = '';
  for (const at of changeMoments(parcels, now)) {
    const data = widgetData(parcels, wording, at);
    const written = JSON.stringify(data);
    if (written === last) continue;
    last = written;
    // The first words hold from whenever the worker draws them, so a list that has not changed writes the same.
    frames.push({ from: at === now ? 0 : at, data });
  }
  return { frames };
}

function changeMoments(parcels: ParcelWithEvents[], now: number): number[] {
  const day = new Date(now);
  const midnights = Array.from({ length: DAYS_AHEAD }, (_, index) => (
    new Date(day.getFullYear(), day.getMonth(), day.getDate() + index + 1).getTime()
  ));
  const ends = parcels.flatMap((parcel) => [
    Date.parse(parcel.deliveryRoundOverAt ?? parcel.deliveryRoundEndsAt ?? ''),
    // when a round that recorded no delivery starts naming its day
    Date.parse(parcel.deliveryRoundEndsAt ?? ''),
    (parcelCompletionScan(parcel)?.date.getTime() ?? Number.NaN) + DELIVERED_STAYS,
  ]).filter((end) => Number.isFinite(end) && end > now && end < midnights[midnights.length - 1]);
  return [now, ...new Set([...midnights, ...ends])].sort((first, second) => first - second);
}

type SectionKind = 'attention' | 'today' | 'active' | 'delivered';
const SECTION_TITLES: Record<SectionKind, MessageKey> = {
  attention: 'app.needsAttention', today: 'app.arrivingToday', active: 'app.onTheWaySection', delivered: 'app.pastDeliveries',
};

/** A parcel as the widget words it. */
interface Shown {
  id: string;
  /** What a tap on it asks the worker: its parcel in the app, or its link's page. */
  verb: string;
  carrier: CarrierInfo;
  name: string;
  /** Its stage, and where to pick it up. */
  status: string;
  /** The day it is expected, or the one it arrived; empty without. */
  day: string;
  ai: string;
  tone: WidgetTone;
  delivered: boolean;
}

/**
 * The parcels at `at`, as cards show them, the app list's Next up first, and under the list's sections: those on their
 * way, then those delivered in the last day, the latest first.
 */
function widgetData(parcels: ParcelWithEvents[], wording: WidgetWording, at: number): WidgetData {
  const next = nextPriorityParcel(parcels, at);
  const { attention, arrivingToday, onTheWay } = prioritizeActiveParcels(parcels.filter(isActiveParcel), at);
  const delivered = parcels
    .filter((parcel) => !parcel.archivedAt && currentStage(parcel.events, parcel.returnHeld) === 'delivered')
    .map((parcel) => ({ parcel, when: parcelCompletionScan(parcel)?.date.getTime() ?? Number.NaN }))
    .filter(({ when }) => at - when < DELIVERED_STAYS)
    .sort((first, second) => second.when - first.when)
    .map(({ parcel }) => parcel);
  const nextFirst = (list: ParcelWithEvents[]) => next && list.some((parcel) => parcel.id === next.id)
    ? [next, ...list.filter((parcel) => parcel.id !== next.id)] : list;
  const sections = ([
    ['attention', nextFirst(attention.map(({ parcel }) => parcel))],
    ['today', nextFirst(arrivingToday)],
    ['active', nextFirst(onTheWay)],
    ['delivered', delivered],
  ] as const).filter(([, list]) => list.length)
    .map(([kind, list]) => ({ kind, parcels: list.map((parcel) => shownParcel(parcel, kind, wording, at)) }));
  const listed = sections.flatMap((section) => section.parcels);
  const cards = [...listed.filter((parcel) => parcel.id === next?.id), ...listed.filter((parcel) => parcel.id !== next?.id)];
  const view = (size: WidgetSize) => widgetView(size, cards, sections, wording);
  return { small: view('small'), medium: view('medium'), large: view('large'), theme: wording.theme };
}

function shownParcel(parcel: ParcelWithEvents, section: SectionKind, wording: WidgetWording, at: number): Shown {
  const { t, locale, languageTag, use24HourTime } = wording;
  const carrier = shownCarrier(parcel, carrierInfo(displayedCarrierId(parcel), locale), t, locale);
  const current = currentEvent(parcel.events, parcel.returnHeld);
  const pickupPlace = current?.stage === 'ready_for_pickup' ? pickupPoint(parcel.pickupPoint)?.name : undefined;
  const estimate = parcelDeliveryEstimate(parcel, at);
  const expected = estimate ? localizedDeliveryEstimate(parcel.expectedDeliveryFrom, estimate, t, languageTag, at, use24HourTime) : null;
  const completion = localizedParcelCompletionDate(parcel, languageTag, t, at);
  const ai = wording.peekAi && !completion ? parcelPeekAi(parcel, at) : null;
  // Peek AI's doubt on the carrier's date is a "?" after that date, as on the cards: a widget has no line to spare.
  const doubted = peekAiDoubts(ai);
  const expectedDay = expected && t(doubted ? 'peekAi.doubted' : 'parcel.expectedDay', doubted ? { date: t('parcel.expectedDay', { date: expected }) } : { date: expected });
  return {
    id: parcel.id,
    verb: `${wording.links ? 'link' : 'parcel'}:${parcel.id}`,
    carrier: carrierInfo(carrier.id, locale),
    name: parcel.label?.trim() || (carrier.id === 'unknown' ? t('common.parcel') : carrier.name),
    status: [parcelStatusLabel(parcel, t, locale, languageTag, at), pickupPlace].filter(Boolean).join(' · '),
    day: expectedDay || completion || '',
    ai: ai && !doubted ? t('peekAi.says', { words: peekAiCardWords(ai, expected ? estimate : null, { t, languageTag, use24HourTime, now: at }) }) : '',
    tone: section === 'attention' ? 'Warning' : 'Default',
    delivered: section === 'delivered',
  };
}

/** The words as they open a line: "tomorrow" takes a capital there. */
function opening(text: string, languageTag: string): string {
  return text.slice(0, 1).toLocaleUpperCase(languageTag) + text.slice(1);
}

function widgetView(size: WidgetSize, cards: Shown[], sections: Array<{ kind: SectionKind; parcels: Shown[] }>, wording: WidgetWording): WidgetView {
  const blank: WidgetView = { design: 'empty', background: NO_SURFACE, tiles: [], columns: [], title: '', description: '', pip: null };
  const pictures = widgetPictures(wording);
  const count = cards.length;
  if (!count) {
    const { t } = wording;
    return { ...blank, title: t('app.noneOnWay'), description: t('app.emptyDescription'),
      pip: size === 'small' ? null : pictures.pip(carrierInfo('unknown'), false) };
  }
  const background = count === 1 ? pictures.surface(cards[0].carrier, WIDGET_BOX.outer.width, WIDGET_BOX.outer.height[size], 0) : NO_SURFACE;
  if (count === 1 && size !== 'small') return { ...blank, design: 'card', background, tiles: [loneCard(size, cards[0], pictures, wording)] };
  if (count <= CARDS[size]) {
    return { ...blank, design: 'cards', background, tiles: cards.map((parcel, index) => card(size, parcel, index, count, pictures, wording)) };
  }
  if (count <= CARDS[size] * 2) {
    const passes = cards.map((parcel, index) => pass(size, parcel, index, count, pictures, wording));
    return { ...blank, design: 'passes', columns: size === 'small' ? passes.map((tile) => ({ tiles: [{ ...tile, spacing: 'None' }], lines: [] })) : [{ tiles: passes, lines: [] }] };
  }
  return { ...blank, design: 'rows', columns: rows(size, sections, pictures, wording) };
}

type Pictures = ReturnType<typeof widgetPictures>;

function widgetPictures({ origin, locale }: WidgetWording) {
  const both = (request: (theme: WidgetTheme) => WidgetPictureRequest): WidgetPicture => ({
    light: widgetPictureUrl(origin, request('light')), dark: widgetPictureUrl(origin, request('dark')),
  });
  return {
    /** A carrier not known yet has its truck alone. */
    mark: (carrier: CarrierInfo) => both((theme) => carrier.id === 'unknown' ? { kind: 'truck', carrier, theme } : { kind: 'mark', carrier, theme, locale }),
    truck: (carrier: CarrierInfo) => both((theme) => ({ kind: 'truck', carrier, theme })),
    pip: (carrier: CarrierInfo, open: boolean) => both((theme) => ({ kind: 'pip', carrier, theme, open })),
    surface: (carrier: CarrierInfo, width: number, height: number, radius: number): WidgetSurface => {
      const url = (theme: WidgetSurfaceTheme) => widgetPictureUrl(origin, { kind: 'surface', carrier, theme, width, height, radius });
      return { light: url('light'), dark: url('dark'), any: url('any') };
    },
  };
}

/** Pip's width for his height. */
const pipWidth = (height: number) => height * 300 / 310;

function tile(parcel: Shown, pictures: Pictures, wording: WidgetWording): Pick<WidgetTile, 'verb' | 'name' | 'status' | 'day' | 'ai' | 'tone' | 'mark'> {
  return {
    verb: parcel.verb,
    name: parcel.name,
    status: opening(parcel.status, wording.languageTag),
    day: opening(parcel.day, wording.languageTag),
    ai: parcel.ai,
    tone: parcel.tone,
    mark: pictures.mark(parcel.carrier),
  };
}

/**
 * A card that fills a medium or large widget, on the carrier's colour behind the whole widget: the mark and the day at
 * the top, Pip, then the name in large type, the status and Peek AI's words at the foot.
 */
function loneCard(size: WidgetSize, parcel: Shown, pictures: Pictures, wording: WidgetWording): WidgetTile {
  const box = WIDGET_BOX.height[size];
  const room = box - LINE.small - LINE.large - LINE.default - (parcel.ai ? LINE.small : 0);
  const height = Math.min(room - 16, size === 'large' ? 200 : 140);
  return {
    ...tile(parcel, pictures, wording), surface: NO_SURFACE, spacing: 'None', height: px(box), foot: px(box - LINE.small), inset: false, wide: false,
    pip: { ...pictures.pip(parcel.carrier, parcel.delivered), width: px(pipWidth(height)), height: px(height), room: px(room) },
  };
}

/**
 * A card: the mark and the day across the top, the name and the status at the foot, and Pip beside them; Peek AI's
 * words under the status where the card has room. One in a small widget fills it, on the carrier's colour behind the
 * whole widget; two or three stand one above the other, each on its own.
 */
function card(size: WidgetSize, parcel: Shown, index: number, count: number, pictures: Pictures, wording: WidgetWording): WidgetTile {
  const alone = count === 1;
  const height = alone ? WIDGET_BOX.height[size] : tileHeight(size, count);
  const foot = height - (alone ? 0 : 2 * CARD_INSET) - LINE.small;
  const ai = parcel.ai && LINE.default + 2 * LINE.small <= foot ? parcel.ai : '';
  const pip = Math.min(foot - 12, 96);
  return {
    ...tile(parcel, pictures, wording), ai,
    surface: alone ? NO_SURFACE : pictures.surface(parcel.carrier, WIDGET_BOX.width, height, WIDGET_RADIUS.card),
    spacing: index ? 'Small' : 'None', height: px(height), foot: px(foot), inset: !alone, wide: false,
    pip: { ...pictures.pip(parcel.carrier, parcel.delivered), width: px(pipWidth(pip)), height: px(pip), room: px(foot) },
  };
}

/**
 * A pass, on its carrier's colour: two side by side in a small widget, the mark over the name and the status with its
 * day; else one above another, the mark beside the day and the name beside the status, filling the widget.
 */
function pass(size: WidgetSize, parcel: Shown, index: number, count: number, pictures: Pictures, wording: WidgetWording): WidgetTile {
  const half = size === 'small';
  const height = half ? WIDGET_BOX.height.small : tileHeight(size, count);
  return {
    ...tile(parcel, pictures, wording),
    ...(half ? { status: opening([parcel.status, parcel.day].filter(Boolean).join(' · '), wording.languageTag), day: '' } : {}),
    ai: '',
    surface: pictures.surface(parcel.carrier, half ? HALF_WIDTH : WIDGET_BOX.width, height, WIDGET_RADIUS.pass),
    spacing: index && !half ? 'Small' : 'None', height: px(height), foot: px(height - 2 * PASS_INSET - LINE.small),
    inset: true, wide: !half, pip: null,
  };
}

/** About how tall each line is, against a row, which splits a small widget's two columns evenly. */
const WEIGHT: Record<WidgetLine['kind'], number> = { heading: .6, row: 1, more: .5 };

type Line = { kind: 'heading'; section: SectionKind; count: number } | { kind: 'row'; parcel: Shown } | { kind: 'more'; count: number };

/** The first `count` parcels under their sections' headings, if the widget has room for them, then a line for the others. */
function lines(sections: Array<{ kind: SectionKind; parcels: Shown[] }>, count: number, headings: boolean): Line[] {
  const shown: Line[] = [];
  let left = count;
  for (const section of sections) {
    if (left <= 0) break;
    if (headings) shown.push({ kind: 'heading', section: section.kind, count: section.parcels.length });
    shown.push(...section.parcels.slice(0, left).map((parcel) => ({ kind: 'row' as const, parcel })));
    left -= Math.min(left, section.parcels.length);
  }
  const more = sections.reduce((total, section) => total + section.parcels.length, 0) - (count - left);
  return more > 0 ? [...shown, { kind: 'more', count: more }] : shown;
}

/**
 * A small widget's two columns, about as tall as each other, read down the first then the second; a single line
 * takes one. The line that counts the parcels left out ends the second, as they would follow its last row.
 */
function columns(shown: Line[]): Line[][] {
  const total = shown.reduce((sum, line) => sum + WEIGHT[line.kind], 0);
  let split = 0;
  let height = 0;
  while (split < shown.length - 1 && height + WEIGHT[shown[split].kind] / 2 < total / 2) {
    height += WEIGHT[shown[split].kind];
    split += 1;
  }
  return split === 0 ? [shown] : [shown.slice(0, split), shown.slice(split)];
}

/** The space above a line: none at the top of a column or under a heading, more above a heading than between rows. */
function spacing(line: Line, before: Line | undefined): Spacing {
  if (!before || before.kind === 'heading') return 'None';
  return line.kind === 'heading' ? 'Default' : 'Small';
}

function columnHeight(column: Line[], compact: boolean): number {
  return column.reduce((sum, line, index) => sum + SPACING[spacing(line, column[index - 1])]
    + (line.kind === 'row' ? (compact ? 2 * LINE.small : LINE.default + LINE.small) : LINE.small), 0);
}

/**
 * Rows under the app list's sections, each marked with its carrier's truck, as many as the widget holds, then a line
 * for the others: down two columns without the headings in a small widget, down one with them in the others. A medium
 * widget writes them in smaller type where that shows more of them, as the iPhone's does; a small one always does.
 */
function rows(size: WidgetSize, sections: Array<{ kind: SectionKind; parcels: Shown[] }>, pictures: Pictures, wording: WidgetWording): WidgetView['columns'] {
  const total = sections.reduce((sum, section) => sum + section.parcels.length, 0);
  const box = WIDGET_BOX.height[size];
  const types = size === 'small' ? [true] : size === 'medium' ? [false, true] : [false];
  const layout = (count: number, compact: boolean) => {
    const shown = lines(sections, count, size !== 'small');
    return { columns: size === 'small' ? columns(shown) : [shown], compact };
  };
  let chosen = layout(1, types[types.length - 1]);
  search: for (let count = Math.min(total, size === 'small' ? 6 : 24); count >= 1; count -= 1) {
    for (const compact of types) {
      const tried = layout(count, compact);
      if (tried.columns.every((column) => columnHeight(column, compact) <= box)) {
        chosen = tried;
        break search;
      }
    }
  }
  const { t, languageTag } = wording;
  const { compact } = chosen;
  return chosen.columns.map((column) => ({
    tiles: [],
    lines: column.map((line, index): WidgetLine => {
      const above = spacing(line, column[index - 1]);
      // A heading and the count of the others open the list.
      if (line.kind === 'heading') {
        return { kind: 'heading', spacing: above, verb: 'open', compact, title: t(SECTION_TITLES[line.section]), count: String(line.count) };
      }
      if (line.kind === 'more') return { kind: 'more', spacing: above, verb: 'open', compact, text: t('widget.listMore.many', { count: line.count }) };
      const { parcel } = line;
      return {
        kind: 'row', spacing: above, verb: parcel.verb, compact, name: parcel.name, tone: parcel.tone,
        line: opening([parcel.status, parcel.day].filter(Boolean).join(' · '), languageTag), truck: pictures.truck(parcel.carrier),
      };
    }),
  }));
}
