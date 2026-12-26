import { readFileSync } from 'node:fs';
import { act, cleanup, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, loadMessages } from '../../i18n';
import '../../lib/carriers';
import { SUPPORTED_LOCALES, type Locale } from '../../lib/locale';
import { languageTags, translateMessage } from '../../lib/messages';
import { CLOCK_STORAGE_KEY } from '../../lib/units';
import { ago, day, JOURNEYS, journey, PARCELS, stateOf } from '../../test/parcelCards';
import { LINK_ID, testView } from '../../test/parcelLinks';
import { EARLY_READ_BOOTSTRAP, SENT_CARD_MARK, SENT_CARD_READERS, SENT_CARD_WITHHELD } from '../earlyRead';
import type { ParcelLinkView } from '../linkModel';
import { ParcelPage } from '../ParcelPage';
import { sentCard } from './sentCard';
import { SentPage } from './SentPage';

// Late enough in the day that it is tomorrow already for some readers. Before the parcels are written, which are dated from it.
vi.hoisted(() => vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2026-12-10T11:30:00Z') }));
afterAll(() => { vi.useRealTimers(); });

/** Where the reader is: the server is at none of them. */
const PLACES = ['Europe/Zurich', 'America/Los_Angeles', 'Asia/Kolkata', 'Pacific/Auckland', 'Pacific/Honolulu', 'America/St_Johns', 'UTC'];
const messages = Object.fromEntries(await Promise.all(SUPPORTED_LOCALES.map(async (locale) => [locale, await loadMessages(locale)] as const)));
const sent = (view: ParcelLinkView, locale: Locale = 'en', doubted = false) => sentCard(view, {
  t: (key, variables) => translateMessage(locale, key, variables, messages[locale]), locale, languageTag: languageTags[locale], now: Date.now(), doubted: () => doubted,
});

/** Why a parcel goes back is in a scan's words, which only the whole page has: its start leaves it (`EarlyParcel`). */
const WITH_WHY = { ...PARCELS, 'on its way back, with why': { returnScan: 'event-1', returnReasonScan: 'event-0' } };
const CASES = Object.entries(JOURNEYS).flatMap(([journeyName, stages], row) => Object.entries(WITH_WHY).map(([parcelName, parcel], column) => {
  const turn = row + column;
  const view = testView({ owner: false, parcel: { checkedAt: ago(.1), lastSyncedAt: ago(.1), createdAt: ago(200), ...parcel, fromShop: undefined } });
  view.parcel.events = journey(stages, turn % 2 === 0, turn % 5 === 0);
  return { title: `${journeyName}, ${parcelName}`, view, wide: turn % 4 === 1, locale: SUPPORTED_LOCALES[turn % SUPPORTED_LOCALES.length] };
}));

const onWidth = (wide: boolean) => vi.stubGlobal('matchMedia', (query: string) => ({ matches: wide && query.includes('min-width'), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
/** Opens the page there, on that clock, and runs its first script: how it marks the reader. */
function openedIn(place: string, clock: '12' | '24'): string {
  process.env.TZ = place;
  localStorage.setItem(CLOCK_STORAGE_KEY, clock);
  new Function(EARLY_READ_BOOTSTRAP)();
  return document.documentElement.dataset[SENT_CARD_MARK]!;
}
const inLanguage = (locale: Locale, children: ReactNode) => <I18nProvider initialLocale={locale} initialMessages={messages[locale]}>{children}</I18nProvider>;
const page = (view: ParcelLinkView) => <ParcelPage linkId={LINK_ID} entrance="direct" view={view} state={stateOf(view, { shop: null })} onHome={() => undefined} />;

/** The card's columns as they stand, with each line apart: what it says, or that the server left its room. */
function drawn(columns: HTMLElement) {
  const copy = columns.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('.peekp-column > :not(.peekp-shared, .peekp-card, .peekp-map)').forEach((rest) => rest.remove());
  copy.querySelectorAll('.peekp-pip--open').forEach((pip) => pip.classList.remove('peekp-pip--open'));
  // The label on Pip's side keeps the number for the page, and its map the drawing.
  copy.querySelectorAll('.parcel-illustration__label-number, .peekp-map__drawing > *').forEach((late) => late.remove());
  copy.querySelectorAll('.peekp-map__open').forEach((button) => button.removeAttribute('disabled'));
  const lines = [...copy.querySelectorAll<HTMLElement>('.peekp-shared, h1, .peekp-card__detail, .peekp-card__note, .peekp-card__flag > span')].map((line) => {
    const shape = line.querySelector('.peekp-shape');
    const text = line.textContent!;
    for (const node of [...line.childNodes]) if (node instanceof Text || node === shape) node.remove();
    return { text, late: !!shape };
  });
  return { lines, frame: copy.outerHTML.replaceAll(/(_r_|:r)[\da-z]+(_|:)/g, 'id') };
}

beforeEach(() => {
  history.replaceState(null, '', `/p/${LINK_ID}`);
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => undefined)));
});
afterEach(() => {
  cleanup();
  process.env.TZ = 'UTC';
  localStorage.clear();
  history.replaceState(null, '', '/');
  delete document.documentElement.dataset[SENT_CARD_MARK];
  vi.unstubAllGlobals();
  vi.setSystemTime('2026-12-10T11:30:00Z');
});

describe('the card the server sends with a parcel’s page', () => {
  it('is the page’s own wherever it is read, in every language and on either clock', () => {
    const counts = { read: 0, none: 0, lines: 0, late: 0, faces: 0, cards: 0 };
    for (const [index, { title, view, locale, wide }] of CASES.entries()) {
      const card = sent(view, locale);
      if (card) { counts.cards += 1; counts.faces += card.faces.length; }
      for (const [turn, place] of PLACES.entries()) {
        if (index % 3 !== turn % 3) continue;
        const reader = openedIn(place, (index + turn) % 2 ? '12' : '24');
        expect(SENT_CARD_READERS).toContain(reader);
        counts.read += 1;
        if (!card?.faces.some(({ readers }) => readers.includes(reader))) { counts.none += 1; process.env.TZ = 'UTC'; continue; }
        onWidth(wide);
        const mine = render(inLanguage(locale, <SentPage card={card} reader={reader} onHome={() => undefined} instead={null} />)).container;
        const first = drawn((mine.querySelector(wide ? '.peekp-sent__wide' : '.peekp-sent__phone') ?? mine).querySelector<HTMLElement>('.peekp-columns')!);
        cleanup();
        act(() => { render(inLanguage(locale, page(view))); });
        const whole = drawn(document.querySelector<HTMLElement>('.peekp-columns')!);
        cleanup();
        const where = `${title}, ${locale}, ${place}`;
        expect(first.frame, where).toBe(whole.frame);
        expect(first.lines.map((line, at) => line.late ? whole.lines[at]?.text : line.text), where).toEqual(whole.lines.map((line) => line.text));
        counts.lines += first.lines.length;
        counts.late += first.lines.filter((line) => line.late).length;
        process.env.TZ = 'UTC';
      }
    }
    // Nearly every reader gets a card, and nearly every line of it is written.
    expect(counts.none).toBeLessThan(counts.read / 50);
    expect(counts.late).toBeGreaterThan(0);
    expect(counts.late).toBeLessThan(counts.lines / 6);
  }, 240_000);

  it('says today and the hours to whoever it is today for, at any hour', () => {
    const view = testView({ owner: false, stages: ['registered', 'in_transit', 'out_for_delivery'] });
    for (let hour = 0; hour < 24; hour += 1) {
      const now = Date.parse('2026-12-10T00:20:00Z') + hour * 3_600_000;
      vi.setSystemTime(now);
      Object.assign(view.parcel, { checkedAt: ago(.1), lastSyncedAt: ago(.1), expectedDeliveryFrom: '2026-12-10T13:00', expectedDelivery: '2026-12-10T17:00' });
      view.parcel.events.forEach((event, index) => { event.occurredAt = ago(12 - index); });
      const card = sent(view)!;
      for (const [clock, words] of [['24', 'Today, 13:00–17:00'], ['12', 'Today, 1:00 PM–5:00 PM']] as const) {
        const face = card.faces.find(({ readers }) => readers.includes(`0h${clock}`));
        expect([hour, face?.headline, face?.detail]).toEqual([hour, 'Out for delivery', words]);
      }
    }
  });

  it('leaves dates and hours to the browser where Safari writes them otherwise', () => {
    const dated = testView({ owner: false, parcel: { checkedAt: ago(.1), lastSyncedAt: ago(.1), expectedDelivery: day(3) } });
    const timed = testView({ owner: false, stages: ['registered', 'in_transit', 'out_for_delivery'], parcel: { checkedAt: ago(.1), lastSyncedAt: ago(.1), expectedDeliveryFrom: '2026-12-10T13:00', expectedDelivery: '2026-12-10T17:00' } });
    const detail = (view: ParcelLinkView, locale: Locale, reader: string) => sent(view, locale)!.faces.find(({ readers }) => readers.includes(reader))!.detail;
    for (const locale of ['ru', 'zh'] as const) for (const reader of SENT_CARD_READERS) expect(detail(dated, locale, reader)).toEqual({ shape: expect.stringMatching(/0/) });
    for (const locale of ['de', 'pt', 'uk'] as const) for (const reader of SENT_CARD_READERS) expect(detail(dated, locale, reader)).toMatch(/\d/);
    for (const locale of ['pt', 'ru', 'zh'] as const) expect(detail(timed, locale, '0h24')).toMatch(/13:00/);
    expect(detail(timed, 'zh', '0h12')).toEqual({ shape: expect.stringMatching(/0:00/) });
    expect(detail(timed, 'pt', '0h12')).toEqual({ shape: expect.stringMatching(/0:00/) });
  });

  it('leaves room for the date Peek AI doubts, which the page marks', () => {
    const view = testView({ owner: false, parcel: { checkedAt: ago(.1), lastSyncedAt: ago(.1), expectedDelivery: day(3) } });
    expect(sent(view)!.faces[0].detail).toMatch(/^Expected: /);
    for (const { detail } of sent(view, 'en', true)!.faces) expect(detail).toEqual({ shape: 'nnnnnnnn: nnn 00 nnn' });
  });

  it('leaves room for why a parcel goes back, without its scan’s words', () => {
    const view = testView({ owner: false, stages: ['registered', 'failed_attempt', 'exception'], parcel: { checkedAt: ago(.1), lastSyncedAt: ago(.1) } });
    const [, missed, back] = view.parcel.events;
    Object.assign(missed!, { description: 'Not delivered: nobody home' });
    Object.assign(view.parcel, { returnScan: back!.id, returnReasonScan: missed!.id });
    const card = sent(view)!;
    expect(card.faces[0]!.notes).toEqual([{ shape: expect.stringMatching(/ · nnn nnnnnnnnn: nnnnnn nnnn$/) }]);
    expect(JSON.stringify(card)).not.toContain('nobody');
  });

  it('is written for no one where the page says more than a stranger’s card', () => {
    const view = testView({ owner: false });
    expect(sent(view)).not.toBeNull();
    expect(sent(testView({ owner: true }))).toBeNull();
    expect(sent({ ...view, link: { ...view.link, gift: true } })).toBeNull();
    expect(sent(testView({ owner: false, parcel: { carrier: 'unknown', syncStatus: 'error' }, stages: ['pending'] }))).toBeNull();
  });

  it('shows each reader one page before the code is there: their card, or that it is on its way', () => {
    // A parcel that reads otherwise by the day and by the clock, and has no card for some.
    const view = testView({ owner: false, parcel: { checkedAt: ago(.1), lastSyncedAt: ago(.1), expectedDeliveryFrom: `${day(0)}T13:00`, expectedDelivery: `${day(0)}T17:00` } });
    const card = sent(view)!;
    expect(card.faces.length).toBeGreaterThan(1);
    const [first, ...rest] = card.faces;
    const { container } = render(inLanguage('en', <SentPage card={{ ...card, faces: rest }} onHome={() => undefined} instead={<p>On its way</p>} />));
    const style = document.createElement('style');
    style.textContent = readFileSync('src/peek/ParcelPage.css', 'utf8').match(/\n\.peekp-sent, [\s\S]*?\{ display: block; \}/)![0];
    document.head.append(style);
    const shown = () => [...container.querySelectorAll<HTMLElement>('.peekp-sent, .peekp-sent__instead')].filter((part) => getComputedStyle(part).display !== 'none');
    for (const reader of [...SENT_CARD_READERS, SENT_CARD_WITHHELD, undefined]) {
      if (reader) document.documentElement.dataset[SENT_CARD_MARK] = reader; else delete document.documentElement.dataset[SENT_CARD_MARK];
      const parts = shown();
      expect(parts, reader).toHaveLength(1);
      const own = rest.find(({ readers }) => reader && readers.includes(reader));
      expect(parts[0].textContent, reader).toContain(own ? own.headline : 'On its way');
      if (own) expect(parts[0].textContent).toContain(own.detail as string);
      if (reader && first.readers.includes(reader)) expect(own).toBeUndefined();
    }
    style.remove();
  });

  it('comes alive as it was sent, wherever the reader is', () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    for (const [index, { title, view, locale }] of CASES.entries()) {
      if (index % 7) continue;
      const card = sent(view, locale);
      if (!card) continue;
      const tree = (reader?: string) => inLanguage(locale, <SentPage card={card} reader={reader} onHome={() => undefined} instead={<p>…</p>} />);
      const html = renderToString(tree());
      // Whatever the reader's zone and clock, the page starts from the very text the server wrote.
      const reader = openedIn(PLACES[index % PLACES.length], '12');
      const root = document.body.appendChild(document.createElement('div'));
      root.innerHTML = html;
      const recovered = vi.fn();
      let live!: Root;
      act(() => { live = hydrateRoot(root, tree(), { onRecoverableError: recovered }); });
      expect(root.querySelectorAll('.peekp-sent')).toHaveLength(card.faces.length);
      // Then it keeps the reader's own.
      const own = root.querySelector(`[data-readers~="${reader}"]`);
      act(() => { live.render(tree(reader)); });
      expect([...root.querySelectorAll('.peekp-sent, .peekp-sent__instead')], title).toEqual(own?.className === 'peekp-sent' ? [own] : []);
      expect(recovered, title).not.toHaveBeenCalled();
      act(() => { live.unmount(); });
      root.remove();
      process.env.TZ = 'UTC';
    }
    expect(said).not.toHaveBeenCalled();
  });
});
