import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { CARRIER_IDS } from 'universal-parcel-scraper';
import { carrierPages } from 'universal-parcel-scraper/pages';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CARD_CARRIERS } from '../generated/cardCarriers';
import { COMMON_CARRIER_PAGES } from '../generated/commonCarrierPages';
import { loadMessages } from '../i18n';
// The server has the catalog the card it sends is written with; each page opened below comes without.
import { carrierInfo } from '../lib/carriers';
import { translateMessage } from '../lib/messages';
import { LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { settleImports } from '../test/settleImports';
import type { CarrierId } from '../types';
import { SENT_CARD_MARK } from './earlyRead';
import type { ParcelLinkView } from './links';
import { sentCard, type SentCard } from './parcel/sentCard';
import { rememberParcel } from './recents';

/** The catalog arrives when the test lets it, and so does what a page asks its reader with. */
const mocks = vi.hoisted(() => ({ read: vi.fn(), asked: 0, bring: () => undefined as void, bringParts: () => undefined as void }));
const WAIT = { timeout: 10_000 };

/** A parcel's address, its whole page's code in hand and the catalog still to come. */
async function open(view: ParcelLinkView, sent: SentCard | null = null) {
  vi.resetModules();
  mocks.asked = 0;
  mocks.read.mockResolvedValue(view);
  vi.doMock('./links', async (original) => ({ ...await original<typeof import('./links')>(), readParcelLink: mocks.read }));
  const arrival = new Promise<void>((resolve) => { mocks.bring = resolve; });
  vi.doMock('../lib/catalogReaders', async (original) => {
    mocks.asked += 1;
    await arrival;
    return original();
  });
  const partsArrival = new Promise<void>((resolve) => { mocks.bringParts = resolve; });
  vi.doMock('./parcel/CatalogParts', async (original) => { await partsArrival; return original(); });
  const { parcelCode } = await import('./parcelCode');
  parcelCode.provide(await import('./ParcelScreens'));
  const { ParcelEntry } = await import('./ParcelEntry');
  const { renderOnPeek } = await import('../test/site');
  const { CatalogNeeded, carrierInfo } = await import('../lib/carrierAnswers');
  expect(() => carrierInfo(UNLISTED)).toThrow(CatalogNeeded);
  history.replaceState(null, '', `/p/${LINK_ID}`);
  const { SentCardProvider } = await import('./SentCardProvider');
  if (sent) document.documentElement.dataset[SENT_CARD_MARK] = sent.faces[0].readers[0];
  return renderOnPeek(<SentCardProvider linkId={LINK_ID} card={sent}><ParcelEntry linkId={LINK_ID} /></SentCardProvider>);
}
const UNLISTED = CARRIER_IDS.find((id) => id !== 'unknown' && !Object.hasOwn(CARD_CARRIERS, id)) as CarrierId;
const share = () => screen.queryByRole('button', { name: 'Share this parcel' });
/** The open page reads its link again, a minute later. */
async function readAgain(view: ParcelLinkView) {
  mocks.read.mockClear().mockResolvedValue(view);
  const later = Date.now() + 60_000;
  vi.spyOn(Date, 'now').mockReturnValue(later);
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await waitFor(() => expect(mocks.read).toHaveBeenCalled(), WAIT);
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
}

afterEach(async () => {
  mocks.bringParts();
  await settleImports(mocks.bring);
  // A catalog still arriving would be the next page's.
  const { catalogCode } = await import('../lib/catalogCode');
  if (mocks.asked) await waitFor(() => expect(catalogCode.read()).toBeDefined(), WAIT);
  vi.doUnmock('./links'); vi.doUnmock('../lib/catalogReaders'); vi.doUnmock('./parcel/CatalogParts'); vi.restoreAllMocks();
  delete document.documentElement.dataset[SENT_CARD_MARK];
  localStorage.clear(); history.replaceState(null, '', '/');
}, 20_000);

describe('a parcel\'s page before the carrier catalog', () => {
  it('is whole but for the address of the carrier\'s page, which a tap waits for', async () => {
    await open(testView({ parcel: { carrier: 'dhl', trackingNumber: '00340434161094042557' } }));
    await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
    const link = screen.getByRole('link', { name: 'Open the DHL website' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('tabindex', '0');
    const tab = { opener: window as unknown, location: { replace: vi.fn() }, close: vi.fn() };
    const opened = vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
    fireEvent.click(link);
    expect(opened).toHaveBeenCalledExactlyOnceWith('', '_blank');
    expect(tab.opener).toBeNull();
    fireEvent.keyDown(link, { key: 'Enter' });
    expect(opened).toHaveBeenCalledTimes(2);
    expect(tab.location.replace).not.toHaveBeenCalled();

    await act(async () => { mocks.bring(); });
    await waitFor(() => expect(link).toHaveAttribute('href', expect.stringContaining('00340434161094042557')), WAIT);
    expect(screen.getByRole('link', { name: 'Open the DHL website' })).toBe(link);
    expect(link).not.toHaveAttribute('tabindex');
    expect(tab.location.replace).toHaveBeenCalledWith(link.getAttribute('href'));
    expect(tab.close).not.toHaveBeenCalled();
    fireEvent.click(link);
    expect(opened).toHaveBeenCalledTimes(2);
    expect(mocks.asked).toBe(1);
  });

  it('waits for the catalog where only that knows the carrier', async () => {
    await open(testView({ parcel: { carrier: UNLISTED } }));
    await waitFor(() => expect(mocks.asked).toBe(1), WAIT);
    await act(async () => undefined);
    expect(share()).toBeNull();
    expect(screen.getByText('Checking for updates')).toBeVisible();
    await act(async () => { mocks.bring(); });
    await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
    expect(screen.queryByText('Checking for updates')).toBeNull();
  });

  it('waits for the name of a carrier it quotes, and for none it doesn\'t', async () => {
    const told = (stage: 'in_transit' | 'failed_attempt') => {
      const view = testView({ parcel: { carrier: 'dhl' }, stages: ['accepted', stage] });
      return { ...view, parcel: { ...view.parcel, events: view.parcel.events.map((event) => event.stage === stage ? { ...event, carrier: UNLISTED } : event) } };
    };
    await open(told('in_transit'));
    await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
    await readAgain(told('failed_attempt'));
    expect(mocks.asked).toBe(1);
    expect(screen.queryByText(/^What .* says$/)).toBeNull();
    await act(async () => { mocks.bring(); });
    await waitFor(() => expect(screen.getByText(`What ${carrierInfo(UNLISTED).name} says`)).toBeVisible(), WAIT);
  });

  it('waits for what tells the carrier to give an address to and its help page, the card shown meanwhile', async () => {
    const carrier = CARRIER_IDS.find((id) => !Object.hasOwn(CARD_CARRIERS, id) && !Object.hasOwn(COMMON_CARRIER_PAGES, id) && carrierPages(id).helpUrl)!;
    const view = testView({ parcel: { carrier: 'dhl', deliveryRequest: { kind: 'address', scan: 'event-1', who: 'contact', carrier } } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view });
    await open(view);
    await waitFor(() => expect(mocks.asked).toBe(1), WAIT);
    await act(async () => undefined);
    expect(share()).toBeNull();
    expect(screen.getByText('The address is wrong or incomplete')).toBeVisible();
    await act(async () => { mocks.bring(); });
    await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
    const { name } = carrierInfo(carrier);
    expect(screen.getByText(`Contact ${name} or the shop. Peek can’t pass an address on.`)).toBeVisible();
    expect(screen.getByRole('link', { name: `Get help from ${name}` })).toHaveAttribute('href', carrierPages(carrier).helpUrl);
    // Its owner's page fetches what it may ask with next: still arriving, that would bring the next test's page the catalog.
    mocks.bringParts();
    const { catalogParts } = await import('./parcelCode');
    await waitFor(() => expect(catalogParts.read()).toBeDefined(), WAIT);
  });

  it('keeps the card the server sent until the whole page stands', async () => {
    const view = testView({ owner: false, parcel: { carrier: UNLISTED }, stages: ['registered', 'in_transit', 'out_for_delivery'] });
    const messages = await loadMessages('en');
    const card = sentCard(view, { t: (key, variables) => translateMessage('en', key, variables, messages), locale: 'en', languageTag: 'en-US', now: Date.now(), doubted: () => false })!;
    const { container } = await open(view, card);
    const { everyCarrierPages } = await import('../lib/carrierPagesCode');
    await waitFor(() => expect(everyCarrierPages.read()).toBeDefined(), WAIT);
    await act(async () => undefined);
    expect(share()).toBeNull();
    expect(container.querySelector('.peekp-sent')).toHaveTextContent('Out for delivery');
    await act(async () => { mocks.bring(); });
    await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
    expect(container.querySelector('.peekp-sent')).toBeNull();
  });

  it.each([
    ['which carrier has it', { carrier: 'unknown' as const, trackingNumber: '1234577899' }, 'Share this parcel'],
    ['other phone digits', { carrier: 'j-and-t-cn' as const, trackingNumber: 'JT0805136742918', phoneDigits: '0123', phoneDigitsRefused: true as const }, 'Edit the digits'],
  ])('waits for what it asks its owner with: %s', async (_, parcel, words) => {
    const view = testView({ parcel: { ...parcel, events: [] }, stages: [] });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view });
    await open(view);
    mocks.bringParts();
    expect(await screen.findByRole('button', { name: words }, WAIT)).toBeInTheDocument();
    const { catalogParts } = await import('./parcelCode');
    await waitFor(() => expect(catalogParts.read()).toBeDefined(), WAIT);
  });

  it.each([
    ['postcode', { carrier: 'dpd-de', trackingNumber: '01234567890123' }, { postcodeShowsMore: true }, 'Add postcode'],
    ['phone digits', { carrier: 'jd-logistics', trackingNumber: 'JD0123456789012' }, { phoneDigitsShowMore: true }, 'Add the digits'],
  ] as const)('asks at once for the %s its carrier shows more with, and opens the form once the catalog is here', async (_, parcel, link, action) => {
    const lookup = testView({ parcel });
    const view = { ...lookup, link: { ...lookup.link, ...link } };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view });
    await open(view);
    // The tap asks for the form itself: one whose fetches had failed would never come.
    const { catalogParts } = await import('./parcelCode');
    const fetched = vi.spyOn(catalogParts, 'insist');
    fireEvent.click(await screen.findByRole('button', { name: action }, WAIT));
    expect(fetched).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { mocks.bring(); mocks.bringParts(); });
    expect(await screen.findByRole('dialog', { name: action }, WAIT)).toBeInTheDocument();
  });

  it('stays open when a later answer asks its owner for something, and shows it once its code is here', async () => {
    const view = testView({ parcel: { carrier: 'dhl', trackingNumber: '00340434161094042557' } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view });
    await open(view);
    await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
    const button = share();
    await readAgain({ ...view, link: { ...view.link, inputNeeded: { carrier: 'dpd-de', field: 'dpdPostcode' } } });
    expect(share()).toBe(button);
    expect(screen.queryByRole('button', { name: 'Add postcode' })).toBeNull();
    await act(async () => { mocks.bring(); mocks.bringParts(); });
    expect(await screen.findByRole('button', { name: 'Add postcode' }, WAIT)).toBeInTheDocument();
    expect(share()).toBe(button);
  });

  it('has what it may ask its owner with once the catalog is here, and a visitor\'s page never fetches it', async () => {
    for (const owner of [true, false]) {
      const view = testView({ owner, parcel: { carrier: 'dhl', trackingNumber: '00340434161094042557' } });
      if (owner) rememberParcel({ id: LINK_ID, key: OWNER_KEY, view }); else localStorage.clear();
      const { unmount } = await open(view);
      mocks.bringParts();
      await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
      const [{ catalogParts }, { catalogCode }] = await Promise.all([import('./parcelCode'), import('../lib/catalogCode')]);
      expect(catalogParts.read()).toBeUndefined();
      await act(async () => { mocks.bring(); });
      await waitFor(() => expect(catalogCode.read()).toBeDefined(), WAIT);
      if (owner) await waitFor(() => expect(catalogParts.read()).toBeDefined(), WAIT);
      else await act(async () => { await catalogParts.settled(); });
      expect(!!catalogParts.read()).toBe(owner);
      unmount();
    }
  }, 30_000);

  it('stays as it is while a later answer names a carrier only the catalog knows', async () => {
    const view = testView({ parcel: { carrier: 'dhl', trackingNumber: '00340434161094042557' } });
    await open(view);
    await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
    const button = share();
    await readAgain({ ...view, parcel: { ...view.parcel, trackingSource: UNLISTED } });
    expect(share()).toBe(button);
    expect(button).toBeVisible();
    expect(screen.getByRole('link', { name: 'Open the DHL website' })).toBeVisible();
    await act(async () => { mocks.bring(); });
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Open the DHL website' })).toBeNull(), WAIT);
    expect(share()).toBe(button);
  });

  it('stays as it is while another parcel of the device goes to a carrier only the catalog knows', async () => {
    const other = LINK_ID.replace(/.$/, (last) => last === 'a' ? 'b' : 'a');
    const view = testView({ parcel: { carrier: 'dhl', trackingNumber: '00340434161094042557' } });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view });
    rememberParcel({ id: other, key: OWNER_KEY, view: testView({ parcel: { carrier: 'ups', trackingNumber: 'TEST12345678' } }) });
    const { container } = await open(view);
    await waitFor(() => expect(share()).toBeInTheDocument(), WAIT);
    const button = share();
    expect(container.querySelectorAll('.peekp-other')).toHaveLength(1);
    const { rememberParcel: hear } = await import('./recents');
    await act(async () => { hear({ id: other, key: OWNER_KEY, view: testView({ parcel: { carrier: UNLISTED, trackingNumber: 'TEST12345678' } }) }); });
    expect(share()).toBe(button);
    expect(button).toBeVisible();
    await act(async () => { mocks.bring(); });
    await waitFor(() => expect(container.querySelector('.peekp-other')).toBeVisible(), WAIT);
    expect(share()).toBe(button);
  });
});
