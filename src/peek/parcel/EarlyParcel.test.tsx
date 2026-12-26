import { act, cleanup, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ago, day, JOURNEYS, journey, PARCELS, stateOf } from '../../test/parcelCards';
import { LINK_ID, testView } from '../../test/parcelLinks';
import type { CarrierId, ParcelWithEvents, Stage } from '../../types';
import type { ParcelLinkView } from '../links';
import type { ParcelLinkState } from '../useParcelLink';

// The map's data never comes: the card has its room for it, and would have the drawing whenever that is here.
vi.mock('../../components/map/geography', async (original) => ({ ...await original<typeof import('../../components/map/geography')>(), useWorld: () => false }));

// The start of a parcel's page, in a module registry of its own: nothing here may import the carrier catalog above.
let start: {
  EarlyParcel: typeof import('./EarlyParcel').EarlyParcel;
  carrierInfo: typeof import('../../lib/carrierAnswers').carrierInfo;
  I18nProvider: typeof import('../../i18n').I18nProvider;
};
beforeAll(async () => {
  // Each card is drawn twice, and says how long ago it was checked: the clock stands still between the two.
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() });
  vi.resetModules();
  const [{ EarlyParcel }, { carrierInfo }, { I18nProvider }] = await Promise.all([import('./EarlyParcel'), import('../../lib/carrierAnswers'), import('../../i18n')]);
  start = { EarlyParcel, carrierInfo, I18nProvider };
});
afterAll(() => { vi.useRealTimers(); });
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.doUnmock('../../lib/catalogReaders');
});

/** Whose card the start leaves to the whole page, each for the one thing it can't tell. */
const LEFT: Record<string, { parcel?: Partial<ParcelWithEvents>; stages?: Stage[]; view?: Partial<ParcelLinkView['link']>; state?: Partial<ParcelLinkState>; link?: string }> = {
  'a carrier without a page on Peek': { parcel: { carrier: 'no-page' as CarrierId } },
  'no carrier': { parcel: { carrier: 'unknown', syncStatus: 'error' }, stages: ['pending'] },
  'a shop\'s order number under the shop': { parcel: { carrier: 'aliexpress', syncStatus: 'waiting', trackingNumber: '3071234567890123' }, stages: ['pending'] },
  'a delivery written on a schedule, with its carrier\'s help page': { parcel: { carrier: 'gzyl' }, stages: ['registered', 'delivered'] },
  'Peek AI\'s doubt': { parcel: { expectedDelivery: day(1), peekAi: { says: 'later' } as ParcelWithEvents['peekAi'] } },
  'a gift': { view: { gift: true, role: 'viewer' } },
  'a copy no longer updated': { state: { frozen: true } },
  'the sample': { link: 'sample' },
  'why a parcel goes back, in a scan’s words': { stages: ['failed_attempt', 'exception'], parcel: { returnScan: 'event-1', returnReasonScan: 'event-0' } },
};

interface Case { title: string; view: ParcelLinkView; state: ParcelLinkState; wide: boolean }
const CASES: Case[] = Object.entries(JOURNEYS).flatMap(([journeyName, stages], row) => Object.entries(PARCELS).map(([parcelName, parcel], column) => {
  const turn = row + column;
  const view = testView({ owner: turn % 3 !== 0, parcel: { checkedAt: ago(.1), lastSyncedAt: ago(.1), createdAt: ago(200), ...parcel } });
  view.parcel.events = journey(stages, turn % 2 === 0, turn % 5 === 0);
  return {
    title: `${journeyName}, ${parcelName}`, view, wide: turn % 4 === 1,
    state: stateOf(view, { name: turn % 2 ? 'Running shoes' : null, previousEstimate: turn % 7 === 0 ? day(5) : null, unseen: turn % 6 === 0 ? 2 : 0 }),
  };
}));

const onWidth = (wide: boolean) => vi.stubGlobal('matchMedia', (query: string) => ({ matches: wide && query.includes('min-width'), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
/** What stands on the screen of the page's frame and card: the whole page has its buttons and an open box besides. */
function drawn(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('.peekp')!;
  const card = page.querySelector('.peekp-card')!.cloneNode(true) as HTMLElement;
  card.querySelectorAll('.peekp-pip--open').forEach((pip) => pip.classList.remove('peekp-pip--open'));
  const sameIds = (html: string) => html.replaceAll(/(_r_|:r)[\da-z]+(_|:)/g, 'id');
  return {
    title: document.title, brand: page.getAttribute('style'), columns: page.querySelectorAll('.peekp-column').length,
    beside: page.querySelector<HTMLElement>('.peekp-columns')!.dataset.beside, shared: page.querySelector('.peekp-shared')?.outerHTML,
    tile: !!page.querySelector('.peekp-map--tile'), card: sameIds(card.outerHTML),
  };
}

describe('the card a parcel\'s page draws while its code is on its way', () => {
  const early = new Map<string, ReturnType<typeof drawn>>();
  const page = (children: ReactNode) => <start.I18nProvider>{children}</start.I18nProvider>;
  const drawEarly = ({ view, state }: Pick<Case, 'view' | 'state'>, linkId = LINK_ID) =>
    render(page(<start.EarlyParcel linkId={linkId} view={view} state={state} onHome={() => undefined} waiting={<p>Waiting</p>} />)).container;

  it('is drawn without the catalog', () => {
    for (const each of CASES) {
      onWidth(each.wide);
      const root = drawEarly(each);
      expect(root.querySelector('.peekp-card'), each.title).not.toBeNull();
      early.set(each.title, drawn(root));
      cleanup();
    }
    expect(() => start.carrierInfo('no-page' as CarrierId)).toThrow('catalog');
  }, 120_000);

  it.each(Object.entries(LEFT))('leaves the page waiting for %s', (_, { parcel, stages, view: link, state, link: linkId }) => {
    onWidth(false);
    const view = testView({ parcel, stages });
    Object.assign(view.link, link);
    expect(drawEarly({ view, state: stateOf(view, state) }, linkId).innerHTML).toBe('<p>Waiting</p>');
  });

  it('is the whole page\'s own, which reads the same before and after the catalog', async () => {
    let bring!: () => void;
    const arrival = new Promise<void>((resolve) => { bring = resolve; });
    vi.doMock('../../lib/catalogReaders', async (original) => { await arrival; return original(); });
    const { ParcelPage } = await import('../ParcelPage');
    const whole = ({ title, view, state, wide }: Case) => {
      onWidth(wide);
      let root!: HTMLElement;
      act(() => { root = render(page(<ParcelPage linkId={LINK_ID} entrance="direct" view={view} state={state} onHome={() => undefined} />)).container; });
      expect(drawn(root), title).toEqual(early.get(title));
      const text = root.textContent;
      cleanup();
      return text;
    };
    const before = CASES.map(whole);
    expect(() => start.carrierInfo('no-page' as CarrierId)).toThrow('catalog');
    await act(async () => { bring(); await import('../../lib/carriers'); });
    expect(start.carrierInfo('dhl')).toHaveProperty('countries');
    CASES.forEach((each, i) => expect(whole(each), each.title).toBe(before[i]));
  }, 120_000);
});
