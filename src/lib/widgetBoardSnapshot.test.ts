import { describe, expect, it } from 'vitest';
import en from '../../shared/locales/en.json';
import { translateMessage, type MessageKey, type Messages } from './messages';
import { widgetDataAt, type WidgetData, type WidgetLine, type WidgetSize, type WidgetView } from './widgetBoard';
import { widgetSnapshot, type WidgetWording } from './widgetBoardSnapshot';
import { readWidgetPictureFile, WIDGET_BOX, WIDGET_GAP } from './widgetPictures';
import type { ParcelWithEvents, Stage } from '../types';

const NOW = new Date(2026, 7, 5, 12).getTime();
const MIDNIGHT = new Date(2026, 7, 6).getTime();
const HOUR = 3_600_000;
const day = (offset: number) => {
  const date = new Date(2026, 7, 5 + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const wording: WidgetWording = {
  t: (key, variables) => translateMessage('en', key as MessageKey, variables, en as Messages),
  locale: 'en',
  languageTag: 'en-CH',
  use24HourTime: true,
  origin: 'https://peektracker.com',
  peekAi: false,
  theme: 'light',
};
const SIZES: WidgetSize[] = ['small', 'medium', 'large'];

function parcel(id: string, stage: Stage, extra: Partial<ParcelWithEvents> = {}, at = new Date(2026, 7, 5, 8)): ParcelWithEvents {
  return {
    id,
    trackingNumber: `TRACK${id}1`,
    label: id,
    carrier: 'swiss-post',
    createdAt: '2026-08-01T08:00:00Z',
    syncStatus: 'ok',
    events: [{ id: `event-${id}`, parcelId: id, stage, description: stage, occurredAt: at.toISOString() }],
    ...extra,
  };
}

const list = [
  parcel('Later', 'in_transit', { expectedDelivery: day(3) }),
  parcel('Missed', 'failed_attempt'),
  parcel('Tomorrow', 'in_transit', { expectedDelivery: day(1) }),
  parcel('Delivering', 'out_for_delivery'),
  parcel('Came', 'delivered'),
  { ...parcel('Put away', 'in_transit'), archivedAt: '2026-08-04T08:00:00Z' },
];
const many = (count: number) => Array.from({ length: count }, (_, index) => parcel(`Parcel ${index + 1}`, 'in_transit'));
const dataAt = (parcels: ParcelWithEvents[], at = NOW) => widgetDataAt(widgetSnapshot(parcels, wording, at), at)!;
const said = (line: WidgetLine) => line.kind === 'heading' ? `${line.title} ${line.count}` : line.kind === 'row' ? line.name : line.text;
const columns = (view: WidgetView) => view.columns.map((column) => column.lines.map(said));
const height = (length: string) => Number.parseInt(length, 10);

describe("the Widgets Board widget's words", () => {
  it('shows cards while a size holds them, twice as many as passes, more as rows, as the iPhone widget does', () => {
    const designs = (count: number) => SIZES.map((size) => dataAt(many(count))[size].design);
    expect(designs(0)).toEqual(['empty', 'empty', 'empty']);
    expect(designs(1)).toEqual(['cards', 'card', 'card']);
    expect(designs(2)).toEqual(['passes', 'cards', 'cards']);
    expect(designs(3)).toEqual(['rows', 'passes', 'cards']);
    expect(designs(4)).toEqual(['rows', 'passes', 'passes']);
    expect(designs(5)).toEqual(['rows', 'rows', 'passes']);
    expect(designs(7)).toEqual(['rows', 'rows', 'rows']);
  });

  it("puts the app list's Next up first on the cards and the passes, and the rows under the list's sections", () => {
    const data = dataAt(list);
    // Delivered this morning, it stays for a day; put away, it doesn't show.
    expect(data.large.columns[0]!.tiles.map((tile) => tile.name)).toEqual(['Delivering', 'Missed', 'Tomorrow', 'Later', 'Came']);
    // A medium widget writes them smaller to hold one more; a small one has no room for the headings.
    expect(columns(data.medium)).toEqual([[
      'Needs attention 1', 'Missed', 'Arriving today 1', 'Delivering', 'On the way 2', 'Tomorrow', 'Later', '+1 more',
    ]]);
    expect(data.medium.columns[0]!.lines.every((line) => line.compact)).toBe(true);
    expect(columns(data.small)).toEqual([['Missed', 'Delivering'], ['Tomorrow', '+2 more']]);
  });

  it("writes each row's stage and day as the app's list does, in the warning colour where it needs the reader", () => {
    const rows = dataAt(list).medium.columns[0]!.lines.flatMap((line) => line.kind === 'row' ? [line] : []);
    expect(rows.map((row) => [row.line, row.tone])).toEqual([
      ['Delivery attempted', 'Warning'],
      ['Out for delivery', 'Default'],
      ['In transit · expected tomorrow', 'Default'],
      ['In transit · expected Sat 8 Aug', 'Default'],
    ]);
    expect(rows[0]!.verb).toBe('parcel:Missed');
  });

  it('puts Peek AI’s “?” after a day it doubts, in place of a line of its own, while the reader shows Peek AI', () => {
    const doubted = [
      parcel('Label', 'registered', { expectedDelivery: day(1), peekAi: { says: 'later', why: 'label', carrier_day: day(1), sure: 0.62 } }),
      parcel('Missed', 'failed_attempt'),
    ];
    const tile = (shown: boolean) => widgetDataAt(widgetSnapshot(doubted, { ...wording, peekAi: shown }, NOW), NOW)!.medium.tiles.find((card) => card.name === 'Label')!;
    expect([tile(true).day, tile(true).ai]).toEqual(['Expected tomorrow?', '']);
    expect([tile(false).day, tile(false).ai]).toEqual(['Expected tomorrow', '']);
  });

  it('puts the day at the top of a card and a wide pass, and after the status on a small pass', () => {
    const two = [parcel('Tomorrow', 'in_transit', { expectedDelivery: day(1) }), parcel('Missed', 'failed_attempt')];
    const card = dataAt(two).medium.tiles.find((tile) => tile.name === 'Tomorrow')!;
    expect([card.status, card.day, card.tone]).toEqual(['In transit', 'Expected tomorrow', 'Default']);
    const small = dataAt(two).small.columns.flatMap((column) => column.tiles);
    // The one expected next goes first, as the app list's Next up.
    expect(small.map((tile) => [tile.name, tile.status, tile.day, tile.tone])).toEqual([
      ['Tomorrow', 'In transit · expected tomorrow', '', 'Default'],
      ['Missed', 'Delivery attempted', '', 'Warning'],
    ]);
  });

  it("opens an account's parcel in the app, and a visitor's at its link's page", () => {
    const verbs = (data: WidgetData) => [...data.medium.tiles.map((tile) => tile.verb), ...data.large.tiles.map((tile) => tile.verb),
      ...data.small.columns.flatMap((column) => column.lines.flatMap((line) => line.kind === 'row' ? [line.verb] : []))];
    const two = [parcel('k7Qm2xHd9RtW', 'in_transit'), parcel('m3Np8sVz4KcY', 'out_for_delivery')];
    expect(new Set(verbs(dataAt(two)))).toEqual(new Set(['parcel:k7Qm2xHd9RtW', 'parcel:m3Np8sVz4KcY']));
    const links = widgetDataAt(widgetSnapshot(two, { ...wording, links: true }, NOW), NOW)!;
    expect(new Set(verbs(links))).toEqual(new Set(['link:k7Qm2xHd9RtW', 'link:m3Np8sVz4KcY']));
  });

  it('calls a parcel without a name by its carrier', () => {
    const tiles = dataAt([
      parcel('', 'in_transit', { id: 'unnamed' }),
      parcel('', 'in_transit', { id: 'unknown', carrier: 'unknown' }),
    ]).medium.tiles;
    expect(tiles.map((tile) => tile.name).sort()).toEqual(['Parcel', 'Swiss Post']);
  });

  it("draws each parcel in its carrier's pictures, in both themes, from the app's own address", () => {
    const data = dataAt(list.slice(0, 1));
    const card = data.medium.tiles[0]!;
    expect(card.mark.light).toMatch(/^https:\/\/peektracker\.com\/widgets\/pictures\/mark\.swiss-post\.[a-z0-9]+\.light\.en\.png$/);
    expect(card.pip?.dark).toMatch(/\/pip\.swiss-post\.[a-z0-9]+\.dark\.shut\.png$/);
    // One parcel stands on its carrier's colour across the widget, in each theme and for a board that doesn't say.
    expect(data.medium.background.any).toMatch(/\/surface\.swiss-post\.[a-z0-9]+\.300x304\.0\.any\.png$/);
    const files = [...JSON.stringify(data).matchAll(/\/widgets\/pictures\/([^"]+)/g)].map(([, file]) => file!);
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) expect(readWidgetPictureFile(file)?.file).toBe(file);
  });

  it("fits each size's cards, passes and rows in its box", () => {
    for (const count of [1, 2, 3, 4, 5, 6, 7, 12]) {
      const data: WidgetData = dataAt([...list, ...many(count)].slice(0, count));
      for (const size of SIZES) {
        const view = data[size];
        const box = WIDGET_BOX.height[size];
        for (const column of view.design === 'cards' ? [{ tiles: view.tiles }] : view.columns) {
          const tiles = column.tiles.reduce((sum, tile, index) => sum + height(tile.height) + (index ? WIDGET_GAP : 0), 0);
          expect(tiles, `${count} in a ${size} widget`).toBeLessThanOrEqual(box);
        }
        for (const tile of [...view.tiles, ...view.columns.flatMap((column) => column.tiles)]) {
          expect(height(tile.foot)).toBeLessThan(height(tile.height));
          if (tile.pip) expect(height(tile.pip.height)).toBeLessThanOrEqual(height(tile.pip.room));
        }
      }
    }
  });

  it('words the next days ahead, so "tomorrow" reads "today" once it is, and lets a delivered parcel go after a day', () => {
    const snapshot = widgetSnapshot(list, wording, NOW);
    expect(snapshot.frames[0]!.from).toBe(0);
    expect(snapshot.frames[1]!.from).toBe(MIDNIGHT);
    const tomorrow = widgetDataAt(snapshot, MIDNIGHT + HOUR)!.large.columns[0]!.tiles.find((tile) => tile.name === 'Tomorrow');
    expect(tomorrow?.day).toBe('Expected today');
    const delivered = new Date(2026, 7, 5, 8).getTime() + 24 * HOUR;
    expect(snapshot.frames.map((frame) => frame.from)).toContain(delivered);
    expect(JSON.stringify(widgetDataAt(snapshot, delivered)!.large)).not.toContain('Came');
    // Seven midnights and the delivered parcel's day at most, each only where the words change.
    expect(snapshot.frames.length).toBeLessThanOrEqual(9);
    expect(new Set(snapshot.frames.map((frame) => JSON.stringify(frame.data))).size).toBe(snapshot.frames.length);
  });

  it('writes the same words for the same list later in the day, so an unchanged list writes nothing new', () => {
    expect(JSON.stringify(widgetSnapshot(list, wording, NOW + 60_000))).toBe(JSON.stringify(widgetSnapshot(list, wording, NOW)));
  });

  it("says what the app's list says when nothing is on the way, Pip over it where there is room", () => {
    const data = dataAt([parcel('Came', 'delivered', {}, new Date(2026, 7, 3, 8))]);
    expect(data.medium).toMatchObject({ design: 'empty', title: 'Nothing on the way right now', tiles: [], columns: [] });
    expect(data.medium.pip?.light).toMatch(/\/pip\.unknown\.[a-z0-9]+\.light\.shut\.png$/);
    expect(data.small.pip).toBeNull();
  });

  it("carries the page's theme for a board that doesn't say its own", () => {
    expect(widgetDataAt(widgetSnapshot(list, { ...wording, theme: 'dark' }, NOW), NOW)!.theme).toBe('dark');
  });

  it('keeps the first words while the clock is behind them, and has none without frames', () => {
    const data = (title: string) => ({ small: { title } }) as unknown as WidgetData;
    const snapshot = { frames: [{ from: 100, data: data('first') }, { from: 200, data: data('second') }] };
    expect(widgetDataAt(snapshot, 50)?.small.title).toBe('first');
    expect(widgetDataAt(snapshot, 150)?.small.title).toBe('first');
    expect(widgetDataAt(snapshot, 250)?.small.title).toBe('second');
    expect(widgetDataAt({ frames: [] }, 250)).toBeNull();
  });
});
