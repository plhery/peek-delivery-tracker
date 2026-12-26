import { act, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { CARRIERS } from 'universal-parcel-scraper';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_CARRIERS } from '../generated/cardCarriers';
import { I18nProvider, loadMessages } from '../i18n';
import { everyCarrierPages } from '../lib/carrierPagesCode';
import { translateMessage } from '../lib/messages';
import type { Opening } from '../lib/openingTimesConfig';
import { LINK_ID, testView } from '../test/parcelLinks';
import { renderOnPeek } from '../test/site';
import type { CarrierId } from '../types';
import { SENT_CARD_MARK, SENT_CARD_WITHHELD } from './earlyRead';
import { ParcelLinkError } from './links';
import { sentCard } from './parcel/sentCard';
import { ParcelEntry } from './ParcelEntry';
import { parcelCode } from './parcelCode';
import { forgetAllRecents } from './recents';
import { SentCardProvider } from './SentCardProvider';

const mocks = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('./links', async (original) => ({ ...await original<typeof import('./links')>(), readParcelLink: mocks.read }));
// The list of every carrier's pages is on its way for as long as the test lasts.
vi.mock('universal-parcel-scraper/pages', () => new Promise(() => undefined));

const home = () => screen.getByRole('button', { name: 'Peek' });
const share = () => screen.queryByRole('button', { name: 'Share this parcel' });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  history.replaceState(null, '', `/p/${LINK_ID}`);
});
afterEach(() => {
  vi.useRealTimers();
  forgetAllRecents();
  history.replaceState(null, '', '/');
});

it('hands a parcel over to its whole page, which keeps the focus and then stays whatever carrier comes', async () => {
  const unlisted = Object.keys(CARRIERS).find((id) => id !== 'unknown' && !Object.hasOwn(CARD_CARRIERS, id)) as CarrierId;
  mocks.read.mockResolvedValueOnce({ ...testView(), checkQueued: true }).mockResolvedValue(testView({ parcel: { carrier: unlisted } }));
  // A measured opening: the card is the answer it waits for, and the whole page what works.
  const opening = window.peekOpening = { page: 'parcel', end: vi.fn() } as Opening;
  renderOnPeek(<ParcelEntry linkId={LINK_ID} />);
  expect(opening.shown).toBeUndefined();
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  expect([opening.shown, opening.works]).toEqual([expect.any(Number), undefined]);
  // The first part: the card, without what the whole page has around it.
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  expect(share()).toBeNull();
  home().focus();

  const { ParcelPage, ...screens } = await import('./ParcelScreens');
  await act(async () => { parcelCode.provide({ ParcelPage, ...screens }); });
  expect(share()).toBeInTheDocument();
  expect(home()).toHaveFocus();
  expect(opening.works).toEqual(expect.any(Number));

  const button = share();
  await act(async () => { await vi.advanceTimersByTimeAsync(2_000); });
  expect(mocks.read.mock.calls.length).toBeGreaterThan(1);
  expect(everyCarrierPages.read()).toBeUndefined();
  // The very same page, so what the reader has open on it stays open.
  expect(share()).toBe(button);
  expect(screen.getAllByText(new RegExp(CARRIERS[unlisted].name.replaceAll(/[^\w ]/g, '.')))[0]).toBeInTheDocument();
});

const messages = await loadMessages('en');
describe('with the card the server sent', () => {
  const view = testView({ owner: false, stages: ['registered', 'in_transit', 'out_for_delivery'] });
  const card = sentCard(view, { t: (key, variables) => translateMessage('en', key, variables, messages), locale: 'en', languageTag: 'en-US', now: Date.now(), doubted: () => false })!;
  const status = () => screen.queryByRole('heading', { level: 1 })?.textContent;
  const open = async (children: ReactNode = <ParcelEntry linkId={LINK_ID} />, linkId = LINK_ID) => {
    const result = renderOnPeek(<SentCardProvider linkId={linkId} card={card}>{children}</SentCardProvider>);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    return result;
  };
  beforeEach(() => { document.documentElement.dataset[SENT_CARD_MARK] = card.faces[0].readers[0]; });
  afterEach(() => { delete document.documentElement.dataset[SENT_CARD_MARK]; vi.restoreAllMocks(); });

  it('shows the status while the parcel is read, then draws the parcel at the same place', async () => {
    let answer!: (view: unknown) => void;
    mocks.read.mockReset().mockReturnValueOnce(new Promise((resolve) => { answer = resolve; })).mockResolvedValue(view);
    const opening = window.peekOpening = { page: 'parcel', end: vi.fn() } as Opening;
    const { container } = await open();
    expect([opening.sent, opening.shown]).toEqual([true, undefined]);
    delete window.peekOpening;
    expect(status()).toBe('Out for delivery');
    expect(container.querySelector('.peekp-sent')).not.toBeNull();
    await act(async () => { answer({ ...view, parcel: { ...view.parcel, events: view.parcel.events.slice(0, 2) } }); await vi.advanceTimersByTimeAsync(0); });
    // The parcel moved since the page was sent: what was read now counts.
    expect(status()).toBe('In transit');
    expect(container.querySelector('.peekp-sent')).toBeNull();
  });

  it.each([['unavailable', 'This parcel has been forgotten'], ['stopped', 'This parcel isn’t shared any more']] as const)('gives way to the page of a link that is %s by then', async (gone, title) => {
    mocks.read.mockReset().mockImplementation(async () => { if (gone === 'stopped') throw new ParcelLinkError(gone); return gone; });
    const opening = window.peekOpening = { page: 'parcel', end: vi.fn() } as Opening;
    await open();
    expect([opening.sent, opening.works]).toEqual([true, expect.any(Number)]);
    expect(status()).toBe(title);
    expect(screen.queryByText('Out for delivery')).toBeNull();
  });

  it('gives way to what went wrong, which asks to try again', async () => {
    mocks.read.mockReset().mockRejectedValue(new ParcelLinkError('server'));
    await open();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.queryByText('Out for delivery')).toBeNull();
  });

  it('gives way to a word on the connection when no answer came, and asks again by itself', async () => {
    mocks.read.mockReset().mockRejectedValue(new ParcelLinkError('server', { down: { planned: false, backAround: null, unanswered: true } }));
    await open();
    expect(screen.getByRole('status')).toHaveTextContent(/^Check your internet connection and try again\.$/);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('is not shown to a browser that knows more, to a reader none was written for, nor at another parcel’s address', async () => {
    mocks.read.mockReset().mockReturnValue(new Promise(() => undefined));
    for (const mark of [SENT_CARD_WITHHELD, 'other', undefined]) {
      if (mark) document.documentElement.dataset[SENT_CARD_MARK] = mark; else delete document.documentElement.dataset[SENT_CARD_MARK];
      const { container, unmount } = await open();
      expect(container.querySelector('.peekp-sent')).toBeNull();
      expect(screen.getByRole('status')).toHaveTextContent('Checking');
      unmount();
    }
    document.documentElement.dataset[SENT_CARD_MARK] = card.faces[0].readers[0];
    const { container } = await open(undefined, 'n4Tz8wKc3YpB');
    expect(container.querySelector('.peekp-sent')).toBeNull();
  });

  it('is not shown in another language than the page’s', async () => {
    mocks.read.mockReset().mockReturnValue(new Promise(() => undefined));
    const { container } = await open(<I18nProvider initialLocale="de" initialMessages={await loadMessages('de')}><ParcelEntry linkId={LINK_ID} /></I18nProvider>);
    expect(container.querySelector('.peekp-sent')).toBeNull();
    expect(container.querySelector('.peekp-waiting')).not.toBeNull();
  });
});
