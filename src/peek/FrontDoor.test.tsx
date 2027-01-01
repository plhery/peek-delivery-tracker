import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { scroll, stubIntersections } from '../test/intersections';
import { PEEK_SITE } from '../test/site';
import { MemoryIndexedDB } from '../test/memoryIndexedDB';
import '../test/doorCode';
import '../test/parcelCode';
import { LINK_ID, OTHER_LINK_ID, OWNER_KEY, pendingView, testView } from '../test/parcelLinks';
import type { EventPlace, Stage } from '../types';
import { FrontDoor } from './FrontDoor';
import { ASK_PATIENCE_MS } from './lookup/useLookup';
import { resetShown } from './landing/counts';
import { FIRST_SAMPLE_MS, SAMPLE_PERIOD_MS } from './landing/useSampleLoop';
import { ParcelLinkError, type ParcelLookup } from './links';
import { forgetDeviceChecks } from './lookup/deviceList';
import { LookupVerificationError } from './lookup/verification';
import { rememberPendingAdd, takePendingAdd } from './pendingAdd';
import { askAdd, askedAdd, takeAskedAdd } from './askedAdd';
import { holdTrackLink, takeTrackLink, trackLinkOf } from './trackAddress';
import { addDeviceNoteFile, resetDeviceNoteFilesForTests } from './noteFiles';
import { deviceOrders, forgetAllDeviceOrders, keepDeviceOrder } from './deviceOrders';
import { archiveRecent, forgetAllRecents, freezeRecent, markRecentSeen, noteParcel, recentFor, RECENTS_STORAGE_KEY, rememberParcel, renameParcel } from './recents';
import { PeekSessionProvider, type PeekSession } from './session';
import { MARK_NEW_UPDATES_STORAGE_KEY } from '../lib/newUpdate';
import { SWIPE_ACTION_STORAGE_KEY } from '../lib/swipeAction';
import { NoticeToast } from './parcel/Toast';
import { WIDGET_SNAPSHOT } from '../lib/widgetBoard';
import { writeCarrierHandoff } from '../lib/carrierHandoff';
import { CARRIER_HANDOFF_STORAGE_KEY } from '../lib/carrierHandoffConfig';
import { DEVICE_POSTCODE_STORAGE_KEY, devicePostcode, saveDevicePostcode } from '../lib/devicePostcode';
import { POSTCODES_STORAGE_KEY, rememberPostcode } from '../lib/postcodeMemory';
import { pickCandidate, pressEnter } from '../test/inputMethod';
import { servingGuides } from '../test/guidePages';
import { PLAIN_SITE, type Site } from '../lib/site';
import { SiteProvider } from '../SiteContext';
import type { ReactNode } from 'react';
import type { mountLookupVerification } from './lookup/verification';

const mocks = vi.hoisted(() => ({ lookup: vi.fn(), change: vi.fn(), detect: vi.fn(), read: vi.fn(), forget: vi.fn(), sample: vi.fn() }));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  lookupParcel: mocks.lookup,
  changeParcelCarrier: mocks.change,
  detectCarrierPublic: mocks.detect,
  readParcelLink: mocks.read,
  forgetParcelLink: mocks.forget,
  startSample: mocks.sample,
}));
const shopLinks = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('../lib/shopWaitsApi', () => ({ readShopLink: shopLinks.read, SHOP_WAITS_CHANGED: 'peek:shop-waits' }));

// Every number here is fictional.
const UPS = '1ZDEMO202600000001';
const SHARED = '01234564890123';
const lookup: ParcelLookup = { id: LINK_ID, key: OWNER_KEY, view: testView() };
const onTracked = vi.fn();
const onSample = vi.fn();
const onSignIn = vi.fn();
const notFound = 'Peek couldn’t find a tracking number. Paste the number or a tracking link.';
const TYPO_NUMBER = 'LX1234367B5DE';

function door(site?: Site) {
  // The clipboard the Paste button reads exists from here on, as it does in a browser.
  const user = userEvent.setup();
  const wrapper = site ? ({ children }: { children: ReactNode }) => servingGuides({ children: <SiteProvider site={site}>{children}</SiteProvider> }) : servingGuides;
  const view = render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper });
  return {
    view,
    user,
    field: screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Tracking number or link' }),
    track: screen.getByRole('button', { name: 'Track' }),
  };
}
const type = (field: HTMLElement, text: string) => fireEvent.input(field, { target: { value: text } });
const zurich: EventPlace = { latitude: 47.38, longitude: 8.54, precision: 'city', country: 'CH', name: 'Zürich' };
/** A parcel whose scans have a place, so its route can be drawn. */
function placedView(id: string, stages: Stage[], owner = true) {
  const view = testView({ id, owner, stages });
  view.parcel.events = view.parcel.events.map((event) => ({ ...event, place: zurich }));
  return view;
}
/** The parcels of this device; the page around them has links of its own. */
const deviceLinks = () => within(screen.getByRole('region', { name: 'On this device' })).getAllByRole('link');
const deviceLink = () => within(screen.getByRole('region', { name: 'On this device' })).getByRole('link');
/** A finger dragging `card` most of the way across the row, left, and letting go. */
const swipeAway = (card: Element) => act(() => {
  const pointer = (type: string, clientX: number) => card.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, isPrimary: true, pointerType: 'touch', clientX, clientY: 100 }));
  pointer('pointerdown', 300);
  pointer('pointermove', 20);
  pointer('pointerup', 20);
});
/** The tray behind a card, which turns red for a delete. */
const trayOf = (card: Element) => card.closest('.parcel-card-swipe')!.querySelector('.parcel-card-swipe__tray')!;
/** A reader who asked for less motion gets no recognise beat: the answer hands over at once. */
const stillMotion = (still: boolean) => vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
  matches: still && query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn(),
})));

beforeEach(() => {
  vi.clearAllMocks();
  resetShown();
  stillMotion(true);
  mocks.lookup.mockResolvedValue(lookup);
  mocks.detect.mockImplementation(async (trackingNumber: string) => ({ trackingNumber, carrier: 'unknown' }));
  mocks.read.mockImplementation(async (id: string) => recentFor(id)?.snapshot ?? 'unavailable');
  mocks.forget.mockResolvedValue(undefined);
  mocks.sample.mockResolvedValue(lookup.view);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  forgetAllRecents();
  forgetAllDeviceOrders();
  forgetDeviceChecks();
  localStorage.removeItem(POSTCODES_STORAGE_KEY);
  localStorage.removeItem(DEVICE_POSTCODE_STORAGE_KEY);
  history.replaceState(null, '', '/');
});

describe('FrontDoor', () => {
  it('shows the name, the question, a closed Pip, the field with its Paste button and the way to sign in', async () => {
    const { user, track, field } = door();
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
    expect(screen.getByText('Universal Parcel Tracker')).toBeVisible();
    expect(document.querySelectorAll('.door-pip .parcel-illustration__eye')).toHaveLength(2);
    expect(document.querySelector('.door-pip .parcel-illustration__label')).toBeNull();
    expect(document.querySelector<HTMLElement>('.door-pip')!.style.viewTransitionName).toBe('peek-pip');
    expect(field).toHaveAttribute('placeholder', 'Paste a number, link or message');
    expect(screen.getByRole('button', { name: 'Paste' })).toBeEnabled();
    expect(track).toBeEnabled();
    expect(screen.getAllByRole('textbox')).toHaveLength(1);
    expect(screen.queryByRole('heading', { name: 'On this device' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSignIn).toHaveBeenCalledOnce();
  });

  it('takes what stands in the field along to sign in, and nothing when it is empty', async () => {
    const { user, field } = door();
    await user.type(field, UPS);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSignIn).toHaveBeenCalledOnce();
    expect(takePendingAdd()).toBe(UPS);
    // The sign-in was given up, and the field emptied: the next one adds nothing by surprise.
    rememberPendingAdd(UPS, { step: true });
    await user.clear(field);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSignIn).toHaveBeenCalledTimes(2);
    expect(takePendingAdd()).toBeNull();
  });

  it('waits for Track when a number is typed, then looks it up and hands the answer over', async () => {
    const { user, field, track } = door();
    await user.type(field, 'Your parcel 99.34.111111.22222222 is on its way');
    expect(screen.getByText('99.34.111111.22222222', { selector: 'strong' }).parentElement).toHaveTextContent('Found 99.34.111111.22222222 in the pasted text.');
    expect(screen.getByText('Swiss Post', { selector: 'strong' }).parentElement).toHaveTextContent('Swiss Post Detected carrier');
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.click(track);
    await waitFor(() => expect(onTracked).toHaveBeenCalledWith({ id: LINK_ID, key: OWNER_KEY, carrier: 'dhl', response: lookup.view }));
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: '993411111122222222', carrier: 'swiss-post', carrierFrom: 'format' }, expect.any(AbortSignal));
    // The name never travels with a lookup, and a certain carrier is not asked about.
    expect(Object.keys(mocks.lookup.mock.calls[0][0])).not.toContain('label');
    expect(mocks.detect).not.toHaveBeenCalled();
  });

  it('tracks on Enter, and keeps Shift+Enter for a new line', async () => {
    const { user, field } = door();
    await user.type(field, `${UPS}{Shift>}{Enter}{/Shift}`);
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.type(field, '{Enter}');
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal));
  });

  it('leaves the Enter that picks an input method’s candidate to the input method', async () => {
    const { field } = door();
    type(field, UPS);
    pickCandidate(field);
    expect(mocks.lookup).not.toHaveBeenCalled();
    pressEnter(field);
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
  });

  it('goes straight on after a paste when the carrier is certain, with the label printed on Pip', async () => {
    let answer: (value: ParcelLookup) => void = () => undefined;
    mocks.lookup.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const { user, field, track } = door();
    await user.click(field);
    await user.paste(`Your order has shipped: ${UPS}`);
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal));
    // The recognise beat: the field shows the number alone, the label is on the box, the card is on its way.
    expect(document.querySelector('.door-field__number')).toHaveTextContent(UPS);
    expect(document.querySelector('.door-field__check')).toBeInTheDocument();
    expect(document.querySelector('.door-pip .parcel-illustration__label-name')).toHaveTextContent('UPS');
    expect(document.querySelector('.door-wash')).toBeInTheDocument();
    expect(document.querySelector('.door-skeleton')).toBeInTheDocument();
    expect(screen.getByText('Opening your parcel…').closest('[role=status]')).not.toBeNull();
    expect(track).toBeDisabled();
    await act(async () => { answer(lookup); });
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
  });

  it('holds the recognise beat before handing over when motion is allowed', async () => {
    stillMotion(false);
    vi.useFakeTimers();
    const { field } = door();
    type(field, UPS);
    fireEvent.submit(field.closest('form')!);
    await act(async () => { await vi.advanceTimersByTimeAsync(200); });
    expect(mocks.lookup).toHaveBeenCalledOnce();
    expect(onTracked).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(60); });
    expect(onTracked).toHaveBeenCalledOnce();
  });

  it('tells the carrier check when the number is the start of one this device follows', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ parcel: { trackingNumber: `${SHARED}45` } }), now: Date.now() });
    const { user, field } = door();
    await user.click(field);
    await user.paste(SHARED);
    expect(mocks.detect).toHaveBeenCalledWith(SHARED, expect.any(AbortSignal), true, undefined);
  });

  it('asks the carriers about a pasted number of a shared shape, and goes on when one has it', async () => {
    let answer: (value: unknown) => void = () => undefined;
    mocks.detect.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const { user, field } = door();
    // Where the answers are read out from is there before them.
    const said = document.querySelector('.door-said')!;
    expect(said).toHaveAttribute('aria-live', 'polite');
    expect(said).toBeEmptyDOMElement();
    await user.click(field);
    await user.paste(`Good news, your order has shipped!\nTracking number: ${SHARED}`);
    expect(mocks.detect).toHaveBeenCalledWith(SHARED, expect.any(AbortSignal), false, undefined);
    const line = document.querySelector('.door-line')!;
    expect(said).toContainElement(line as HTMLElement);
    expect(said).toHaveAttribute('aria-busy', 'true');
    expect(line).toHaveTextContent('Checking tracking services…');
    expect(screen.getByText(SHARED, { selector: 'strong' })).toBeVisible();
    expect(mocks.lookup).not.toHaveBeenCalled();
    await act(async () => { answer({ trackingNumber: SHARED, carrier: 'seur', asked: ['dpd', 'seur'] }); });
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: SHARED, carrier: 'seur', carrierFrom: 'recognized' }, expect.any(AbortSignal));
    expect(document.querySelector('.door-line')).toHaveTextContent('SEUR has this parcel');
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
  });

  it.each([
    ['goes on after a paste that comes line by line', false],
    ['waits for Track when something is typed after a paste', true],
  ])('%s', async (_, typed) => {
    let answer: (value: unknown) => void = () => undefined;
    mocks.detect.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const { field } = door();
    const text = `Your order has shipped!\nTracking number: ${SHARED}`;
    fireEvent.paste(field);
    type(field, text);
    fireEvent.input(field);
    await act(async () => { await new Promise((resolve) => { setTimeout(resolve); }); });
    if (typed) type(field, `${text} `);
    await act(async () => { answer({ trackingNumber: SHARED, carrier: 'seur', asked: ['dpd', 'seur'] }); });
    expect(mocks.lookup).toHaveBeenCalledTimes(typed ? 0 : 1);
  });

  it('looks up a pasted Express-shaped number without a carrier after recognition finds none', async () => {
    const number = '0000000046';
    mocks.detect.mockResolvedValueOnce({ trackingNumber: number, carrier: 'unknown', asked: ['relais-colis', 'tipsa'] });
    const { user, field } = door();
    await user.click(field);
    await user.paste(`DHL Express tracking: ${number}`);
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledExactlyOnceWith({ trackingNumber: number, carrierFrom: 'none' }, expect.any(AbortSignal));
    expect(mocks.detect).toHaveBeenCalledOnce();
  });

  it('degrades quietly into a lookup when the carriers cannot be asked about a pasted number', async () => {
    mocks.detect.mockRejectedValueOnce(new ParcelLinkError('burst', { retryAfterSeconds: 30 }));
    const { user, field } = door();
    await user.click(field);
    await user.paste(SHARED);
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(mocks.lookup).toHaveBeenCalledExactlyOnceWith({ trackingNumber: SHARED, carrierFrom: 'none' }, expect.any(AbortSignal));
    expect(mocks.detect).toHaveBeenCalledOnce();
  });

  it('stops waiting for carriers that take too long', async () => {
    vi.useFakeTimers();
    mocks.detect.mockReturnValueOnce(new Promise(() => undefined));
    const { field } = door();
    type(field, SHARED);
    fireEvent.submit(field.closest('form')!);
    expect(mocks.lookup).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(ASK_PATIENCE_MS); });
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: SHARED, carrierFrom: 'none' }, expect.any(AbortSignal));
    expect((mocks.detect.mock.calls[0][1] as AbortSignal).aborted).toBe(true);
  });

  it('lets the visitor choose when several carriers know the number', async () => {
    mocks.detect.mockResolvedValueOnce({ trackingNumber: SHARED, carrier: 'unknown', recognized: ['dpd', 'seur'], asked: ['dpd', 'seur'] });
    const { user, field } = door();
    await user.type(field, `${SHARED}{Enter}`);
    const choices = await screen.findAllByRole('radio');
    expect(document.querySelector('.door-line')).toHaveTextContent('2 carriers know this number choose yours');
    expect(choices.map((choice) => choice.closest('label')!.textContent)).toEqual(['DPD SwitzerlandKnows this number', 'SEURKnows this number']);
    // Going on stopped at the choice: the focus is there, and nothing was looked up.
    expect(choices[0]).toHaveFocus();
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(screen.getByText('Carriers reuse numbers after a while. Choose the one your shipping message names.')).toBeVisible();
    await user.click(choices[1]);
    await user.click(screen.getByRole('button', { name: 'Track the SEUR parcel' }));
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: SHARED, carrier: 'seur', carrierFrom: 'reader' }, expect.any(AbortSignal));
  });

  it('lists several numbers found in one text and tracks the chosen one', async () => {
    const { user, field } = door();
    await user.click(field);
    await user.paste(`Your order ships in 3 parcels:\nUPS ${UPS}\nUPS 1ZDEMO202600000029\nSwiss Post 99.34.123456.78901234`);
    const list = screen.getByRole('group', { name: '3 tracking numbers in this text' });
    // How many there are is read out as they are found, ahead of the list.
    expect(document.querySelector('.door-said')).toHaveTextContent('3 tracking numbers in this text');
    const numbers = within(list).getAllByRole('radio');
    expect(numbers.map((number) => number.closest('label')!.textContent)).toEqual([`UPS${UPS}`, 'UPS1ZDEMO202600000029', 'Swiss Post99.34.123456.78901234']);
    expect(numbers[0]).toBeChecked();
    expect(numbers[0]).toHaveFocus();
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.click(within(list).getByRole('button', { name: 'Sign in and Peek keeps them together' }));
    expect(onSignIn).toHaveBeenCalledOnce();
    expect(takePendingAdd()).toContain('1ZDEMO202600000029');
    await user.click(numbers[2]);
    await user.click(screen.getByRole('button', { name: 'Track this one' }));
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: '993412345678901234', carrier: 'swiss-post', carrierFrom: 'format' }, expect.any(AbortSignal));
  });

  it('asks about a check digit that does not add up once typing rests, and takes the suggested number', async () => {
    vi.useFakeTimers();
    const { field } = door();
    type(field, 'LX1234367B5DE');
    expect(screen.queryByText(/check digit/)).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(800); });
    // After a pause the question waits its turn to be read out; after Track it is said at once.
    expect(screen.getByText('This number’s check digit doesn’t add up. A letter may have been read as a digit.').closest('.door-said')).toBeInTheDocument();
    expect(field).toHaveAttribute('aria-invalid', 'true');
    const suggestion = screen.getByRole('button', { name: 'Did you mean LX123436785DE?' });
    expect([...suggestion.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['8']);
    fireEvent.click(suggestion);
    expect(field.value).toBe('LX123436785DE');
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: 'LX123436785DE', carrier: 'dhl', carrierFrom: 'format' }, expect.any(AbortSignal));
  });

  it('tracks a doubtful number as typed when asked to', async () => {
    const { user, field, track } = door();
    await user.type(field, 'LX1234367B5DE');
    // The first Track shows the question instead of spending a lookup.
    await user.click(track);
    expect(screen.getByRole('alert')).toHaveTextContent('This number’s check digit doesn’t add up.');
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Track it as typed' }));
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: 'LX1234367B5DE', carrierFrom: 'none' }, expect.any(AbortSignal));
  });

  it('says so when the text holds no tracking number, without asking anyone, and shows what numbers look like', async () => {
    const { user, field, track } = door();
    await user.click(track);
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();
    await user.type(field, 'hello there{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(notFound);
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription(notFound);
    const shapes = screen.getByRole('region', { name: 'What tracking numbers look like' });
    expect(within(shapes).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'UPS1Z and 16 letters or digits', 'DHL10 digits, or JJD and 18 digits', 'Swiss Post18 digits starting 99, or 2 letters, 9 digits, 2 letters', 'DPD Switzerland14 digits',
    ]);
    expect(document.querySelector('.door-pip')).toBeNull();
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(mocks.detect).not.toHaveBeenCalled();
    await user.type(field, ` ${UPS}`);
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();
    expect(field).not.toHaveAttribute('aria-invalid');
  });

  it('reads a pasted shop link and looks up the parcel its page names, with its carrier', async () => {
    const link = 'https://hm.delivery-status.com/pl/?orderNo=9900000000001&s=0000aaaa1111bbbb2222cccc3333dddd';
    shopLinks.read.mockResolvedValue({ links: 1, parcels: [{ tracking_number: UPS, carrier: 'ups', confidence: 'high' }], unresolved: [] });
    const { user, field } = door();
    await user.click(field);
    await user.paste(link);
    // A visitor's link is read without an account.
    expect(shopLinks.read).toHaveBeenCalledWith(link, undefined, expect.any(AbortSignal));
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal)));
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();
  });

  it('says a shop that hasn’t shipped yet has named no parcel, in place of “no number”, and takes the link to sign in', async () => {
    const link = 'https://hm.delivery-status.com/pl/?orderNo=9900000000001&s=0000aaaa1111bbbb2222cccc3333dddd';
    shopLinks.read.mockResolvedValue({ links: 1, parcels: [], unresolved: [{ platform: 'parcellab', platform_name: 'parcelLab', shop_name: 'H&M', reason: 'not_found', waitable: true }] });
    const { user, field } = door();
    await user.click(field);
    await user.paste(link);
    expect(await screen.findByText('H&M hasn’t named a parcel on this page yet: it hasn’t shipped.')).toBeVisible();
    expect(screen.getByText('Sign in, and Peek waits for it: it checks every few hours for 14 days.')).toBeVisible();
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'What tracking numbers look like' })).not.toBeInTheDocument();
    expect(field).not.toHaveAttribute('aria-invalid');
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole('note')).getByRole('button', { name: 'Sign in' }));
    expect(onSignIn).toHaveBeenCalledOnce();
    expect(takePendingAdd()).toBe(link);
  });

  it('waits for a pause before telling typed text it has no number, and answers a paste at once', async () => {
    vi.useFakeTimers();
    const { field } = door();
    type(field, 'LP');
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(800); });
    expect(screen.getByText(notFound).closest('.door-said')).toBeInTheDocument();
    type(field, '');
    fireEvent.paste(field);
    type(field, 'Thanks for your order! We’ll let you know as soon as it ships.');
    expect(screen.getByText(notFound)).toBeVisible();
  });

  it('recognises an Amazon order number and points to the orders page', async () => {
    const { user, field } = door();
    await user.click(field);
    await user.paste('302-4571983-2294617');
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent('That looks like an Amazon order number');
    expect(within(note).getByRole('link', { name: 'Open my Amazon orders' })).toHaveAttribute('href', expect.stringContaining('amazon.'));
    expect(within(note).getByRole('link', { name: 'Open my Amazon orders' })).toHaveAttribute('rel', 'noopener noreferrer');
    // The guide shows where an Amazon order's tracking number is.
    expect(within(note).getByRole('link', { name: /Amazon parcels can be tracked/ })).toHaveAttribute('href', '/guides/amazon-order-tracking');
    await user.type(field, '{Enter}');
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(mocks.detect).not.toHaveBeenCalled();
  });

  it('recognises a Temu order number and says where its tracking numbers are, with no Amazon link', async () => {
    const { user, field } = door();
    await user.click(field);
    await user.paste('PO-000-00000000000000000');
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent('That looks like a Temu order number');
    expect(note).toHaveTextContent('In Your orders, tap Track next to the order');
    expect(within(note).queryByRole('link')).not.toBeInTheDocument();
    await user.type(field, '{Enter}');
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(mocks.detect).not.toHaveBeenCalled();
  });

  it('offers the apps, which import the shop’s orders, under an order number of a shop they import from', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const { user, field } = door({ ...PEEK_SITE, shopImport: ['amazon', 'temu'] });
    await user.click(field);
    await user.paste('PO-000-00000000000000000');
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent('Import from Temu in the Peek app');
    expect(note).toHaveTextContent('On iPhone, Android or Mac, Peek finds the parcels in your orders and follows them.');
    // Each app on every device, as the landing lists them.
    expect(within(note).getAllByRole('link').map((link) => link.textContent)).toEqual(['iPhone app', 'Android app', 'Mac app']);
    expect(within(note).getByRole('link', { name: 'iPhone app' })).toHaveAttribute('href', expect.stringContaining('ct=web-shop-import&mt=8'));
    expect(within(note).getByRole('link', { name: 'Mac app' })).toHaveAttribute('href', expect.stringContaining('ct=web-shop-import&mt=12'));
    expect(counted).toHaveBeenCalledWith('shop-import-offer-shown', undefined, 'order', 'temu');
    await user.click(within(note).getByRole('link', { name: 'Android app' }));
    expect(counted).toHaveBeenCalledWith('shop-import-offer-open', undefined, 'order', 'temu');
    // A shop the apps don't import from offers nothing.
    await user.clear(field);
    await user.paste('261025ABCD1234');
    expect(await screen.findByText('That looks like a Shopee order number')).toBeVisible();
    expect(screen.queryByText(/^Import from \w+ in the Peek app$/)).not.toBeInTheDocument();
  });

  it('takes six digits for a pickup code and asks for the parcel’s tracking number', async () => {
    const { user, field } = door();
    await user.click(field);
    await user.paste('204617');
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent('That looks like a pickup code');
    expect(note).toHaveTextContent('Enter the parcel’s tracking number instead');
    await user.type(field, '{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('That looks like a pickup code');
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(mocks.detect).not.toHaveBeenCalled();
  });

  it('checks an Amazon number before looking it up, and sends account-only parcels to Amazon', async () => {
    mocks.detect.mockResolvedValueOnce({ trackingNumber: 'TBA123476789012', carrier: 'amazon-logistics', amazonShippingStatus: 'not-found' });
    const { user, field } = door();
    await user.type(field, 'TBA123476789012{Enter}');
    expect(await screen.findByText('Peek can’t follow this number: Amazon shows its tracking only in your Amazon account.')).toBeVisible();
    expect(screen.getByText('In Amazon’s app, open the parcel’s tracking, tap Share tracking and pick Peek, or paste the link into Peek.')).toBeVisible();
    // The guide's ways are these: the note links none.
    expect(screen.queryByRole('link', { name: /Amazon parcels can be tracked/ })).not.toBeInTheDocument();
    // A site whose apps don't import from Amazon doesn't offer them.
    expect(screen.queryByText(/in the Peek app/)).not.toBeInTheDocument();
    expect(mocks.lookup).not.toHaveBeenCalled();
    // Amazon Shipping tracks this one publicly.
    mocks.detect.mockResolvedValueOnce({ trackingNumber: 'TBA123476789013', carrier: 'amazon-shipping', amazonShippingStatus: 'available' });
    await user.clear(field);
    await user.type(field, 'TBA123476789013{Enter}');
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: 'TBA123476789013', carrier: 'amazon-shipping', carrierFrom: 'recognized' }, expect.any(AbortSignal)));
  });

  it('offers the apps’ import from Amazon under an Amazon number only Amazon tracks', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    mocks.detect.mockResolvedValueOnce({ trackingNumber: 'TBA123476789012', carrier: 'amazon-logistics', amazonShippingStatus: 'not-found' });
    const { user, field } = door({ ...PEEK_SITE, shopImport: ['amazon'] });
    await user.type(field, 'TBA123476789012{Enter}');
    const note = (await screen.findByText('Peek can’t follow this number: Amazon shows its tracking only in your Amazon account.')).closest('.door-note') as HTMLElement;
    expect(note).toHaveTextContent('Import from Amazon in the Peek app');
    expect(within(note).getByRole('link', { name: 'Android app' })).toHaveAttribute('href', '/android');
    expect(counted.mock.calls.filter(([name]) => name === 'shop-import-offer-shown')).toEqual([['shop-import-offer-shown', undefined, 'account', 'amazon']]);
  });

  it('asks for the postcode a carrier needs before looking the parcel up', async () => {
    mocks.detect.mockResolvedValueOnce({ trackingNumber: SHARED, carrier: 'gls-ch', asked: ['gls-ch'] });
    const { user, field, track } = door();
    await user.click(field);
    await user.paste(SHARED);
    const postcode = await screen.findByRole('textbox', { name: 'Delivery postcode' });
    // The field is found as soon as it is drawn; the focus follows in the drawing's effects.
    await waitFor(() => expect(postcode).toHaveFocus());
    expect(postcode).toHaveAccessibleDescription('The carrier needs the delivery postcode to show your parcel’s updates.');
    expect(screen.getByText('Sent to GLS Switzerland and, when needed, to tracking services. Never shown on shared links.')).toBeVisible();
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.click(track);
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the delivery postcode shown on your order.');
    expect(postcode).toHaveAttribute('aria-invalid', 'true');
    expect(postcode).toHaveFocus();
    await user.type(postcode, '80a04');
    expect(postcode).toHaveValue('8004');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.type(postcode, '{Enter}');
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: SHARED, carrier: 'gls-ch', dpdPostcode: '8004', carrierFrom: 'recognized' }, expect.any(AbortSignal));
    // The device keeps the postcode apart from the parcel, for the next one.
    expect(JSON.parse(localStorage.getItem(POSTCODES_STORAGE_KEY) ?? '[]')).toEqual([{ carrier: 'gls-ch', postcode: '8004', country: 'CH' }]);
    expect(JSON.stringify(recentFor(LINK_ID))).not.toContain('8004');
  });

  it('fills a required postcode in from one this device gave before, even for a parcel it forgot', async () => {
    rememberPostcode('dpd', '8004');
    mocks.detect.mockResolvedValueOnce({ trackingNumber: SHARED, carrier: 'gls-ch', asked: ['gls-ch'] });
    const { user, field, track } = door();
    await user.click(field);
    await user.paste(SHARED);
    const postcode = await screen.findByRole('textbox', { name: 'Delivery postcode' });
    expect(postcode).toHaveValue('8004');
    expect(screen.queryByRole('button', { name: 'Use 8004' })).not.toBeInTheDocument();
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.click(track);
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: SHARED, carrier: 'gls-ch', dpdPostcode: '8004', carrierFrom: 'recognized' }, expect.any(AbortSignal)));
  });

  it('fills a postcode in from the one this device keeps in its Settings first, and forgets it there too', async () => {
    rememberPostcode('gls-ch', '8004');
    saveDevicePostcode({ postcode: '3011', country: 'CH' });
    mocks.detect.mockResolvedValueOnce({ trackingNumber: SHARED, carrier: 'gls-ch', asked: ['gls-ch'] });
    const { user, field } = door();
    await user.click(field);
    await user.paste(SHARED);
    const postcode = await screen.findByRole('textbox', { name: 'Delivery postcode' });
    expect(postcode).toHaveValue('3011');
    await user.click(screen.getByRole('button', { name: 'Forget this postcode' }));
    expect(postcode).toHaveValue('');
    expect(devicePostcode()).toBeNull();
    expect(JSON.parse(localStorage.getItem(POSTCODES_STORAGE_KEY) ?? '[]')).toEqual([{ carrier: 'gls-ch', postcode: '8004', country: 'CH' }]);
  });

  it.each([
    ['dpd', 'With it, DPD Switzerland also shows verified scans and the delivery window.'],
    // GLS's own tracker shows no scans at all without it.
    ['gls-at', 'GLS Austria shows its scans only with the delivery postcode.'],
    // ArrowXL's shows no delivery at all.
    ['arrow-xl', 'ArrowXL shows the parcel only with the delivery postcode.'],
  ])('says what an optional postcode gives %s', async (carrier, help) => {
    mocks.detect.mockResolvedValueOnce({ trackingNumber: SHARED, carrier, asked: [carrier] });
    const { user, field } = door();
    await user.click(field);
    await user.paste(SHARED);
    expect(await screen.findByRole('textbox', { name: /Delivery postcode/ })).toHaveAccessibleDescription(help);
  });

  it('only offers a postcode this device gave before when the carrier can do without', async () => {
    rememberPostcode('gls-ch', '8004');
    mocks.detect.mockResolvedValueOnce({ trackingNumber: SHARED, carrier: 'dpd', asked: ['dpd'] });
    const { user, field } = door();
    await user.click(field);
    await user.paste(SHARED);
    const postcode = await screen.findByRole('textbox', { name: /Delivery postcode/ });
    expect(postcode).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Use 8004' }));
    expect(postcode).toHaveValue('8004');
    expect(screen.queryByRole('button', { name: 'Use 8004' })).not.toBeInTheDocument();
    // A tap opens no keyboard. A key press on the button, which goes with its offer, stays with the field it filled.
    expect(postcode).not.toHaveFocus();
    await user.clear(postcode);
    act(() => screen.getByRole('button', { name: 'Use 8004' }).focus());
    await user.keyboard('{Enter}');
    expect(postcode).toHaveValue('8004');
    expect(postcode).toHaveFocus();
  });

  it('forgets a postcode this device gave before, for every carrier', async () => {
    rememberPostcode('dpd', '8004');
    rememberPostcode('gls-ch', '8004');
    rememberPostcode('dpd', '1200');
    mocks.detect.mockResolvedValueOnce({ trackingNumber: SHARED, carrier: 'gls-ch', asked: ['gls-ch'] });
    const { user, field } = door();
    await user.click(field);
    await user.paste(SHARED);
    const postcode = await screen.findByRole('textbox', { name: 'Delivery postcode' });
    expect(postcode).toHaveValue('8004');
    await user.click(screen.getByRole('button', { name: 'Forget this postcode' }));
    expect(postcode).toHaveValue('');
    expect(postcode).toHaveFocus();
    // The field stays empty for the visitor, rather than taking the next one.
    expect(screen.queryByRole('button', { name: 'Forget this postcode' })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(POSTCODES_STORAGE_KEY) ?? '[]')).toEqual([{ carrier: 'dpd', postcode: '1200' }]);
    // A postcode typed by hand is not one to forget.
    await user.type(postcode, '3000');
    expect(screen.queryByRole('button', { name: 'Forget this postcode' })).not.toBeInTheDocument();
  });

  it('offers the carrier picker beside the carrier line', async () => {
    const { user, field, track } = door();
    await user.type(field, 'DEMO447120');
    await user.tab();
    await user.click(screen.getByRole('button', { name: 'Change' }));
    const picker = await screen.findByRole('dialog', { name: 'Carrier' });
    await user.type(within(picker).getByRole('combobox', { name: 'Search carriers' }), 'GLS Switz');
    await user.click(within(picker).getByRole('option', { name: /GLS Switzerland/ }));
    expect(document.querySelector('.door-line')).toHaveTextContent('GLS Switzerland Chosen by you');
    // The chosen carrier asks for a postcode: its field takes the focus.
    expect(screen.getByRole('textbox', { name: 'Delivery postcode' })).toHaveFocus();
    await user.keyboard('8004');
    await user.click(track);
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: 'DEMO447120', carrier: 'gls-ch', dpdPostcode: '8004', carrierFrom: 'reader' }, expect.any(AbortSignal)));
  });

  it('says before tracking that a carrier picked by hand issues no number like this one', async () => {
    const refusal = vi.fn(async (_path: string, init?: RequestInit) => Response.json({ refused: JSON.parse(String(init?.body)).carrier === 'nz-couriers' }));
    vi.stubGlobal('fetch', refusal);
    const { user, field, track } = door();
    await user.type(field, 'DEMO4471204');
    await user.tab();
    await user.click(screen.getByRole('button', { name: 'Change' }));
    const picker = await screen.findByRole('dialog', { name: 'Carrier' });
    await user.type(within(picker).getByRole('combobox', { name: 'Search carriers' }), 'New Zealand Couriers');
    await user.click(within(picker).getByRole('option', { name: /New Zealand Couriers/ }));
    await waitFor(() => expect(document.querySelector('.door-line')).toHaveTextContent('New Zealand Couriers doesn’t issue numbers like this one'));
    expect(refusal).toHaveBeenCalledWith('/api/public/refusal', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ carrier: 'nz-couriers', trackingNumber: 'DEMO4471204' }) }));
    // A warning, not a refusal: the reader may track it anyway.
    await user.click(track);
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: 'DEMO4471204', carrier: 'nz-couriers', carrierFrom: 'reader' }, expect.any(AbortSignal)));
  });

  it('leads to the chosen carrier’s field when the choice lands just after the door redrew', async () => {
    let answer!: (value: { trackingNumber: string; carrier: string }) => void;
    mocks.detect.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const { user, field } = door();
    await user.type(field, SHARED);
    await user.click(await screen.findByRole('button', { name: 'Change' }));
    const picker = await screen.findByRole('dialog', { name: 'Carrier' });
    await user.type(within(picker).getByRole('combobox', { name: 'Search carriers' }), 'GLS Switz');
    const option = within(picker).getByRole('option', { name: /GLS Switzerland/ });
    // The carriers' answer redraws the door; the click comes before React has run that drawing's effects.
    const line = document.querySelector('.door-line')!;
    const redrawn = new Promise<void>((resolve) => {
      const observer = new MutationObserver(() => {
        observer.disconnect();
        fireEvent.click(option);
        resolve();
      });
      observer.observe(line, { attributes: true, childList: true, subtree: true, characterData: true });
    });
    answer({ trackingNumber: SHARED, carrier: 'unknown' });
    await redrawn;
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(document.querySelector('.door-line')).toHaveTextContent('GLS Switzerland Chosen by you');
    expect(screen.getByRole('textbox', { name: 'Delivery postcode' })).toHaveFocus();
  });

  it('hands the keyboard back to “Change” when the picker closes without a choice, in a browser that leaves a clicked button unfocused', async () => {
    const { user, field } = door();
    await user.type(field, 'DEMO447120');
    await user.tab();
    const change = screen.getByRole('button', { name: 'Change' });
    expect(change).not.toHaveFocus();
    // Safari's click: the button is pressed without taking the focus.
    fireEvent.click(change);
    await screen.findByRole('dialog', { name: 'Carrier' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(change).toHaveFocus();
  });

  it('keeps the way to the picker in place while the carriers are asked', async () => {
    mocks.detect.mockReturnValueOnce(new Promise(() => undefined));
    const { user, field } = door();
    await user.type(field, SHARED);
    // Leaving the field for the button starts the asking; the button must still be there for the click.
    await user.click(await screen.findByRole('button', { name: 'Change' }));
    expect(mocks.detect).toHaveBeenCalledOnce();
    const picker = await screen.findByRole('dialog', { name: 'Carrier' });
    expect(within(picker).getByText('Checking tracking services…')).toBeInTheDocument();
    expect(within(picker).queryByText('Asking…')).not.toBeInTheDocument();
    await user.type(within(picker).getByRole('combobox', { name: 'Search carriers' }), 'SEUR');
    await user.click(within(picker).getByRole('option', { name: /SEUR/ }));
    expect(document.querySelector('.door-line')).toHaveTextContent('SEUR Chosen by you');
  });

  it('counts a burst limit down on the button, without announcing every second', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
    mocks.lookup.mockRejectedValueOnce(new ParcelLinkError('burst', { retryAfterSeconds: 42 }));
    const { field } = door();
    type(field, UPS);
    fireEvent.submit(field.closest('form')!);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    const note = screen.getByRole('alert');
    expect(note).toHaveTextContent('Lots of lookups from your networkTo keep carriers happy, Peek slows down busy networks. Try again in a minute.');
    const waiting = screen.getByRole('button', { name: 'Try again in 0:42' });
    expect(waiting).toBeDisabled();
    expect(waiting.closest('[aria-live], [role="alert"], [role="status"]')).toBeNull();
    expect(field.value).toBe(UPS);
    await act(async () => { await vi.advanceTimersByTimeAsync(2_000); });
    expect(screen.getByRole('button', { name: 'Try again in 0:40' })).toBeDisabled();
    // A submit during the wait spends nothing.
    fireEvent.submit(field.closest('form')!);
    expect(mocks.lookup).toHaveBeenCalledOnce();
    await act(async () => { await vi.advanceTimersByTimeAsync(40_000); });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    const track = screen.getByRole('button', { name: 'Track' });
    expect(track).toBeEnabled();
    fireEvent.click(track);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(onTracked).toHaveBeenCalledOnce();
  });

  it('says to sign in when the day’s lookups are used up', async () => {
    mocks.lookup.mockRejectedValueOnce(new ParcelLinkError('daily', { retryAfterSeconds: 3_600 }));
    const { user, field, track } = door();
    await user.type(field, `${UPS}{Enter}`);
    const note = await screen.findByRole('alert');
    expect(note).toHaveTextContent('No lookups left for today');
    expect(note).toHaveTextContent('Sign in to keep going.');
    expect(track).toBeEnabled();
    await user.click(within(note).getByRole('button', { name: 'Sign in' }));
    expect(onSignIn).toHaveBeenCalledOnce();
    expect(field.value).toBe(UPS);
    // Signed in, the deliveries' add sheet opens with it.
    expect(takePendingAdd()).toBe(UPS);
  });

  it('asks a visitor to sign in over the door when it can, and keeps what they typed for their deliveries', async () => {
    mocks.lookup.mockRejectedValue(new ParcelLinkError('daily', { retryAfterSeconds: 3_600 }));
    const signInWith = {
      configured: true, googleEnabled: true, emailOtpEnabled: true,
      signInWithGoogle: vi.fn(async () => { expect(takePendingAdd()).toBe(UPS); }),
      sendCode: vi.fn(async () => undefined), verifyCode: vi.fn(async () => undefined),
    };
    const session: PeekSession = { account: 'visitor', signIn: () => undefined, signInWith };
    const user = userEvent.setup();
    render(<PeekSessionProvider value={session}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></PeekSessionProvider>, { wrapper: servingGuides });
    await user.type(screen.getByRole('textbox', { name: 'Tracking number or link' }), `${UPS}{Enter}`);
    await user.click(within(await screen.findByRole('alert')).getByRole('button', { name: 'Sign in' }));
    const sheet = screen.getByRole('dialog', { name: 'Sign in to unlock this' });
    expect(sheet.querySelector('.peek-unlock__what')).toHaveTextContent('Sign in, and you keep going, starting with the parcel you just typed. Your parcels on this device can come with you, with their names.');
    // Not now leaves the door as it was, and notes nothing.
    await user.click(within(sheet).getByRole('button', { name: 'Not now' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(takePendingAdd()).toBeNull();

    await user.click(within(screen.getByRole('alert')).getByRole('button', { name: 'Sign in' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Continue with Google' }));
    expect(signInWith.signInWithGoogle).toHaveBeenCalledOnce();
    expect(onSignIn).not.toHaveBeenCalled();
  });

  it('keeps the field and the device’s parcels when offline, and offers to try again', async () => {
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID }), now: Date.now() });
    mocks.lookup.mockRejectedValueOnce(new ParcelLinkError('offline'));
    const { user, field } = door();
    await user.type(field, `${UPS}{Enter}`);
    const note = await screen.findByRole('alert');
    expect(note).toHaveTextContent('You’re offlineReconnect, then track again. Parcels already on this device stay listed.');
    expect(field.value).toBe(UPS);
    expect(screen.getByRole('region', { name: 'On this device' })).toBeVisible();
    act(() => { window.dispatchEvent(new Event('online')); });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
  });

  it.each([
    [new ParcelLinkError('server'), 'Peek couldn’t look it upSomething went wrong on Peek’s side.', 'Try again', 'server'],
    [new ParcelLinkError('server', { down: { planned: false, backAround: null, unanswered: true } }), 'Peek couldn’t look it upCheck your internet connection and try again.', 'Try again', 'offline'],
    [new ParcelLinkError('validation', { guidance: 'error.trackingNumber' }), 'Check the tracking number and selected carrier, then try again.', 'Track', 'refused'],
    [new Error('unexpected'), 'Peek couldn’t look it up', 'Try again', 'server'],
  ])('explains a failed lookup, counts why and loses nothing: %s', async (error, message, button, why) => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    mocks.lookup.mockRejectedValueOnce(error);
    const { user, field } = door();
    await user.type(field, `${UPS}{Enter}`);
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(onTracked).not.toHaveBeenCalled();
    expect(field.value).toBe(UPS);
    expect(field).toBeVisible();
    await user.click(screen.getByRole('button', { name: button }));
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-lookup')).toEqual([
      ['parcel-lookup', 'error', undefined, why], ['parcel-lookup', 'success'],
    ]);
    counted.mockRestore();
  });

  it('says in one word why the browser check failed with its notice, and nothing more', async () => {
    const analytics = await import('../lib/analytics');
    const counted = vi.spyOn(analytics, 'trackAction');
    mocks.lookup.mockRejectedValueOnce(new LookupVerificationError('widget-300030'));
    const { user, field } = door();
    await user.type(field, `${UPS}{Enter}`);
    await screen.findByRole('alert');
    expect(counted.mock.calls.filter(([name]) => name === 'door-verification')).toEqual([['door-verification', undefined, undefined, 'widget-300030']]);
    expect(JSON.stringify(counted.mock.calls)).not.toContain(UPS);
    counted.mockRestore();
  });

  it.each([
    ['script', 'A blocker or your network stopped the check: allow challenges.cloudflare.com or try another network'],
    ['widget-600010', 'The check didn’t recognize this browser: turn off any VPN or privacy extension'],
    ['timeout', 'The check couldn’t finish. Try again.'],
  ] as const)('says what a reader can do about a failed browser check: %s', async (reason, advice) => {
    mocks.lookup.mockRejectedValueOnce(new LookupVerificationError(reason));
    const { user, field } = door();
    await user.type(field, `${UPS}{Enter}`);
    expect(await screen.findByRole('alert')).toHaveTextContent(advice);
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
  });

  describe('while the browser is checked', () => {
    type Told = Required<NonNullable<Parameters<typeof mountLookupVerification>[2]>>;
    const checks = async () => {
      const verification = await import('./lookup/verification');
      const mounted = vi.spyOn(verification, 'mountLookupVerification');
      onTestFinished(() => mounted.mockRestore());
      return () => mounted.mock.lastCall![2] as Told;
    };

    it('says so to a number that has waited long for it, and stops once it is checked', async () => {
      const told = await checks();
      let answer!: (value: ParcelLookup) => void;
      mocks.lookup.mockReturnValueOnce(new Promise<ParcelLookup>((resolve) => { answer = resolve; }));
      const { user, field } = door();
      await user.type(field, `${UPS}{Enter}`);
      expect(screen.queryByText('Checking your browser…')).toBeNull();
      act(() => told().onWait(true));
      expect(screen.getByText('Checking your browser…')).toBeVisible();
      expect(screen.getByText('Checking your browser…').closest('[aria-live]')).toHaveAttribute('aria-busy', 'false');
      act(() => told().onWait(false));
      expect(screen.queryByText('Checking your browser…')).toBeNull();
      await act(async () => { answer(lookup); });
      await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    });

    it('says so instead of the carriers being asked', async () => {
      const told = await checks();
      mocks.detect.mockReturnValue(new Promise(() => undefined));
      const { user, field } = door();
      await user.type(field, `${SHARED}{Enter}`);
      expect(screen.getByText('Checking tracking services…')).toBeVisible();
      act(() => told().onWait(true));
      expect(screen.getAllByText('Checking your browser…')).toHaveLength(1);
      expect(screen.queryByText('Checking tracking services…')).toBeNull();
    });

    it('looks the number up by itself when the check passes after its notice, and counts it', async () => {
      const told = await checks();
      const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
      onTestFinished(() => counted.mockRestore());
      mocks.lookup.mockRejectedValueOnce(new LookupVerificationError('timeout'));
      const { user, field } = door();
      await user.type(field, `${UPS}{Enter}`);
      await screen.findByRole('alert');
      act(() => told().onLate());
      await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
      expect(mocks.lookup).toHaveBeenCalledTimes(2);
      expect(counted.mock.calls.filter(([name]) => name === 'door-verification-late')).toHaveLength(1);
    });

    it('looks nothing up after a late check once another number is in the field', async () => {
      const told = await checks();
      const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
      onTestFinished(() => counted.mockRestore());
      mocks.lookup.mockRejectedValueOnce(new LookupVerificationError('timeout'));
      const { user, field } = door();
      await user.type(field, `${UPS}{Enter}`);
      await screen.findByRole('alert');
      type(field, '1ZDEMO202600000002');
      act(() => told().onLate());
      await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
      expect(mocks.lookup).toHaveBeenCalledOnce();
      expect(onTracked).not.toHaveBeenCalled();
      expect(field).toHaveValue('1ZDEMO202600000002');
      expect(counted.mock.calls.filter(([name]) => name === 'door-verification-late')).toEqual([]);
    });
  });

  it('offers a phone the app under a failed browser check, and a computer nothing', async () => {
    const analytics = await import('../lib/analytics');
    const counted = vi.spyOn(analytics, 'trackAction');
    const agent = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
    mocks.lookup.mockRejectedValueOnce(new LookupVerificationError('widget-600010'));
    const { user, field, view } = door({ ...PLAIN_SITE, appStore: { id: '123456789', providerToken: null } });
    await user.type(field, `${UPS}{Enter}`);
    const alert = await screen.findByRole('alert');
    const get = within(alert).getByRole('link', { name: 'Get' });
    expect(get).toHaveAttribute('href', '/app?utm_source=door-check');
    expect(alert).toHaveTextContent('Track it in the Peek app');
    get.addEventListener('click', (event) => event.preventDefault());
    await user.click(get);
    expect(counted).toHaveBeenCalledWith('door-verification-app');
    agent.mockReturnValue('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0');
    view.unmount();
    mocks.lookup.mockRejectedValueOnce(new LookupVerificationError('widget-600010'));
    const desktop = door({ ...PLAIN_SITE, appStore: { id: '123456789', providerToken: null } });
    await desktop.user.type(desktop.field, `${UPS}{Enter}`);
    expect(within(await screen.findByRole('alert')).queryByRole('link', { name: 'Get' })).toBeNull();
    agent.mockRestore();
    counted.mockRestore();
  });

  it('shows assistants their own way in under a failed browser check, where they can connect', async () => {
    mocks.lookup.mockRejectedValueOnce(new LookupVerificationError('widget-600010'));
    const { user, field, view } = door({ ...PLAIN_SITE, assistants: true });
    await user.type(field, `${UPS}{Enter}`);
    const alert = await screen.findByRole('alert');
    // What readers read comes first, the line for assistants after it.
    expect(alert).toHaveTextContent('The check didn’t recognize this browser:');
    expect(alert).toHaveTextContent('AI assistants have their own way into Peek, with no browser check:');
    expect(within(alert).getByRole('link', { name: 'Connect Peek to Claude, ChatGPT or Gemini' })).toHaveAttribute('href', '/assistants');
    view.unmount();
    mocks.lookup.mockRejectedValueOnce(new LookupVerificationError('widget-600010'));
    const plain = door(PLAIN_SITE);
    await plain.user.type(plain.field, `${UPS}{Enter}`);
    expect(await screen.findByRole('alert')).not.toHaveTextContent('AI assistants');
  });

  it('asks once while a lookup is on its way, and drops it when the door closes', async () => {
    let answer: (value: ParcelLookup) => void = () => undefined;
    mocks.lookup.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const { user, field, track, view } = door();
    await user.type(field, '1234577899');
    await user.click(track);
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledOnce());
    expect(track).toBeDisabled();
    fireEvent.submit(field.closest('form')!);
    expect(mocks.lookup).toHaveBeenCalledTimes(1);
    const signal = mocks.lookup.mock.calls[0][1] as AbortSignal;
    view.unmount();
    expect(signal.aborted).toBe(true);
    answer(lookup);
    await Promise.resolve();
    expect(onTracked).not.toHaveBeenCalled();
  });

  it('counts each notice that stops it once as it appears, by a fixed name and never with the text', async () => {
    const analytics = await import('../lib/analytics');
    const counted = vi.spyOn(analytics, 'trackAction');
    vi.useFakeTimers();
    const { field } = door();
    type(field, 'hello');
    expect(counted).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(800); });
    expect(counted.mock.calls).toEqual([['door-no-number']]);
    // More words, and more pauses, are the same notice.
    type(field, 'hello there');
    act(() => { vi.advanceTimersByTime(800); });
    expect(counted).toHaveBeenCalledOnce();
    type(field, TYPO_NUMBER);
    act(() => { vi.advanceTimersByTime(800); });
    expect(counted.mock.calls).toEqual([['door-no-number'], ['door-check-digit']]);
    expect(JSON.stringify(counted.mock.calls)).not.toMatch(/hello|LX/);
    counted.mockRestore();
  });

  it('pastes from the clipboard with its own button', async () => {
    const { user } = door();
    await navigator.clipboard.writeText(`Your order has shipped: ${UPS}`);
    await user.click(screen.getByRole('button', { name: 'Paste' }));
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal)));
    expect(screen.queryByRole('button', { name: 'Paste' })).not.toBeInTheDocument();
  });

  it('takes the installed app icon’s menu at the door: “Paste tracking number” pastes, “Add parcel” readies the field', async () => {
    window.history.replaceState(null, '', '/?shortcut=paste');
    userEvent.setup();
    await navigator.clipboard.writeText(`Your order has shipped: ${UPS}`);
    const pasted = door();
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal)));
    expect(window.location.search).toBe('');
    pasted.view.unmount();
    window.history.replaceState(null, '', '/?shortcut=add');
    const { field } = door();
    await waitFor(() => expect(field).toHaveFocus());
    expect(window.location.search).toBe('');
  });

  it('explains how to paste by hand when the browser keeps the clipboard to itself, or when it is empty', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const { user, field } = door();
    const read = vi.spyOn(navigator.clipboard, 'readText').mockRejectedValueOnce(new DOMException('denied', 'NotAllowedError'));
    await user.click(screen.getByRole('button', { name: 'Paste' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t pasteThis browser didn’t let Peek read the clipboard. Click the field and paste there.');
    expect(field).toHaveFocus();
    expect(counted).toHaveBeenCalledWith('parcel-paste', 'error', undefined, 'blocked');
    expect(document.querySelector('.door-pip')).toBeNull();
    read.mockResolvedValueOnce('  ');
    await user.click(screen.getByRole('button', { name: 'Paste' }));
    expect(await screen.findByText('The clipboard is empty. Copy the tracking number or the shipping message first.')).toBeVisible();
    // The note goes once the field has something.
    await user.type(field, '1');
    expect(screen.queryByText('Couldn’t paste')).not.toBeInTheDocument();
    expect(counted.mock.calls.filter(([name]) => name === 'parcel-paste')).toEqual([['parcel-paste', 'error', undefined, 'blocked'], ['parcel-paste', 'error', undefined, 'empty']]);
    counted.mockRestore();
  });

  it('tells a touch screen to long-press instead', async () => {
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: query.includes('coarse') || query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const { user } = door();
    vi.spyOn(navigator.clipboard, 'readText').mockRejectedValueOnce(new Error('denied'));
    await user.click(screen.getByRole('button', { name: 'Paste' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Long-press the field and choose Paste.');
  });

  it('keeps what was typed before the page came alive', async () => {
    userEvent.setup();
    const container = document.createElement('div');
    document.body.append(container);
    container.innerHTML = renderToString(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />);
    // The page as the server sent it: the field takes text, and what is tracked waits (`DOOR_BOOTSTRAP`).
    const field = container.querySelector('textarea')!;
    expect(within(container).getByRole('button', { name: 'Sign in' })).toBeDisabled();
    expect(within(container).getByRole('button', { name: 'Track' })).toBeEnabled();
    expect(within(container).getByRole('button', { name: 'Paste' })).toBeDisabled();
    field.value = UPS;
    let root: Root;
    await act(async () => { root = hydrateRoot(container, <FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />); });
    expect(container.querySelector('textarea')).toBe(field);
    expect(field.value).toBe(UPS);
    expect(container.querySelector('.door-line')).toHaveTextContent('UPS Detected carrier');
    fireEvent.click(within(container).getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal)));
    act(() => root.unmount());
    container.remove();
  });

  it('asks the carrier whose page’s box the number was typed into, even about a number of no known shape', async () => {
    mocks.detect.mockImplementation(async (trackingNumber: string) => ({ trackingNumber, carrier: 'mtscn', asked: ['mtscn'] }));
    writeCarrierHandoff('DEMO447120', Date.now(), { carrier: 'mtscn' });
    render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    expect(mocks.detect).toHaveBeenCalledWith('DEMO447120', expect.any(AbortSignal), false, 'mtscn');
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: 'DEMO447120', carrier: 'mtscn', carrierFrom: 'recognized' }, expect.any(AbortSignal)));
  });

  it('looks up a number typed into a carrier’s page’s box once it opens, and only that once', async () => {
    writeCarrierHandoff(`  Your order has shipped: ${UPS}  `);
    const view = render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    // Put in as if pasted: a certain carrier goes straight on, the field hidden behind the number it found.
    expect(document.querySelector('textarea')).toHaveValue(`Your order has shipped: ${UPS}`);
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal));
    expect(document.querySelector('.door-field__number')).toHaveTextContent(UPS);
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)).toBeNull();
    // The door opened again starts empty.
    view.unmount();
    expect(door().field).toHaveValue('');
    expect(mocks.lookup).toHaveBeenCalledOnce();
  });

  it('waits with a number a parcel’s page hands back, its carrier picker open, until a carrier is chosen and tracked', async () => {
    writeCarrierHandoff('DEMO4471205', Date.now(), { pick: true });
    const user = userEvent.setup();
    render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    expect(document.querySelector('textarea')).toHaveValue('DEMO4471205');
    const picker = await screen.findByRole('dialog', { name: 'Carrier' });
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.type(within(picker).getByRole('combobox', { name: 'Search carriers' }), 'UPS');
    await user.click(within(picker).getByRole('option', { name: /^UPS/ }));
    expect(document.querySelector('.door-line')).toHaveTextContent('UPS Chosen by you');
    await user.click(screen.getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: 'DEMO4471205', carrier: 'ups', carrierFrom: 'reader' }, expect.any(AbortSignal)));
    expect(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)).toBeNull();
  });

  it('moves the lookup whose page handed its number back to the carrier chosen, on the same link', async () => {
    const waiting = (carrier: 'unknown' | 'ups') => testView({ parcel: { trackingNumber: 'DEMO4471205', carrier, syncStatus: 'pending' }, stages: ['pending'] });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: waiting('unknown') });
    const moved: ParcelLookup = { id: LINK_ID, key: OWNER_KEY, view: waiting('ups') };
    mocks.change.mockResolvedValue(moved);
    writeCarrierHandoff('DEMO4471205', Date.now(), { pick: true, link: LINK_ID });
    const user = userEvent.setup();
    render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    const picker = await screen.findByRole('dialog', { name: 'Carrier' });
    await user.type(within(picker).getByRole('combobox', { name: 'Search carriers' }), 'UPS');
    await user.click(within(picker).getByRole('option', { name: /^UPS/ }));
    await user.click(screen.getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(onTracked).toHaveBeenCalledExactlyOnceWith({ id: LINK_ID, key: OWNER_KEY, carrier: 'ups', response: moved.view }));
    expect(mocks.change).toHaveBeenCalledExactlyOnceWith(LINK_ID, OWNER_KEY, { trackingNumber: 'DEMO4471205', carrier: 'ups', carrierFrom: 'reader' }, expect.any(AbortSignal));
    expect(mocks.lookup).not.toHaveBeenCalled();
  });

  it('takes a number its page hands back with the carrier the page names chosen, its field for the phone digits ready', async () => {
    // JT and 13 digits fit J&T and J&T China, which shows them only with the last 4 digits of a phone.
    const JT = 'JT0805136742918';
    const waiting = (carrier: 'unknown' | 'j-and-t-cn') => testView({ parcel: { trackingNumber: JT, carrier, syncStatus: 'pending' }, stages: ['pending'] });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: waiting('unknown') });
    const moved: ParcelLookup = { id: LINK_ID, key: OWNER_KEY, view: waiting('j-and-t-cn') };
    mocks.change.mockResolvedValue(moved);
    writeCarrierHandoff(JT, Date.now(), { pick: true, link: LINK_ID, carrier: 'j-and-t-cn' });
    const user = userEvent.setup();
    render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    const digits = await screen.findByRole('textbox', { name: /^Last 4 digits of the phone number/ });
    await waitFor(() => expect(digits).toHaveFocus());
    expect(screen.queryByRole('dialog', { name: 'Carrier' })).toBeNull();
    await user.type(digits, '0123');
    await user.click(screen.getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(onTracked).toHaveBeenCalledExactlyOnceWith({ id: LINK_ID, key: OWNER_KEY, carrier: 'j-and-t-cn', response: moved.view }));
    expect(mocks.change).toHaveBeenCalledExactlyOnceWith(LINK_ID, OWNER_KEY, { trackingNumber: JT, carrier: 'j-and-t-cn', phoneDigits: '0123', carrierFrom: 'reader' }, expect.any(AbortSignal));
  });

  it('asks a carrier that needs them for the postcode and house number, says what is missing, and sends both in its link', async () => {
    const REF = '9000000001';
    const waiting = testView({ parcel: { trackingNumber: REF, carrier: 'trans-o-flex', syncStatus: 'pending' }, stages: ['pending'] });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: waiting });
    mocks.change.mockResolvedValue({ id: LINK_ID, key: OWNER_KEY, view: waiting });
    writeCarrierHandoff(REF, Date.now(), { pick: true, link: LINK_ID, carrier: 'trans-o-flex' });
    const user = userEvent.setup();
    render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    await user.type(await screen.findByRole('textbox', { name: /^Delivery postcode/ }), '10115');
    await user.click(screen.getByRole('button', { name: 'Track' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the house number of the delivery address, such as 12 or 12a.');
    const houseNumber = screen.getByRole('textbox', { name: /^House number/ });
    expect(houseNumber).toHaveAttribute('aria-invalid', 'true');
    // The postcode goes to that carrier alone too: each line is said once, for both.
    const help = 'trans-o-flex shows the parcel only with the postcode and house number.';
    expect(screen.getAllByText(help)).toHaveLength(1);
    expect(houseNumber).toHaveAccessibleDescription(help);
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toHaveAccessibleDescription(help);
    expect(screen.queryByText(/when needed, to tracking services/)).not.toBeInTheDocument();
    expect(screen.getAllByText('Never shown on shared links.')).toHaveLength(1);
    await user.type(houseNumber, '12a');
    await user.click(screen.getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(mocks.change).toHaveBeenCalledExactlyOnceWith(LINK_ID, OWNER_KEY, { trackingNumber: REF, carrier: 'trans-o-flex',
      deliveryAddress: { postcode: '10115', houseNumber: '12a' }, carrierFrom: 'reader' }, expect.any(AbortSignal)));
  });

  it('looks the number up afresh when this device no longer holds the key of the link that handed it back', async () => {
    writeCarrierHandoff('DEMO4471205', Date.now(), { pick: true, link: OTHER_LINK_ID });
    const user = userEvent.setup();
    render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    const picker = await screen.findByRole('dialog', { name: 'Carrier' });
    await user.type(within(picker).getByRole('combobox', { name: 'Search carriers' }), 'UPS');
    await user.click(within(picker).getByRole('option', { name: /^UPS/ }));
    await user.click(screen.getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: 'DEMO4471205', carrier: 'ups', carrierFrom: 'reader' }, expect.any(AbortSignal)));
    expect(mocks.change).not.toHaveBeenCalled();
  });

  it('leaves a number from a carrier’s page for later while it makes sure whose the landing is', async () => {
    const { PeekSessionProvider } = await import('./session');
    writeCarrierHandoff(UPS);
    const view = render(<PeekSessionProvider value={{ account: 'checking', signIn: () => undefined }}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></PeekSessionProvider>, { wrapper: servingGuides });
    expect(document.querySelector('textarea')).toHaveValue('');
    expect(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)).not.toBeNull();
    // Nobody is signed in after all: this landing takes it.
    view.rerender(<PeekSessionProvider value={{ account: 'visitor', signIn: () => undefined }}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></PeekSessionProvider>);
    expect(document.querySelector('textarea')).toHaveValue(UPS);
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal));
    expect(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)).toBeNull();
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    view.unmount();
  });

  describe('a link to a number', () => {
    const linkTo = (text: string) => {
      window.history.replaceState(null, '', `/track#${encodeURIComponent(text)}`);
      holdTrackLink();
      onTestFinished(() => { takeTrackLink(); });
    };

    it('fills the field as if typed, asks nobody until Track, and counts what it led to', async () => {
      linkTo(` ${UPS} `);
      const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
      const { field, user } = door();
      await waitFor(() => expect(field).toHaveValue(UPS));
      expect(window.location.pathname).toBe('/');
      expect(window.location.hash).toBe('');
      expect(counted).toHaveBeenCalledWith('track-link-shown', undefined, 'door');
      expect(mocks.detect).not.toHaveBeenCalled();
      expect(mocks.lookup).not.toHaveBeenCalled();
      expect(field).not.toHaveFocus();
      // A computer is offered no app.
      expect(screen.queryByRole('link', { name: 'Open' })).toBeNull();
      await user.click(screen.getByRole('button', { name: 'Track' }));
      await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
      expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal));
      expect(counted.mock.calls.filter(([name]) => name === 'track-link-add')).toEqual([['track-link-add', undefined, 'door']]);
      counted.mockRestore();
    });

    it('counts neither the tap nor the parcel once the reader typed another number', async () => {
      linkTo(UPS);
      const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
      const { field, user } = door();
      await waitFor(() => expect(field).toHaveValue(UPS));
      await user.clear(field);
      await user.type(field, '1ZDEMO202600000029');
      await user.click(screen.getByRole('button', { name: 'Track' }));
      await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
      expect(counted.mock.calls.filter(([name]) => name.startsWith('track-link-'))).toEqual([['track-link-shown', undefined, 'door']]);
      counted.mockRestore();
    });

    it('offers an iPhone to open the number in the app, and Android its intent link to it', async () => {
      const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
      const agent = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
      linkTo(UPS);
      const iphone = door(PEEK_SITE);
      const open = await screen.findByRole('link', { name: 'Open' });
      expect(open).toHaveAttribute('href', `peekdeliverytracker://add?tracking=${UPS}`);
      expect(screen.getByText('Have the Peek app?')).toBeInTheDocument();
      expect(counted).toHaveBeenCalledWith('track-link-app-shown', undefined, 'door', 'iphone');
      open.addEventListener('click', (event) => event.preventDefault());
      await iphone.user.click(open);
      expect(counted).toHaveBeenCalledWith('track-link-app-open', undefined, 'door', 'iphone');
      // What the field holds goes to the app, as the reader left it.
      type(iphone.field, 'TEST0001');
      expect(open).toHaveAttribute('href', 'peekdeliverytracker://add?tracking=TEST0001');
      iphone.view.unmount();
      resetShown();

      agent.mockReturnValue('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36');
      linkTo(UPS);
      door(PEEK_SITE);
      const intent = await screen.findByRole('link', { name: 'Open' });
      // While its closed test is open, the way to the app is its steps' page.
      expect(intent).toHaveAttribute('href', `intent://add?tracking=${UPS}#Intent;scheme=peekdeliverytracker;package=${PEEK_SITE.android!.package};`
        + `S.browser_fallback_url=${encodeURIComponent(`${window.location.origin}/android`)};end`);
      expect(counted).toHaveBeenCalledWith('track-link-app-shown', undefined, 'door', 'android');
      agent.mockRestore();
      counted.mockRestore();
    });

    it('waits for the account: someone signed in takes it in their own Add', async () => {
      linkTo(UPS);
      const session: PeekSession = { account: 'checking', signIn: vi.fn() };
      const view = render(<PeekSessionProvider value={session}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></PeekSessionProvider>, { wrapper: servingGuides });
      await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
      expect(screen.getByRole('textbox', { name: 'Tracking number or link' })).toHaveValue('');
      view.unmount();
      expect(takeTrackLink()).toEqual({ text: UPS, address: false });
    });

    describe('whose number stood in the address', () => {
      const linkAt = (number: string) => {
        window.history.replaceState(null, '', trackLinkOf(number, new URLSearchParams()));
        holdTrackLink();
        onTestFinished(() => { takeTrackLink(); });
      };
      const checked = async (answer: () => Promise<string | null>) => {
        const asked = vi.spyOn(await import('./lookup/verification'), 'watchLookupProof').mockImplementation(answer);
        const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
        onTestFinished(() => { asked.mockRestore(); counted.mockRestore(); });
        return { asked, links: () => counted.mock.calls.filter(([name]) => name.startsWith('track-link-')), counted };
      };

      it('fills the field and looks nothing up, and counts the browser check, each press of Track and the parcel', async () => {
        const { links, counted } = await checked(async () => 'proof');
        linkAt(UPS);
        const { field, user } = door();
        await waitFor(() => expect(links()).toEqual([
          ['track-link-shown', undefined, 'door', 'address'],
          ['track-link-check', 'success', 'door', 'address'],
        ]));
        expect(field).toHaveValue(UPS);
        expect(window.location.href).toBe(`${window.location.origin}/`);
        expect(mocks.lookup).not.toHaveBeenCalled();
        expect(mocks.detect).not.toHaveBeenCalled();
        mocks.lookup.mockRejectedValueOnce(new ParcelLinkError('server'));
        await user.click(screen.getByRole('button', { name: 'Track' }));
        await user.click(await screen.findByRole('button', { name: 'Try again' }));
        await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
        expect(links().slice(2)).toEqual([
          ['track-link-tap', undefined, 'door', 'address'],
          ['track-link-tap', undefined, 'door', 'address'],
          ['track-link-add', undefined, 'door', 'address'],
        ]);
        expect(JSON.stringify(counted.mock.calls)).not.toContain(UPS);
      });

      it('counts why the browser check failed, and nothing for one the page itself ended or never needed', async () => {
        for (const [answer, last] of [
          [async () => { throw new LookupVerificationError('widget-600010'); }, ['track-link-check', 'error', 'door', 'widget-600010']],
          [async () => { throw new LookupVerificationError('other'); }, ['track-link-shown', undefined, 'door', 'address']],
          [async () => null, ['track-link-shown', undefined, 'door', 'address']],
        ] as const) {
          const { asked, links, counted } = await checked(answer);
          linkAt(UPS);
          const { view } = door();
          await waitFor(() => expect(asked).toHaveBeenCalled());
          await act(async () => { await new Promise((resolve) => setTimeout(resolve, 20)); });
          await waitFor(() => expect(links().at(-1)).toEqual(last));
          view.unmount();
          asked.mockRestore();
          counted.mockRestore();
        }
      });

      it('asks nothing more of a number after the `#`', async () => {
        const { asked, links } = await checked(async () => 'proof');
        linkTo(UPS);
        door();
        await waitFor(() => expect(links()).toEqual([['track-link-shown', undefined, 'door']]));
        expect(asked).not.toHaveBeenCalled();
      });
    });
  });

  describe('a share to the installed app', () => {
    const shareAt = (marker: string) => {
      window.history.replaceState({}, '', `/?share-target=${marker}`);
      onTestFinished(() => window.history.replaceState({}, '', '/'));
    };
    /** The worker's drafts: the lookup's own requests go elsewhere. */
    const draft = (trackingInput: string | null) => {
      const fetch = vi.fn(async (address: string) => !address.startsWith('/share-target/') ? Response.json({})
        : trackingInput === null ? new Response(null, { status: 404 }) : Response.json({ label: 'Order', trackingInput }));
      vi.stubGlobal('fetch', fetch);
      return () => fetch.mock.calls.filter(([address]) => address.startsWith('/share-target/')).map(([address]) => address);
    };

    it('looks up what was shared as if it were pasted, and takes the share out of the address', async () => {
      const id = '00000000-0000-4000-8000-0000000000d1';
      shareAt(id);
      const drafts = draft(`Your order has shipped: ${UPS}`);
      const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
      const { field } = door();
      await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal)));
      expect(field).toHaveValue(`Your order has shipped: ${UPS}`);
      expect(drafts()).toEqual([`/share-target/draft/${id}`]);
      expect(counted).toHaveBeenCalledWith('parcel-share-received');
      expect(window.location.search).toBe('');
      counted.mockRestore();
    });

    it('says where a failed paste does that a share brought too much, or nothing', async () => {
      shareAt('too-large');
      const drafts = draft(null);
      const first = door();
      expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t pasteThe shared text is too long. Paste only the number or a tracking link here.');
      expect(first.field).toHaveFocus();
      expect(drafts()).toEqual([]);
      expect(window.location.search).toBe('');
      first.view.unmount();

      shareAt('00000000-0000-4000-8000-0000000000d2');
      const { field, user } = door();
      expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t pasteNothing came through from that share. Paste the number or a tracking link.');
      expect(window.location.search).toBe('');
      // The note goes once the field has something.
      await user.type(field, '1');
      expect(screen.queryByText('Couldn’t paste')).not.toBeInTheDocument();
      expect(mocks.lookup).not.toHaveBeenCalled();
    });

    it('leaves the share for the account’s deliveries while it makes sure whose the landing is', async () => {
      const { PeekSessionProvider } = await import('./session');
      const id = '00000000-0000-4000-8000-0000000000d3';
      shareAt(id);
      const drafts = draft(UPS);
      const view = render(<PeekSessionProvider value={{ account: 'checking', signIn: () => undefined }}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></PeekSessionProvider>, { wrapper: servingGuides });
      await act(async () => { await Promise.resolve(); });
      expect(drafts()).toEqual([]);
      expect(window.location.search).toBe(`?share-target=${id}`);
      // Nobody is signed in after all: this landing takes it.
      view.rerender(<PeekSessionProvider value={{ account: 'visitor', signIn: () => undefined }}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></PeekSessionProvider>);
      await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal)));
      expect(window.location.search).toBe('');
      view.unmount();
    });
  });
});

describe('FrontDoor: on this device', () => {
  it('lists the parcels of this device as links in their carrier’s colours that open in place', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    renameParcel(LINK_ID, 'New sneakers');
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false, stages: ['registered', 'delivered'] }), now: Date.now() - 60_000 });
    const { user } = door();
    const list = screen.getByRole('region', { name: 'On this device' });
    // The list takes Pip's place.
    expect(document.querySelector('.door-pip')).toBeNull();
    const links = within(list).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([`/p/${LINK_ID}`, `/p/${OTHER_LINK_ID}`]);
    expect(links[0]).toHaveAccessibleName(/DHL.*New sneakers.*In transit/);
    expect(links[0].style.getPropertyValue('--carrier-surface-light')).not.toBe('');
    expect(links[1]).toHaveTextContent('••• 99');
    expect(links[1]).not.toHaveTextContent('123');
    expect(links[1]).toHaveTextContent('Delivered');
    // No scan has a place: no card leads, and none draws a route.
    expect(list.querySelector('.door-nextup, .card-route')).toBeNull();
    expect(within(list).getByText('Kept in this browser only.')).toBeVisible();
    await user.click(within(list).getByRole('button', { name: 'Sign in to keep them on all your devices' }));
    expect(onSignIn).toHaveBeenCalledOnce();
    // A modified click is the browser's: a new tab opens the address itself.
    let takenByPage = true;
    window.addEventListener('click', (event) => { takenByPage = event.defaultPrevented; event.preventDefault(); }, { once: true });
    fireEvent.click(links[0], { metaKey: true });
    expect(takenByPage).toBe(false);
    expect(location.pathname).toBe('/');
    await user.click(links[1]);
    expect(location.pathname).toBe(`/p/${OTHER_LINK_ID}`);
    // Fresh answers are not asked for again.
    expect(mocks.read).not.toHaveBeenCalled();
  });

  it('leads the list with the parcel that matters now, on a card that draws its route', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: placedView(OTHER_LINK_ID, ['accepted', 'out_for_delivery'], false), now: Date.now() - 60_000 });
    renameParcel(OTHER_LINK_ID, 'New sneakers');
    const { user } = door();
    const links = deviceLinks();
    // Out for delivery, it leads though the other parcel was looked up later.
    expect(links.map((link) => link.getAttribute('href'))).toEqual([`/p/${OTHER_LINK_ID}`, `/p/${LINK_ID}`]);
    expect(links[0]).toHaveClass('door-nextup');
    expect(links[0]).toHaveAccessibleName(/DHL.*New sneakers.*Out for delivery/);
    // The status is the card's headline, said once.
    expect(within(links[0]).getByText('Out for delivery').tagName).toBe('STRONG');
    expect(links[0].querySelector('.door-nextup__progress')).toHaveAttribute('aria-hidden', 'true');
    expect(links[0].style.getPropertyValue('--carrier-surface-light')).not.toBe('');
    // The drawing is for the eye, and arrives with the map data.
    const map = links[0].querySelector('.door-nextup__map')!;
    expect(map).toHaveAttribute('aria-hidden', 'true');
    await waitFor(() => expect(map.querySelector('.door-nextup__canvas')).not.toBeNull());
    // A parcel with no located scan keeps its plain card.
    expect(links[1]).toHaveClass('door-parcel');
    expect(links[1].querySelector('.card-route')).toBeNull();
    await user.click(links[0]);
    expect(location.pathname).toBe(`/p/${OTHER_LINK_ID}`);
  });

  it('folds the archived parcels at the end of the list, where none leads and they stay as they were', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: placedView(OTHER_LINK_ID, ['accepted', 'out_for_delivery'], false), now: Date.now() - 10 * 60_000 });
    renameParcel(OTHER_LINK_ID, 'New sneakers');
    archiveRecent(OTHER_LINK_ID, true);
    const { user } = door();
    const list = screen.getByRole('region', { name: 'On this device' });
    const archived = within(list).getByRole('group');
    expect(within(archived).getByText('Archived')).toBeVisible();
    expect(within(archived).getByText('1')).toBeVisible();
    expect(within(archived).getByRole('link', { hidden: true })).not.toBeVisible();
    // Out for delivery, it would lead; archived, it is a plain card at the end, and is not read again.
    const links = within(list).getAllByRole('link', { hidden: true });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([`/p/${LINK_ID}`, `/p/${OTHER_LINK_ID}`]);
    expect(list.querySelector('.door-nextup')).toBeNull();
    await user.click(within(archived).getByText('Archived'));
    expect(within(archived).getByRole('link')).toHaveAccessibleName(/New sneakers.*Out for delivery/);
    expect(mocks.read).not.toHaveBeenCalledWith(OTHER_LINK_ID, expect.anything());

    // With every parcel archived, the list is the fold, and Forget all still counts them all.
    archiveRecent(LINK_ID, true);
    await waitFor(() => expect(within(archived).getByText('2')).toBeVisible());
    expect(list.querySelector('.door-device__cards')).not.toBeVisible();
    await user.click(within(list).getByRole('button', { name: 'Forget all' }));
    expect(within(list).getByText(/2 parcels/)).toBeVisible();
  });

  it('lays the list out in the deliveries’ sections, each parcel that needs attention flagged with what it needs, and none leading', async () => {
    const [missed, arrived, returned] = ['s3Qm2xHd9RtA', 's3Qm2xHd9RtB', 's3Qm2xHd9RtC'];
    // Its last scan is weeks old: the carrier hasn't moved it since.
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: placedView(LINK_ID, ['accepted', 'in_transit']), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: placedView(OTHER_LINK_ID, ['accepted', 'out_for_delivery'], false), now: Date.now() - 60_000 });
    rememberParcel({ id: missed, view: placedView(missed, ['accepted', 'failed_attempt'], false), now: Date.now() - 2 * 60_000 });
    rememberParcel({ id: arrived, view: testView({ id: arrived, owner: false, stages: ['accepted', 'delivered'] }), now: Date.now() - 3 * 60_000 });
    rememberParcel({ id: returned, view: testView({ id: returned, owner: false, stages: ['accepted', 'returned'] }), now: Date.now() - 4 * 60_000 });
    door();
    const list = screen.getByRole('region', { name: 'On this device' });
    const onTheWay = within(list).getByRole('heading', { name: 'On the way' });
    expect(onTheWay.nextElementSibling).toHaveTextContent('3');
    // Out for delivery, it leads; those needing attention follow under a heading for screen readers.
    expect(deviceLinks()[0]).toHaveAttribute('href', `/p/${OTHER_LINK_ID}`);
    expect(deviceLinks()[0]).toHaveClass('door-nextup');
    const attention = within(list).getByRole('region', { name: 'Needs attention' });
    expect(within(attention).getByRole('heading', { name: 'Needs attention' })).toHaveClass('sr-only');
    const [first, second] = [LINK_ID, missed].map((id) => within(attention).getAllByRole('link').find((link) => link.getAttribute('href') === `/p/${id}`)!);
    expect(first).toHaveTextContent(/No tracking update/);
    expect(second).toHaveTextContent('Check the carrier’s next steps');
    expect(second.querySelector('.parcel-card__notice svg')).not.toBeNull();
    const past = within(list).getByRole('region', { name: 'Past deliveries' });
    expect(within(past).getByRole('link')).toHaveAttribute('href', `/p/${arrived}`);
    expect(within(past).getByRole('heading', { name: 'Past deliveries' }).nextElementSibling).toHaveTextContent('1');
    expect(within(within(list).getByRole('region', { name: 'Returned' })).getByRole('link')).toHaveAttribute('href', `/p/${returned}`);
  });

  it('archives a parcel its card is swiped away from, with a moment to undo it, each counted', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    renameParcel(LINK_ID, 'New sneakers');
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() - 60_000 });
    const { user } = door();
    const card = deviceLinks()[0];
    expect(card).toHaveAttribute('href', `/p/${LINK_ID}`);
    // The action waits beside the card, out of reach until a swipe shows it.
    const action = card.closest('.parcel-card-swipe')!.querySelector('.parcel-card-swipe__archive');
    expect(action).toHaveAttribute('aria-label', 'Archive New sneakers');
    expect(action).toHaveAttribute('aria-hidden', 'true');
    expect(action).toHaveAttribute('tabindex', '-1');
    const pointer = (type: string, clientX: number) => card.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, isPrimary: true, pointerType: 'touch', clientX, clientY: 100 }));
    act(() => { pointer('pointerdown', 300); pointer('pointermove', 20); pointer('pointerup', 20); });
    // The click that ends the swipe opens nothing.
    fireEvent.click(card);
    expect(location.pathname).toBe('/');
    await waitFor(() => expect(recentFor(LINK_ID)?.archivedAt).toBeTruthy());
    expect(counted).toHaveBeenCalledWith('parcel-archive', 'success');
    const toast = document.querySelector<HTMLElement>('.undo-toast')!;
    expect(toast.parentElement).toHaveAttribute('role', 'status');
    expect(toast).toHaveTextContent('New sneakers archived');
    // It waits in the fold at the end.
    const listed = () => [...document.querySelectorAll('.door-device__cards [data-parcel-link]')].map((link) => link.getAttribute('href'));
    await waitFor(() => expect(listed()).toEqual([`/p/${OTHER_LINK_ID}`]));
    expect(document.querySelector('.door-archived [data-parcel-link]')).toHaveAttribute('href', `/p/${LINK_ID}`);
    await user.click(within(toast).getByRole('button', { name: 'Undo' }));
    expect(recentFor(LINK_ID)?.archivedAt).toBeUndefined();
    expect(counted).toHaveBeenCalledWith('parcel-restore', 'success');
    expect(document.querySelector('.undo-toast')).toBeNull();
    await waitFor(() => expect(listed()).toEqual([`/p/${LINK_ID}`, `/p/${OTHER_LINK_ID}`]));
  });

  it('forgets a parcel this device looked up when its card is swiped away and Settings say delete, once its page’s question is answered', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, 'delete');
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    renameParcel(LINK_ID, 'New sneakers');
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() - 60_000 });
    const { user } = door();
    render(<NoticeToast />);
    const card = deviceLinks()[0];
    expect(card).toHaveAttribute('href', `/p/${LINK_ID}`);
    // The tray is red, and its action says it deletes.
    expect(trayOf(card)).toHaveClass('parcel-card-swipe__tray--delete');
    expect(trayOf(card).querySelector('.parcel-card-swipe__archive')).toHaveAttribute('aria-label', 'Delete New sneakers');
    swipeAway(card);
    // The click that ends the swipe opens nothing.
    fireEvent.click(card);
    expect(location.pathname).toBe('/');
    let question = await screen.findByRole('dialog', { name: 'Forget this parcel?' });
    expect(question).toHaveTextContent('The link stops working and the number is deleted.');
    expect(counted).toHaveBeenCalledWith('card-swipe-delete');
    // Cancel brings the card back, and nothing is forgotten.
    await user.click(within(question).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(card.closest('.parcel-card-swipe')).not.toHaveAttribute('data-swipe'));
    expect(mocks.forget).not.toHaveBeenCalled();
    expect(recentFor(LINK_ID)).not.toBeNull();

    swipeAway(card);
    question = await screen.findByRole('dialog', { name: 'Forget this parcel?' });
    await user.click(within(question).getByRole('button', { name: 'Forget it now' }));
    await waitFor(() => expect(recentFor(LINK_ID)).toBeNull());
    expect(mocks.forget).toHaveBeenCalledExactlyOnceWith(LINK_ID, OWNER_KEY);
    expect(counted).toHaveBeenCalledWith('parcel-link-forget', 'success');
    expect(counted.mock.calls.filter(([action]) => action.startsWith('card-swipe'))).toEqual([['card-swipe-delete'], ['card-swipe-delete']]);
    expect(await screen.findByText('Parcel forgotten')).toBeVisible();
    await waitFor(() => expect(deviceLinks().map((link) => link.getAttribute('href'))).toEqual([`/p/${OTHER_LINK_ID}`]));
    expect(document.querySelector('.door-archived')).toBeNull();
    counted.mockRestore();
  });

  it('takes a parcel shared with this device off it when its card is swiped away to delete, once asked', async () => {
    localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, 'delete');
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() - 60_000 });
    renameParcel(OTHER_LINK_ID, 'Gift from Ana');
    const { user } = door();
    render(<NoticeToast />);
    const card = deviceLinks().find((link) => link.getAttribute('href') === `/p/${OTHER_LINK_ID}`)!;
    swipeAway(card);
    // Its page removes it without forgetting the link, which others still use: the swipe asks as an account's does.
    const question = await screen.findByRole('dialog', { name: 'Permanently delete Gift from Ana?' });
    await user.click(within(question).getByRole('button', { name: 'Delete permanently' }));
    await waitFor(() => expect(recentFor(OTHER_LINK_ID)).toBeNull());
    expect(mocks.forget).not.toHaveBeenCalled();
    expect(recentFor(LINK_ID)).not.toBeNull();
    expect(await screen.findByText('Parcel removed from this device')).toBeVisible();
  });

  it('says under its card that a parcel couldn’t be forgotten, as its page would, and keeps it', async () => {
    localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, 'delete');
    mocks.forget.mockRejectedValueOnce(new Error('The server answered 500'));
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    const { user } = door();
    swipeAway(deviceLink());
    await user.click(within(await screen.findByRole('dialog', { name: 'Forget this parcel?' })).getByRole('button', { name: 'Forget it now' }));
    const list = screen.getByRole('region', { name: 'On this device' });
    expect(await within(list).findByRole('alert')).toHaveTextContent('Couldn’t forget this parcel. Try again.');
    expect(recentFor(LINK_ID)).not.toBeNull();
    expect(deviceLink()).toHaveAttribute('href', `/p/${LINK_ID}`);
  });

  it('refreshes from its button: the owner asks for a check, a shared link is read as it stands, and it says how it went', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() - 60_000 });
    mocks.read.mockImplementation(async (id: string) => testView({ id, owner: id === LINK_ID, stages: ['registered', 'in_transit', 'out_for_delivery'] }));
    const { user } = door();
    await user.click(within(screen.getByRole('region', { name: 'On this device' })).getByRole('button', { name: 'Refresh tracking' }));
    await waitFor(() => expect(document.querySelector('.action-toast')).toHaveTextContent('Tracking updated'));
    expect(mocks.read).toHaveBeenCalledWith(LINK_ID, { key: OWNER_KEY, signal: expect.any(AbortSignal), advance: true });
    expect(mocks.read).toHaveBeenCalledWith(OTHER_LINK_ID, { key: null, signal: expect.any(AbortSignal), advance: true });
    expect(counted).toHaveBeenCalledWith('parcels-refresh', 'success');
    expect(recentFor(LINK_ID)?.stage).toBe('out_for_delivery');
  });

  it('lists a visitor’s parcels on the Widgets Board under the names this device gave them, each opening its link', async () => {
    const written = new Map<string, string>();
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36');
    vi.stubGlobal('caches', {
      open: async () => ({
        match: async () => undefined,
        put: async (key: string, response: Response) => { written.set(key, await response.text()); },
        delete: async (key: string) => written.delete(key),
      }),
    });
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { getRegistration: async () => undefined } });
    onTestFinished(() => { Reflect.deleteProperty(navigator, 'serviceWorker'); });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    renameParcel(LINK_ID, 'New sneakers');
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() - 60_000 });
    freezeRecent(OTHER_LINK_ID);
    door();
    await waitFor(() => expect(written.has(WIDGET_SNAPSHOT)).toBe(true));
    const { frames } = JSON.parse(written.get(WIDGET_SNAPSHOT)!) as { frames: Array<{ data: { medium: { tiles: Array<{ name: string; verb: string }> } } }> };
    // A parcel no longer updated stays off it.
    expect(frames[0]!.data.medium.tiles.map(({ name, verb }) => ({ name, verb }))).toEqual([{ name: 'New sneakers', verb: `link:${LINK_ID}` }]);
  });

  it('searches a longer list by name, number, carrier and status, archived parcels included', async () => {
    const ids = ['s2Qm2xHd9RtA', 's2Qm2xHd9RtB', 's2Qm2xHd9RtC', 's2Qm2xHd9RtD'];
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    renameParcel(LINK_ID, 'New sneakers');
    ids.forEach((id, index) => rememberParcel({
      id, key: OWNER_KEY, now: Date.now() - (index + 1) * 60_000,
      view: testView({ id, stages: index === 3 ? ['registered', 'delivered'] : undefined, parcel: { trackingNumber: `JD01460000000${index}` } }),
    }));
    renameParcel(ids[3], 'Winter boots');
    archiveRecent(ids[3], true);
    const { user } = door();
    const list = screen.getByRole('region', { name: 'On this device' });
    await user.click(within(list).getByRole('button', { name: 'Search parcels' }));
    const field = within(list).getByRole('searchbox', { name: 'Search parcels' });
    expect(field).toHaveFocus();
    await user.type(field, 'boots');
    expect(within(list).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([`/p/${ids[3]}`]);
    expect(within(list).getByRole('link')).toHaveTextContent('Delivered · Archived');
    expect(within(list).getByText('1 shown')).toBeInTheDocument();
    expect(within(list).queryByText('Archived', { selector: 'summary span' })).toBeNull();
    await user.clear(field);
    await user.type(field, '0000 0002');
    expect(within(list).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([`/p/${ids[2]}`]);
    await user.clear(field);
    await user.type(field, 'sneakers in transit');
    expect(within(list).getByText('No matching parcels')).toBeVisible();
    await user.clear(field);
    await user.type(field, 'In transit');
    expect(within(list).getAllByRole('link')).toHaveLength(4);
    // Escape while an input method composes is the composition's.
    fireEvent.keyDown(field, { key: 'Escape', isComposing: true });
    expect(within(list).getByRole('searchbox')).toBeVisible();
    // Otherwise Escape closes the search, the keyboard is back on its button, and the whole list is back.
    await user.keyboard('{Escape}');
    expect(within(list).queryByRole('searchbox')).toBeNull();
    expect(within(list).getByRole('button', { name: 'Search parcels' })).toHaveFocus();
    expect(within(list).getAllByRole('link', { hidden: true })).toHaveLength(5);
    expect(within(list).getByRole('button', { name: 'Search parcels' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('marks a parcel with a note beside its name, says so to a screen reader, and finds it by the note’s words and files’ names', async () => {
    vi.stubGlobal('indexedDB', new MemoryIndexedDB());
    resetDeviceNoteFilesForTests();
    onTestFinished(() => resetDeviceNoteFilesForTests());
    const ids = ['s2Qm2xHd9RtA', 's2Qm2xHd9RtB', 's2Qm2xHd9RtC', 's2Qm2xHd9RtD'];
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    renameParcel(LINK_ID, 'New sneakers');
    noteParcel(LINK_ID, 'Door code 4812, leave it with the neighbour');
    ids.forEach((id, index) => rememberParcel({
      id, key: OWNER_KEY, now: Date.now() - (index + 1) * 60_000,
      view: testView({ id, parcel: { trackingNumber: `JD01460000000${index}` } }),
    }));
    renameParcel(ids[1], 'Winter boots');
    await addDeviceNoteFile(ids[1], { blob: new Blob(['%PDF'], { type: 'application/pdf' }), name: 'Receipt.pdf', type: 'application/pdf' });
    const { user } = door();
    const list = screen.getByRole('region', { name: 'On this device' });
    const sneakers = within(list).getByRole('link', { name: /New sneakers, has a note/ });
    expect(sneakers.querySelector('.note-mark-join')).toHaveTextContent('sneakers');
    await waitFor(() => expect(within(list).getByRole('link', { name: /Winter boots, has a note/ })).toBeVisible());
    expect(within(list).getAllByRole('link', { name: /has a note/ })).toHaveLength(2);
    await user.click(within(list).getByRole('button', { name: 'Search parcels' }));
    const field = within(list).getByRole('searchbox', { name: 'Search parcels' });
    expect(list.querySelector('.note-match')).toBeNull();
    await user.type(field, 'neighbour');
    expect(within(list).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([`/p/${LINK_ID}`]);
    // The row shows where the search matched: the note's words under the name, the word marked.
    const found = within(list).getByRole('link', { name: /New sneakers, has a note\s*Your note:\s*…4812, leave it with the neighbour/ });
    expect(found.querySelector('.note-match')).toHaveTextContent(/^Your note: …4812, leave it with the neighbour$/);
    expect([...found.querySelectorAll('.note-match mark')].map((mark) => mark.textContent)).toEqual(['neighbour']);
    await user.clear(field);
    await user.type(field, 'receipt');
    expect(within(list).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([`/p/${ids[1]}`]);
    expect([...list.querySelectorAll('.note-match mark')].map((mark) => mark.textContent)).toEqual(['Receipt']);
    // A match in the name is marked there, and the note, which doesn't hold it, stays off the row.
    await user.clear(field);
    await user.type(field, 'sneak');
    expect([...list.querySelectorAll('mark')].map((mark) => [mark.closest('strong') ? 'name' : 'note', mark.textContent])).toEqual([['name', 'sneak']]);
    expect(list.querySelector('.note-match')).toBeNull();
  });

  it('offers no search for a short list', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    door();
    expect(within(screen.getByRole('region', { name: 'On this device' })).queryByRole('button', { name: 'Search parcels' })).toBeNull();
  });

  it('downloads the parcels on this device as a file, without their owner keys', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    renameParcel(LINK_ID, 'New sneakers');
    let saved: Blob | undefined;
    const createObjectURL = vi.fn((blob: Blob) => { saved = blob; return 'blob:device-export'; });
    vi.stubGlobal('URL', Object.assign(class extends URL {}, { createObjectURL, revokeObjectURL: vi.fn() }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    onTestFinished(() => click.mockRestore());
    {
      const { user } = door();
      await user.click(within(screen.getByRole('region', { name: 'On this device' })).getByRole('button', { name: 'Download my data' }));
      expect(click).toHaveBeenCalledOnce();
      expect((click.mock.contexts[0] as HTMLAnchorElement).download).toMatch(/^peek-export-\d{4}-\d{2}-\d{2}\.json$/);
      const text = await saved!.text();
      expect(text).not.toContain(OWNER_KEY);
      const file = JSON.parse(text);
      expect(file).toMatchObject({ mode: 'device', packages: [{ label: 'New sneakers', link: `${window.location.origin}/p/${LINK_ID}` }] });
      expect(file.packages[0].events.length).toBeGreaterThan(0);
    }
  });

  it('opens the list on another device with a code to scan or a link that carries the owner keys', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    renameParcel(LINK_ID, 'New sneakers');
    const { user } = door();
    await user.click(within(screen.getByRole('region', { name: 'On this device' })).getByRole('button', { name: 'Open them on another device' }));
    const sheet = screen.getByRole('dialog', { name: 'Open on another device' });
    expect(sheet).toHaveAccessibleDescription('Scan this code with your other phone or computer, or send yourself the link.');
    await waitFor(() => expect(sheet.querySelector('.door-move__code path')).not.toBeNull());
    await user.click(within(sheet).getByRole('button', { name: 'Copy link' }));
    const copied = await navigator.clipboard.readText();
    expect(copied).toBe(`${window.location.origin}/move#p=${LINK_ID}.${OWNER_KEY}..New+sneakers`);
    expect(within(sheet).getByRole('button', { name: 'Link copied' })).toBeInTheDocument();
    await user.click(within(sheet).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('lets a parcel that has just arrived say so where its card stands, before another leads the list', async () => {
    stillMotion(false);
    Element.prototype.animate = (() => ({ finished: new Promise(() => undefined), addEventListener() {}, cancel() {}, finish() {} })) as unknown as typeof Element.prototype.animate;
    try {
      const longAgo = Date.now() - 10 * 60_000;
      rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: placedView(LINK_ID, ['accepted', 'in_transit']), now: longAgo });
      rememberParcel({ id: OTHER_LINK_ID, view: placedView(OTHER_LINK_ID, ['accepted', 'out_for_delivery'], false), now: longAgo });
      // The device asks again, and the parcel that led the list has been delivered meanwhile.
      mocks.read.mockImplementation(async (id: string) => id === OTHER_LINK_ID
        ? placedView(OTHER_LINK_ID, ['accepted', 'out_for_delivery', 'delivered'], false) : recentFor(id)?.snapshot ?? 'unavailable');
      door();
      expect(deviceLinks()[0]).toHaveAttribute('href', `/p/${OTHER_LINK_ID}`);

      // It still leads, with the news.
      await waitFor(() => expect(deviceLinks()[0]).toHaveAttribute('data-arrived'));
      expect(deviceLinks()[0]).toHaveAttribute('href', `/p/${OTHER_LINK_ID}`);
      expect(deviceLinks()[0]).toHaveClass('door-nextup');
      expect(within(deviceLinks()[0]).getByText('Delivered').tagName).toBe('STRONG');

      // Then the parcel still on its way leads, and the one that arrived rests among the others.
      await waitFor(() => expect(deviceLinks()[0]).toHaveAttribute('href', `/p/${LINK_ID}`));
      expect(deviceLinks()[1]).toHaveClass('door-parcel');
      expect(deviceLinks()[1]).toHaveTextContent('Delivered');
      expect(document.querySelector('[data-arrived]')).toBeNull();
    } finally {
      delete (Element.prototype as Partial<Element>).animate;
    }
  });

  it('draws the journey of the other parcels small, once their cards come near the screen', async () => {
    stubIntersections();
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: placedView(LINK_ID, ['accepted', 'in_transit']), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: placedView(OTHER_LINK_ID, ['accepted', 'out_for_delivery'], false), now: Date.now() - 60_000 });
    door();
    const [lead, other] = deviceLinks();
    expect(lead).toHaveAttribute('href', `/p/${OTHER_LINK_ID}`);
    expect(lead.querySelector('.card-route')).toBeNull();
    const route = other.querySelector('.door-parcel--route > .card-route')!;
    expect(route).toHaveAttribute('aria-hidden', 'true');
    expect(route.querySelector('.card-route__map')).toBeNull();
    scroll(route, 1);
    await waitFor(() => expect(route.querySelector('.card-route__map')).toHaveAttribute('data-quiet', 'true'));
  });

  it('shortens a long number to its two ends', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ parcel: { trackingNumber: 'DEMOGLS20260001', carrier: 'gls-ch' } }), now: Date.now() });
    door();
    expect(deviceLink()).toHaveTextContent('DEMOGLS…0001');
  });

  it('shows the shop a parcel came from in a badge beside its carrier, as an account’s card does, its name naming it or not', async () => {
    const tracked = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), name: 'Running shoes', shop: 'Amazon', now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID }), name: 'Temu haul', shop: 'Temu', now: Date.now() - 1 });
    door();
    const cards = deviceLinks();
    const shoes = cards.find((card) => card.getAttribute('data-parcel-link') === LINK_ID)!;
    const haul = cards.find((card) => card.getAttribute('data-parcel-link') === OTHER_LINK_ID)!;
    expect(shoes.querySelector('.parcel-card__marks .shop-badge')).toHaveTextContent(/^AmazonFrom Amazon$/);
    expect(haul.querySelector('.parcel-card__marks .shop-badge')).toHaveTextContent(/^Temu/);
    expect(shoes.querySelector('.parcel-card__sender')).toBeNull();
    // Counted as shown, by shop, as the account's badge is.
    expect(tracked).toHaveBeenCalledWith('shop-badge-shown', undefined, undefined, 'amazon');
    expect(tracked).toHaveBeenCalledWith('shop-badge-shown', undefined, undefined, 'temu');
    tracked.mockRestore();
  });

  it('says under a guest’s parcel’s name that its updates stopped, while only the phone’s reads of the shop follow it', async () => {
    const tracked = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const shop = { site: 'amazon.fr', readAt: '2026-10-01T09:00:00.000Z', paused: 'check' as const };
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ parcel: { carrier: 'amazon-logistics', trackingNumber: 'FR0000000001', shop } }),
      name: 'Desk lamp', shop: 'Amazon', now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID, parcel: { shop } }), name: 'Boots', shop: 'Amazon', now: Date.now() - 1 });
    door();
    const cards = deviceLinks();
    const lamp = cards.find((card) => card.getAttribute('data-parcel-link') === LINK_ID)!;
    const boots = cards.find((card) => card.getAttribute('data-parcel-link') === OTHER_LINK_ID)!;
    expect(lamp.querySelector('.parcel-card__sender')).toHaveTextContent(/^Updates stopped$/);
    // DHL follows the other: it keeps updating.
    expect(boots.querySelector('.parcel-card__sender')).toBeNull();
    expect(boots.querySelector('.shop-badge')).toHaveTextContent(/^Amazon/);
    expect(tracked.mock.calls.filter(([name]) => name === 'shop-stopped-shown')).toEqual([['shop-stopped-shown', undefined, 'card', 'check']]);
    tracked.mockRestore();
  });

  it('opens the link of a number the device already follows instead of spending a lookup', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView({ parcel: { trackingNumber: UPS, carrier: 'ups' } }), now: Date.now() });
    const { user, field } = door();
    await user.type(field, '1z demo 2026 0000 0001');
    expect(document.querySelector('.door-line')).toHaveTextContent('UPS already on this device');
    await user.click(screen.getByRole('button', { name: 'Open it' }));
    expect(location.pathname).toBe(`/p/${LINK_ID}`);
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(onTracked).not.toHaveBeenCalled();
    // Counted apart from a lookup, as none was made.
    expect(counted.mock.calls.filter(([name]) => name.startsWith('parcel-lookup'))).toEqual([['parcel-lookup-existing']]);
    counted.mockRestore();
  });

  it('brings stale parcels up to date quietly, keeps their order, and drops one the server no longer has', async () => {
    const hour = 3_600_000;
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - hour });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() - 2 * hour });
    const seen = recentFor(LINK_ID)!.lastSeenAt;
    mocks.read.mockImplementation(async (id: string) => id === LINK_ID ? testView({ stages: ['registered', 'in_transit', 'out_for_delivery'] }) : 'unavailable');
    door();
    await waitFor(() => expect(deviceLinks()).toHaveLength(1));
    expect(deviceLink()).toHaveTextContent('Out for delivery');
    expect(mocks.read).toHaveBeenCalledWith(LINK_ID, { key: OWNER_KEY, signal: expect.any(AbortSignal) });
    expect(mocks.read).toHaveBeenCalledWith(OTHER_LINK_ID, { key: null, signal: expect.any(AbortSignal) });
    expect(recentFor(LINK_ID)).toMatchObject({ key: OWNER_KEY, stage: 'out_for_delivery', lastSeenAt: seen });
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('leaves the list as it is when the parcels cannot be read', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: 1 });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID }), now: 2 });
    mocks.read.mockRejectedValue(new ParcelLinkError('offline'));
    door();
    await waitFor(() => expect(mocks.read).toHaveBeenCalledTimes(2));
    expect(deviceLinks()).toHaveLength(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('forgets every parcel after asking once: on the server for the device’s own lookups, then on the device', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, view: testView({ id: OTHER_LINK_ID, owner: false }), now: Date.now() - 60_000 });
    const { user, field } = door();
    await user.click(screen.getByRole('button', { name: 'Forget all' }));
    const question = screen.getByRole('group', { name: 'Forget these 2 parcels?' });
    expect(question).toHaveFocus();
    expect(mocks.forget).not.toHaveBeenCalled();
    await user.click(within(question).getByRole('button', { name: 'Cancel' }));
    expect(deviceLinks()).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Forget all' }));
    await user.click(screen.getByRole('button', { name: 'Forget' }));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'On this device' })).not.toBeInTheDocument());
    // Only the lookup this device made, with its key; a link shared with it just leaves the list.
    expect(mocks.forget.mock.calls).toEqual([[LINK_ID, OWNER_KEY]]);
    expect(recentFor(LINK_ID)).toBeNull();
    expect(recentFor(OTHER_LINK_ID)).toBeNull();
    expect(field).toHaveFocus();
    // With nothing on the device, Pip is back.
    expect(document.querySelector('.door-pip')).toBeInTheDocument();
  });

  it('keeps what could not be forgotten and says so; a parcel already gone from the server just leaves', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, key: 'B'.repeat(43), view: testView({ id: OTHER_LINK_ID }), now: Date.now() - 60_000 });
    mocks.forget.mockImplementation(async (id: string) => { throw new ParcelLinkError(id === LINK_ID ? 'offline' : 'unavailable'); });
    const { user } = door();
    await user.click(screen.getByRole('button', { name: 'Forget all' }));
    await user.click(screen.getByRole('button', { name: 'Forget' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t forget every parcel. Check your connection and try again.');
    expect(deviceLinks().map((link) => link.getAttribute('href'))).toEqual([`/p/${LINK_ID}`]);
    expect(screen.getByRole('button', { name: 'Forget all' })).toBeVisible();
  });

  it('waits while the server takes no more forgets, saying how far it has got, and never blames the connection', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    rememberParcel({ id: OTHER_LINK_ID, key: 'B'.repeat(43), view: testView({ id: OTHER_LINK_ID }), now: Date.now() - 60_000 });
    mocks.forget.mockResolvedValue(undefined).mockRejectedValueOnce(new ParcelLinkError('burst', { retryAfterSeconds: 30 }));
    door();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    fireEvent.click(screen.getByRole('button', { name: 'Forget all' }));
    fireEvent.click(screen.getByRole('button', { name: 'Forget' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(29_000); });
    const question = screen.getByRole('group', { name: 'Forgetting parcel 1 of 2…' });
    expect(within(question).getByRole('button', { name: 'Forget' })).toBeDisabled();
    expect(deviceLinks()).toHaveLength(2);
    await act(async () => { await vi.advanceTimersByTimeAsync(1_000); });
    expect(screen.queryByRole('region', { name: 'On this device' })).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(mocks.forget).toHaveBeenCalledTimes(3);
  });

  it('asks again, a few times, about a parcel whose carrier has not answered yet', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: pendingView(), now: Date.now() });
    mocks.read.mockResolvedValueOnce(pendingView()).mockResolvedValue(testView());
    const { view } = door();
    expect(deviceLink()).toHaveTextContent('Checking for updates');
    // Just looked up: not asked at once.
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(mocks.read).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(2_000); });
    expect(mocks.read).toHaveBeenCalledOnce();
    expect(deviceLink()).toHaveTextContent('Checking for updates');
    await act(async () => { await vi.advanceTimersByTimeAsync(3_000); });
    expect(mocks.read).toHaveBeenCalledTimes(2);
    expect(deviceLink()).toHaveTextContent('In transit');
    // Answered: the list rests.
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(mocks.read).toHaveBeenCalledTimes(2);
    view.unmount();
  });

  it('asks about one parcel in the singular', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    const { user } = door();
    await user.click(screen.getByRole('button', { name: 'Forget all' }));
    expect(screen.getByRole('group', { name: 'Forget this parcel?' })).toBeVisible();
  });

  it('forgets a saved parcel it cannot list, on the server too, when nothing else is on the device', async () => {
    localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify([{ id: LINK_ID, key: OWNER_KEY, snapshot: { version: 2 } }]));
    const { user, field } = door();
    const list = screen.getByRole('region', { name: 'On this device' });
    expect(within(list).queryAllByRole('link')).toHaveLength(0);
    // Signing in would not bring it along: only Forget all is offered.
    expect(within(list).queryByRole('button', { name: /^Sign in/ })).toBeNull();
    await user.click(within(list).getByRole('button', { name: 'Forget all' }));
    await user.click(within(screen.getByRole('group', { name: 'Forget this parcel?' })).getByRole('button', { name: 'Forget' }));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'On this device' })).not.toBeInTheDocument());
    expect(mocks.forget.mock.calls).toEqual([[LINK_ID, OWNER_KEY]]);
    expect(localStorage.getItem(RECENTS_STORAGE_KEY)).toBeNull();
    expect(field).toHaveFocus();
  });

  it('marks a parcel with a scan this device has not opened yet, while marks are switched on', () => {
    const scanned = (view: ReturnType<typeof testView>, newsAt: string) => ({ ...view, parcel: { ...view.parcel, newsAt, lastSyncedAt: '2026-11-15T08:00:00Z' } });
    const lead = placedView(OTHER_LINK_ID, ['accepted', 'out_for_delivery']);
    // Each starts as seen, then a scan lands.
    for (const newsAt of ['2026-11-15T09:00:00Z', '2026-11-15T10:00:00Z']) {
      rememberParcel({ id: LINK_ID, view: scanned(testView(), newsAt), now: Date.now() });
      rememberParcel({ id: OTHER_LINK_ID, view: scanned(lead, newsAt), now: Date.now() - 60_000 });
    }
    onTestFinished(() => localStorage.removeItem(MARK_NEW_UPDATES_STORAGE_KEY));
    door();
    // Off until switched on.
    expect(deviceLinks()[0].querySelector('.parcel-card__new')).not.toHaveAttribute('data-on');
    act(() => {
      localStorage.setItem(MARK_NEW_UPDATES_STORAGE_KEY, 'on');
      window.dispatchEvent(new StorageEvent('storage', { key: MARK_NEW_UPDATES_STORAGE_KEY }));
    });
    const links = deviceLinks();
    expect(links[0]).toHaveClass('door-nextup');
    // A screen reader hears it first; the eye finds a dot before the status.
    expect(links[0]).toHaveAccessibleName(/^New update\. .*DHL.*Out for delivery/);
    expect(links[0].querySelector('strong > .parcel-card__new')).toHaveAttribute('data-on');
    expect(links[1]).toHaveAccessibleName(/^New update\. .*DHL.*In transit/);
    expect(links[1].querySelector('.door-parcel__state > .parcel-card__new')).toHaveAttribute('data-on');
    // Opened, a parcel's card loses its mark.
    act(() => markRecentSeen(LINK_ID, '2026-11-15T10:00:00Z'));
    expect(deviceLinks()[1].querySelector('.parcel-card__new')).not.toHaveAttribute('data-on');
    expect(deviceLinks()[1]).not.toHaveAccessibleName(/New update/);
    // Switched off, no card marks its news.
    act(() => {
      localStorage.removeItem(MARK_NEW_UPDATES_STORAGE_KEY);
      window.dispatchEvent(new StorageEvent('storage', { key: MARK_NEW_UPDATES_STORAGE_KEY }));
    });
    expect(deviceLinks()[0].querySelector('.parcel-card__new')).not.toHaveAttribute('data-on');
    expect(deviceLinks()[0]).not.toHaveAccessibleName(/New update/);
  });
});

describe('FrontDoor: Add’s other ways for a guest', () => {
  const site: Site = { ...PEEK_SITE, emailImport: true, assistants: true };

  it('offers them under the field once the device holds parcels, and sends Emails and ChatGPT to sign in', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    const { user } = door(site);
    expect(await screen.findByText('or let Peek add them')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'ChatGPT' }));
    expect(onSignIn).toHaveBeenCalledOnce();
  });

  it('offers them on a first visit too, under the field and above Pip, as the server draws the landing', () => {
    const html = renderToString(<SiteProvider site={site}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></SiteProvider>);
    expect(html.indexOf('or let Peek add them')).toBeGreaterThan(html.indexOf('door-says'));
    expect(html.indexOf('or let Peek add them')).toBeLessThan(html.indexOf('door-pip'));
  });

  it('counts them on a first visit as the landing’s parts are, not as Add’s', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    stubIntersections();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    door(site);
    const ways = document.querySelector<HTMLElement>('.door-ways')!;
    expect(ways).toHaveTextContent('or let Peek add them');
    scroll(ways, 1);
    act(() => { vi.advanceTimersByTime(1_000); });
    expect(counted).toHaveBeenCalledWith('landing-view', undefined, 'ways');
    fireEvent.click(within(ways).getByRole('button', { name: 'ChatGPT' }));
    expect(onSignIn).toHaveBeenCalledOnce();
    expect(counted).toHaveBeenCalledWith('landing-open', undefined, 'ways', 'chatgpt');
    expect(counted.mock.calls.map(([name]) => name)).not.toContain('add-ways-shown');
    expect(counted.mock.calls.map(([name]) => name)).not.toContain('add-ways-open');
  });

  it('offers them on the installed app’s first screen, which has no landing, Shops with the phone apps’ links', async () => {
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: query === '(display-mode: standalone)', addEventListener: vi.fn(), removeEventListener: vi.fn(),
    })));
    const { user } = door({ ...site, shopImport: ['amazon'] });
    expect(await screen.findByText('or let Peek add them')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Shops/ }));
    expect(screen.getByText('In the Peek app, import from the shops you buy from')).toBeVisible();
    expect(screen.getByRole('link', { name: 'iPhone app' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Android app' })).toBeVisible();
  });
});

describe('FrontDoor: the landing', () => {
  const hero = () => document.querySelector<HTMLElement>('.door-hero')!;
  const sample = () => document.querySelector('.door-sample[data-on] .door-sample__text')?.textContent ?? null;
  const line = () => document.querySelector<HTMLElement>('.door-sample-line');
  const pass = (milliseconds: number) => act(() => { vi.advanceTimersByTime(milliseconds); });
  /** A first visit with the page in view, in a browser that moves. */
  function arrive() {
    stillMotion(false);
    stubIntersections();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    const view = render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    scroll(hero(), 1);
    return { view, field: screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Tracking number or link' }) };
  }

  it('opens the landing for a first visit: the pill, the question, what to paste, Pip as the way to a sample, the carriers, and three more questions', () => {
    door();
    expect(screen.getByRole('link', { name: 'Open source 5,500+ carriers' })).toHaveAttribute('href', 'https://github.com/plhery/peek-delivery-tracker');
    expect(screen.getByText('Paste a tracking number, a carrier link or a whole shipping email. No account needed.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Open a sample parcel' })).toHaveAttribute('href', '/sample');
    expect(screen.getByRole('img', { name: /^Works with Swiss Post, DHL, UPS/ })).toBeVisible();
    // Five sections, each a visitor's question.
    expect(screen.getAllByRole('heading').filter((heading) => /^H[12]$/.test(heading.tagName)).map((heading) => heading.textContent)).toEqual([
      'Where’s my parcel?', 'Will I know when it moves?', 'When will it really arrive?', 'Following more than one?', 'Who’s behind Peek?',
    ]);
    // A site that states no rating says nothing more above the title.
    expect(document.querySelectorAll('.door-pill')).toHaveLength(1);
    expect(document.querySelector('.door')).toHaveAttribute('data-view', 'first');
    expect(document.title).toBe('Peek — Where’s my parcel? Universal Package & Parcel Tracker');
  });

  it('says the iPhone app’s rating above the title where the site states one, counted as shown and as followed', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    stubIntersections();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    door({ ...PEEK_SITE, appStoreRating: 4.8, assistants: true });
    const [source, rating, ...more] = within(document.querySelector<HTMLElement>('.door-pills')!).getAllByRole('link');
    expect(source).toHaveAccessibleName('Open source 5,500+ carriers');
    expect(rating).toHaveAccessibleName('4.8 on the App Store');
    expect(rating).toHaveAttribute('href', expect.stringContaining('&ct=web-rating&'));
    expect(rating.querySelector('.landing-stars__on')).toHaveStyle({ width: '96%' });
    // What an assistant does is said under the field, with the other ways.
    expect(more).toEqual([]);

    // It counts as shown once it has stayed on screen for a second.
    scroll(rating, 1);
    expect(counted).not.toHaveBeenCalledWith('landing-view', undefined, expect.anything());
    pass(1_000);
    expect(counted).toHaveBeenCalledWith('landing-view', undefined, 'pill-rating');

    rating.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(rating);
    expect(counted).toHaveBeenCalledWith('landing-open', undefined, 'pill-rating');
  });

  it('gives the tab back to the app when the landing closes', () => {
    const { view } = door();
    view.unmount();
    expect(document.title).toBe('Peek — Universal Parcel Tracker');
  });

  it('shows what the field takes while nobody has touched it: a number, a link, an email, each with its carrier', () => {
    const { field } = arrive();
    expect(sample()).toBeNull();
    pass(FIRST_SAMPLE_MS);
    expect(sample()).toBe('1234567899');
    expect(screen.getByRole('button', { name: 'Paste' })).toHaveAttribute('data-press');
    pass(300);
    expect(line()).toHaveAttribute('data-phase', 'finding');
    expect(line()!.querySelector('.door-sample-line__finding')).toHaveTextContent('Finding the carrier asking DHL, UPS and Swiss Post…');
    pass(900);
    expect(line()).toHaveAttribute('data-phase', 'found');
    expect(line()!.querySelector('.door-sample-line__found')).toHaveTextContent('DHL has this parcel');
    expect(document.querySelector('.door-pip')).toHaveAttribute('data-mood', 'happy');
    pass(2_400);
    expect(sample()).toBeNull();
    expect(document.querySelector('.door-pip')).not.toHaveAttribute('data-mood');
    pass(400);
    expect(sample()).toBe('ups.com/track?tracknum=1ZDEMO202600000001');
    pass(1_200);
    expect(line()!.querySelector('.door-sample-line__found')).toHaveTextContent('UPS found in the link');
    pass(SAMPLE_PERIOD_MS - 1_200);
    expect(sample()).toBe('Your order has shipped! Track it: 99.60.123456.78901234');
    pass(1_200);
    expect(line()!.querySelector('.door-sample-line__found')).toHaveTextContent('Swiss Post found in the email');

    // The samples are for the eye only: never the field's value, never sent anywhere, never read out.
    expect(field.value).toBe('');
    expect(document.querySelector('.door-sample')).toHaveAttribute('aria-hidden', 'true');
    expect(line()).toHaveAttribute('aria-hidden', 'true');
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(mocks.detect).not.toHaveBeenCalled();
    expect(onTracked).not.toHaveBeenCalled();
  });

  it('stops showing itself for good the moment the field has the focus', () => {
    const { field } = arrive();
    pass(FIRST_SAMPLE_MS + 1_300);
    expect(sample()).toBe('1234567899');
    act(() => field.focus());
    expect(sample()).toBeNull();
    expect(line()).toHaveAttribute('data-phase', 'rest');
    act(() => field.blur());
    pass(5 * SAMPLE_PERIOD_MS);
    expect(sample()).toBeNull();
    expect(field.value).toBe('');
  });

  it('stops for typing and for a paste, and tracks what was pasted, not the sample', async () => {
    const { field } = arrive();
    pass(FIRST_SAMPLE_MS + 500);
    expect(sample()).toBe('1234567899');
    fireEvent.paste(field);
    type(field, `Your order has shipped: ${UPS}`);
    // The sample is gone, and with it everything that belonged to it.
    expect(document.querySelector('.door-sample')).toBeNull();
    expect(line()).toBeNull();
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal));
    expect(mocks.lookup).toHaveBeenCalledOnce();
    // The recognise beat, then the hand-over.
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    expect(onTracked).toHaveBeenCalledOnce();
    expect(onTracked.mock.calls[0][0].id).toBe(LINK_ID);
  });

  it('shows itself only while the first screen is on screen', () => {
    arrive();
    pass(FIRST_SAMPLE_MS + 1_300);
    expect(sample()).toBe('1234567899');
    expect(hero()).not.toHaveAttribute('data-resting');
    scroll(hero(), 0);
    expect(sample()).toBeNull();
    expect(hero()).toHaveAttribute('data-resting');
    pass(5 * SAMPLE_PERIOD_MS);
    expect(sample()).toBeNull();
    // Back in view it goes on with the next sample.
    scroll(hero(), 1);
    pass(FIRST_SAMPLE_MS);
    expect(sample()).toBe('ups.com/track?tracknum=1ZDEMO202600000001');
  });

  it('shows the placeholder, and nothing else, to someone who asked for less motion', () => {
    stubIntersections();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    scroll(hero(), 1);
    pass(5 * SAMPLE_PERIOD_MS);
    expect(sample()).toBeNull();
    expect(line()).toHaveAttribute('data-phase', 'rest');
    expect(screen.getByRole('textbox', { name: 'Tracking number or link' })).toHaveAttribute('placeholder', 'Paste a number, link or message');
    // Pip stands still, and still opens a sample.
    expect(screen.getByRole('link', { name: 'Open a sample parcel' })).toHaveAttribute('href', '/sample');
  });

  it('stops showing itself while Pip opens a sample, and hands the sample parcel over once the box is open', async () => {
    arrive();
    pass(FIRST_SAMPLE_MS + 100);
    expect(sample()).toBe('1234567899');
    fireEvent.click(screen.getByRole('link', { name: 'Open a sample parcel' }));
    expect(sample()).toBeNull();
    expect(document.querySelector('.door-pip')).toHaveClass('door-pip--opening');
    // The sample is read while the box opens, and shown only once it is open.
    expect(mocks.sample).toHaveBeenCalledExactlyOnceWith('en');
    await act(async () => { await vi.advanceTimersByTimeAsync(1_299); });
    expect(onSample).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(onSample).toHaveBeenCalledExactlyOnceWith(lookup.view);
    // The address is the page's to change, with the hand-over.
    expect(location.pathname).toBe('/');
  });

  it('pastes and tracks with the one button a phone’s first visit has, which gives way to Track once the field has something', async () => {
    const { user, track } = door();
    const both = screen.getByRole('button', { name: 'Paste and track' });
    // Track is there from the start, for the keyboard and for a wider screen; the stylesheet shows one or the other.
    expect(track).toBeEnabled();
    expect(both.closest('.door-action')).toHaveAttribute('data-paste');
    await navigator.clipboard.writeText(`Your order has shipped: ${UPS}`);
    await user.click(both);
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal)));
    expect(screen.queryByRole('button', { name: 'Paste and track' })).not.toBeInTheDocument();
    expect(document.querySelector('.door-action')).not.toHaveAttribute('data-paste');
  });

  it('says why when the one button could not paste', async () => {
    const { user } = door();
    vi.spyOn(navigator.clipboard, 'readText').mockRejectedValueOnce(new DOMException('denied', 'NotAllowedError'));
    await user.click(screen.getByRole('button', { name: 'Paste and track' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t paste');
  });

  it('gives the first screen to the parcels of this device: no pill, no samples, no Pip, the list right under the field, then the rest', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    stillMotion(false);
    stubIntersections();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    const view = render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
    scroll(hero(), 1);
    pass(3 * SAMPLE_PERIOD_MS);
    expect(document.querySelector('.door')).toHaveAttribute('data-view', 'device');
    expect(screen.queryByRole('link', { name: 'Open source 5,500+ carriers' })).not.toBeInTheDocument();
    expect(screen.queryByText(/No account needed\.$/)).not.toBeInTheDocument();
    expect(document.querySelector('.door-sample')).toBeNull();
    expect(line()).toBeNull();
    expect(document.querySelector('.door-pip')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Paste and track' })).not.toBeInTheDocument();
    // The list comes before everything the landing says.
    const list = screen.getByRole('region', { name: 'On this device' });
    const moves = screen.getByRole('region', { name: 'Will I know when it moves?' });
    expect(list.compareDocumentPosition(moves) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(list.compareDocumentPosition(screen.getByRole('img', { name: /^Works with/ })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    view.unmount();
  });

  it('counts a visit only once it knows a visitor is looking', async () => {
    const analytics = await import('../lib/analytics');
    const seen = vi.spyOn(analytics, 'trackScreen');
    const { PeekSessionProvider } = await import('./session');
    const view = render(<PeekSessionProvider value={{ account: 'checking', signIn: () => undefined }}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></PeekSessionProvider>, { wrapper: servingGuides });
    expect(seen).not.toHaveBeenCalled();
    view.rerender(<PeekSessionProvider value={{ account: 'visitor', signIn: () => undefined }}><FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} /></PeekSessionProvider>);
    expect(seen).toHaveBeenCalledWith('front-door', 'anonymous');
    seen.mockRestore();
  });

  it('waits under a parcel’s page without a word: no visit, no tab title, a Pip the browser leaves alone, and its parcels unread', async () => {
    const analytics = await import('../lib/analytics');
    const seen = vi.spyOn(analytics, 'trackScreen');
    const hour = 3_600_000;
    document.title = 'The parcel’s own title';
    const view = render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} covered />, { wrapper: servingGuides });
    expect(seen).not.toHaveBeenCalled();
    expect(document.title).toBe('The parcel’s own title');
    expect(document.querySelector<HTMLElement>('.door-pip')!.style.viewTransitionName).toBe('');
    // The page above reads its parcel itself.
    act(() => { rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() - hour }); });
    await screen.findByRole('region', { name: 'On this device' });
    expect(mocks.read).not.toHaveBeenCalled();
    // The page closes: the door is looked at again.
    mocks.read.mockResolvedValue(testView());
    view.rerender(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />);
    expect(seen).toHaveBeenCalledWith('front-door', 'anonymous');
    expect(document.title).toBe('Peek — Where’s my parcel? Universal Package & Parcel Tracker');
    await waitFor(() => expect(mocks.read).toHaveBeenCalledWith(LINK_ID, expect.objectContaining({ key: OWNER_KEY })));
    seen.mockRestore();
  });

  it('draws the whole first screen on the server: Pip included, nothing of the map or the cards', () => {
    const html = renderToString(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />);
    for (const text of ['Where’s my parcel?', 'Open a sample parcel', 'door-pip', 'door-ribbon__truck', 'Who’s behind Peek?']) expect(html).toContain(text);
    expect(html).not.toContain('landing-journey__canvas');
    expect(html).not.toContain('parcel-card');
  });
});

describe('FrontDoor: for someone signed in', () => {
  const openDeliveries = vi.fn();
  async function accountDoor() {
    const { PeekSessionProvider } = await import('./session');
    const user = userEvent.setup();
    render(<PeekSessionProvider value={{ account: 'signed-in', email: 'paul@example.test', signIn: () => undefined, openDeliveries }}>
      <FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />
    </PeekSessionProvider>, { wrapper: servingGuides });
    return { user, field: screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Tracking number or link' }) };
  }

  it('leads back to their deliveries where a visitor is asked to sign in: in the header behind their initial, and under what an account adds', async () => {
    const analytics = await import('../lib/analytics');
    const seen = vi.spyOn(analytics, 'trackScreen');
    const { user } = await accountDoor();
    expect(screen.queryByRole('button', { name: /^Sign in/ })).toBeNull();
    const [header, section] = screen.getAllByRole('link', { name: 'My deliveries' });
    expect(header).toHaveAttribute('href', '/');
    expect(header).toHaveTextContent('PMy deliveries');
    expect(section).toHaveClass('button--primary');
    expect(screen.getByText('Peek keeps them all, on the web and on your phone. The next one rides on its map.')).toBeInTheDocument();
    await user.click(header);
    await user.click(section);
    expect(openDeliveries).toHaveBeenCalledTimes(2);
    expect(seen).toHaveBeenCalledWith('front-door', 'account');
    seen.mockRestore();
  });

  it('leaves a modified click on the way back to the browser, for a new tab', async () => {
    await accountDoor();
    fireEvent.click(screen.getAllByRole('link', { name: 'My deliveries' })[0], { metaKey: true });
    expect(openDeliveries).not.toHaveBeenCalled();
  });

  it('still looks a parcel up, and keeps the parcels of the device without offering to sign in', async () => {
    rememberParcel({ id: OTHER_LINK_ID, key: OWNER_KEY, view: testView({ id: OTHER_LINK_ID }) });
    const { user, field } = await accountDoor();
    const device = screen.getByRole('region', { name: 'On this device' });
    expect(device).toHaveTextContent('Kept in this browser only.');
    expect(within(device).queryByRole('button', { name: /Sign in/ })).toBeNull();
    await user.type(field, `${UPS}{Enter}`);
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
  });

  it('does not ask whether to sign in for several numbers, and sends them to their deliveries once the day’s lookups are used up', async () => {
    mocks.lookup.mockRejectedValueOnce(new ParcelLinkError('daily', { retryAfterSeconds: 3_600 }));
    const { user, field } = await accountDoor();
    await user.click(field);
    await user.paste(`UPS ${UPS}\nUPS 1ZDEMO202600000029`);
    const list = screen.getByRole('group', { name: '2 tracking numbers in this text' });
    expect(within(list).queryByRole('button', { name: /Sign in/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Track this one' }));
    const note = await screen.findByRole('alert');
    expect(note).toHaveTextContent('Add this one from your deliveries.');
    await user.click(within(note).getByRole('button', { name: 'My deliveries' }));
    expect(openDeliveries).toHaveBeenCalledOnce();
  });
});

describe('FrontDoor: orders without a tracking number', () => {
  /** An order's card: a button to open it, named with where it stands, and "Add number" beside it. */
  const opens = (name: string) => within(screen.getByRole('region', { name: 'On this device' }))
    .getByRole('button', { name: new RegExp(`^${name}(, has a note)? — Waiting for a tracking number$`) });
  const card = (name: string) => opens(name).closest<HTMLElement>('[data-order]')!;
  /** The order's page, opened by its card's "Add number", given `text` and Add. */
  async function give(user: ReturnType<typeof userEvent.setup>, name: string, text: string) {
    await user.click(within(card(name)).getByRole('button', { name: 'Add tracking number' }));
    const page = screen.getByRole('dialog', { name });
    const number = within(page).getByRole('textbox', { name: 'Tracking number' });
    expect(number).toHaveFocus();
    await user.type(number, text);
    await user.click(within(page).getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name })).not.toBeInTheDocument());
  }

  it('keeps words without a number as an order on this device, listed on a card that waits for its number', async () => {
    const { user, field } = door();
    await user.type(field, 'Running shoes{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(notFound);
    const offer = screen.getByRole('note');
    expect(offer).toHaveTextContent('No tracking number yet? Give it a name and add the number when the shop sends it.');
    await user.click(within(offer).getByRole('button', { name: 'Add without a number' }));
    expect(deviceOrders()).toMatchObject([{ name: 'Running shoes' }]);
    expect(field).toHaveValue('');
    expect(field).toHaveFocus();
    expect(screen.queryByText(notFound)).not.toBeInTheDocument();
    const kept = card('Running shoes');
    expect(kept).toHaveTextContent('Waiting for a tracking number');
    expect(within(kept).getByRole('button', { name: 'Add tracking number' })).toBeVisible();
    // The list stands for the device's orders as for its parcels: Pip makes way, and signing in keeps them.
    expect(document.querySelector('.door-pip')).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign in to keep them on all your devices' })).toBeVisible();
    expect(mocks.lookup).not.toHaveBeenCalled();
  });

  it('offers no order for a pasted message, a link or a name too long', async () => {
    const { user, field } = door();
    await user.click(field);
    await user.paste('Your order has shipped.\nThanks for shopping with us.');
    await screen.findByText(notFound);
    expect(screen.queryByRole('button', { name: 'Add without a number' })).toBeNull();
    await user.clear(field);
    await user.paste('https://shop.example/account/orders');
    await waitFor(() => expect(screen.queryByText(notFound)).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Add without a number' })).toBeNull();
    await user.clear(field);
    await user.paste('word '.repeat(20));
    await waitFor(() => expect(screen.queryByText(notFound)).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Add without a number' })).toBeNull();
  });

  it('adds an order’s number from its page: the field takes it for a lookup like any other, handed over with the order', async () => {
    const order = keepDeviceOrder('Running shoes', 'Size 42')!;
    let answer!: (found: typeof lookup) => void;
    mocks.lookup.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const overlay = vi.spyOn(await import('../lib/analytics'), 'trackOverlay');
    const { user, field } = door();
    await give(user, 'Running shoes', UPS);
    // The page counted as a screen of its own.
    expect(overlay).toHaveBeenCalledExactlyOnceWith('order');
    overlay.mockRestore();
    expect(field).toHaveValue(UPS);
    const strip = document.getElementById('door-for-order')!;
    expect(strip).toHaveTextContent('Running shoes · Add tracking number');
    expect(field).toHaveAccessibleDescription('Running shoes · Add tracking number');
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal));
    answer(lookup);
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(onTracked).toHaveBeenCalledWith(expect.objectContaining({ id: LINK_ID, key: OWNER_KEY, order: order.id }));
  });

  it('goes back to an ordinary lookup when the order is let go, or removed', async () => {
    keepDeviceOrder('Running shoes');
    const { user, field } = door();
    // What the page was given holds no number: the field keeps it for the order, and says so.
    await give(user, 'Running shoes', 'sent tomorrow');
    await screen.findByText(notFound);
    expect(field).toHaveValue('sent tomorrow');
    expect(field).toHaveFocus();
    expect(document.querySelector('.door-action button[type=submit]')).toHaveTextContent('Add tracking number');
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(document.getElementById('door-for-order')).toBeNull();
    expect(document.querySelector('.door-action button[type=submit]')).toHaveTextContent('Track');

    await give(user, 'Running shoes', 'sent tomorrow');
    expect(document.getElementById('door-for-order')).not.toBeNull();
    await user.click(opens('Running shoes'));
    const page = screen.getByRole('dialog', { name: 'Running shoes' });
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Delete permanently' }));
    const question = screen.getByRole('dialog', { name: 'Permanently delete Running shoes?' });
    await user.click(within(question).getByRole('button', { name: 'Delete permanently' }));
    expect(deviceOrders()).toEqual([]);
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Running shoes' })).not.toBeInTheDocument());
    expect(document.getElementById('door-for-order')).toBeNull();
    await user.clear(field);
    await user.type(field, `${UPS}{Enter}`);
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(onTracked.mock.calls[0][0]).not.toHaveProperty('order');
  });

  it('archives an order from its page into the fold with the archived parcels, and restores it from there', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    keepDeviceOrder('Running shoes');
    keepDeviceOrder('Desk lamp');
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const { user } = door();
    const list = screen.getByRole('region', { name: 'On this device' });
    // The orders end the list of the parcels on their way, one list, so an odd parcel leaves no empty cell before them.
    const lists = [...list.querySelectorAll('.door-device__cards .door-device__list')].filter((found) => found.querySelector('[data-order]'));
    expect(lists).toHaveLength(1);
    const cells = lists[0]!;
    expect(cells.parentElement).toHaveClass('door-device__cards');
    expect([...cells.children].map((cell) => cell.querySelector('[data-order] strong')?.textContent ?? 'parcel')).toEqual(['Running shoes', 'Desk lamp']);

    await user.click(opens('Running shoes'));
    let page = screen.getByRole('dialog', { name: 'Running shoes' });
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Archive order' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Running shoes' })).not.toBeInTheDocument());
    expect(deviceOrders()).toMatchObject([{ name: 'Running shoes', archivedAt: expect.any(String) }, { name: 'Desk lamp' }]);
    expect(counted).toHaveBeenCalledWith('order-archive', 'success');
    const archived = within(list).getByRole('group');
    expect(within(archived).getByText('1')).toBeVisible();
    expect([...cells.querySelectorAll('[data-order] strong')].map((found) => found.textContent)).toEqual(['Desk lamp']);

    await user.click(within(archived).getByText('Archived'));
    await user.click(within(archived).getByRole('button', { name: /^Running shoes — / }));
    page = screen.getByRole('dialog', { name: 'Running shoes' });
    await user.click(within(page).getByRole('button', { name: 'Restore order' }));
    await waitFor(() => expect(deviceOrders()[0]).not.toHaveProperty('archivedAt'));
    expect(counted).toHaveBeenCalledWith('order-restore', 'success');
    // The page stays open on the order, back on the list.
    expect(within(page).queryByRole('button', { name: 'Restore order' })).toBeNull();
    expect(within(list).queryByRole('group')).toBeNull();
    counted.mockRestore();
  });

  it('archives an order its card is swiped away from, with a moment to undo it, each counted', async () => {
    keepDeviceOrder('Running shoes');
    keepDeviceOrder('Desk lamp');
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const { user } = door();
    const face = card('Running shoes').querySelector('.order-card__face')!;
    // Archive's tray keeps its colour, and its action waits out of reach until a swipe shows it.
    expect(trayOf(face)).not.toHaveClass('parcel-card-swipe__tray--delete');
    const action = trayOf(face).querySelector('.parcel-card-swipe__archive');
    expect(action).toHaveAttribute('aria-label', 'Archive Running shoes');
    expect(action).toHaveAttribute('aria-hidden', 'true');
    swipeAway(face);
    // The click that ends the swipe opens nothing.
    fireEvent.click(opens('Running shoes'));
    expect(screen.queryByRole('dialog', { name: 'Running shoes' })).toBeNull();
    await waitFor(() => expect(deviceOrders()).toMatchObject([{ name: 'Running shoes', archivedAt: expect.any(String) }, { name: 'Desk lamp' }]));
    expect(counted).toHaveBeenCalledWith('card-swipe-archive');
    expect(counted).toHaveBeenCalledWith('order-archive', 'success');
    const toast = document.querySelector<HTMLElement>('.undo-toast')!;
    expect(toast.parentElement).toHaveAttribute('role', 'status');
    expect(toast).toHaveTextContent('Running shoes archived');
    const list = screen.getByRole('region', { name: 'On this device' });
    expect(within(list).getByRole('group')).toHaveTextContent('Archived');
    await user.click(within(toast).getByRole('button', { name: 'Undo' }));
    expect(deviceOrders()[0]).not.toHaveProperty('archivedAt');
    expect(counted).toHaveBeenCalledWith('order-restore', 'success');
    expect(document.querySelector('.undo-toast')).toBeNull();
    await waitFor(() => expect([...list.querySelectorAll('.door-device__cards [data-order] strong')].map((found) => found.textContent)).toEqual(['Running shoes', 'Desk lamp']));
    counted.mockRestore();
  });

  it('deletes an order its card is swiped away from when Settings say delete, once its page’s question is answered', async () => {
    localStorage.setItem(SWIPE_ACTION_STORAGE_KEY, 'delete');
    keepDeviceOrder('Running shoes');
    keepDeviceOrder('Desk lamp');
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    const { user } = door();
    render(<NoticeToast />);
    const face = card('Running shoes').querySelector('.order-card__face')!;
    expect(trayOf(face)).toHaveClass('parcel-card-swipe__tray--delete');
    expect(trayOf(face).querySelector('.parcel-card-swipe__archive')).toHaveAttribute('aria-label', 'Delete Running shoes');
    swipeAway(face);
    let question = await screen.findByRole('dialog', { name: 'Permanently delete Running shoes?' });
    expect(question).toHaveTextContent('Its name, note and shop will be erased. This can’t be undone.');
    expect(counted).toHaveBeenCalledWith('card-swipe-delete');
    await user.click(within(question).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(deviceOrders()).toHaveLength(2);

    swipeAway(face);
    question = await screen.findByRole('dialog', { name: 'Permanently delete Running shoes?' });
    await user.click(within(question).getByRole('button', { name: 'Delete permanently' }));
    await waitFor(() => expect(deviceOrders()).toMatchObject([{ name: 'Desk lamp' }]));
    expect(counted).toHaveBeenCalledWith('order-remove', 'success');
    expect(await screen.findByText('Running shoes permanently deleted')).toBeVisible();
    await waitFor(() => expect(screen.getByRole('region', { name: 'On this device' }).querySelectorAll('[data-order]')).toHaveLength(1));
    counted.mockRestore();
  });

  it('draws an order that names its shop, day and stage as an account’s order, those settled last', async () => {
    keepDeviceOrder('Desk lamp', null, { shop: 'Corner Lamps', stage: 'delivered' });
    keepDeviceOrder('Running shoes', null, { shop: 'Amazon', orderedOn: '2026-12-01', stage: 'shipped' });
    door();
    const list = screen.getByRole('region', { name: 'On this device' });
    const cards = [...list.querySelectorAll<HTMLElement>('[data-order]')];
    expect(cards.map((found) => found.querySelector('strong')?.textContent)).toEqual(['Running shoes', 'Desk lamp']);
    expect(cards[0]).toHaveAttribute('data-shop', 'amazon');
    expect(within(cards[0]!).getByRole('button', { name: /^Running shoes, Amazon — Shipped, no tracking number yet, ordered / })).toBeInTheDocument();
    expect(cards[1]).not.toHaveAttribute('data-shop');
    expect(within(cards[1]!).getByRole('button', { name: /^Desk lamp, Corner Lamps — Delivered/ })).toBeInTheDocument();
  });

  it('carries an order’s shop, day and stage to another device', async () => {
    keepDeviceOrder('Running shoes', null, { shop: 'Amazon', orderedOn: '2026-12-01' });
    const { user } = door();
    await user.click(within(screen.getByRole('region', { name: 'On this device' })).getByRole('button', { name: 'Open them on another device' }));
    await user.click(within(screen.getByRole('dialog', { name: 'Open on another device' })).getByRole('button', { name: 'Copy link' }));
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/move#o=Running+shoes&od=2026-12-01...Amazon`);
  });

  it('opens the orders on another device by their names, without their notes', async () => {
    keepDeviceOrder('Running shoes', 'Size 42');
    const { user } = door();
    await user.click(within(screen.getByRole('region', { name: 'On this device' })).getByRole('button', { name: 'Open them on another device' }));
    const sheet = screen.getByRole('dialog', { name: 'Open on another device' });
    await user.click(within(sheet).getByRole('button', { name: 'Copy link' }));
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/move#o=Running+shoes`);
  });

  it('renames an order and writes its note on its page, kept in this browser', async () => {
    keepDeviceOrder('Running shoes');
    const { user } = door();
    await user.click(opens('Running shoes'));
    const page = screen.getByRole('dialog', { name: 'Running shoes' });
    expect(within(page).getByRole('textbox', { name: 'Tracking number' })).not.toHaveFocus();
    await user.click(within(page).getByRole('button', { name: 'Running shoes' }));
    const name = within(page).getByRole('textbox', { name: 'Name' });
    await user.clear(name);
    await user.type(name, 'Trail shoes');
    await user.click(within(page).getByRole('button', { name: 'Save name' }));
    await waitFor(() => expect(deviceOrders()).toMatchObject([{ name: 'Trail shoes' }]));
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Add a note' }));
    const sheet = screen.getByRole('dialog', { name: 'Your note' });
    expect(within(sheet).getByText(/Kept in this browser only/)).toBeInTheDocument();
    await user.type(within(sheet).getByRole('textbox', { name: 'Note for Trail shoes' }), 'Size 42');
    await user.click(within(sheet).getByRole('button', { name: 'Save note' }));
    await waitFor(() => expect(deviceOrders()).toMatchObject([{ name: 'Trail shoes', note: 'Size 42' }]));
    expect(within(page).getByRole('region', { name: 'Your note' })).toHaveTextContent('Size 42');
    await user.click(within(page).getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Trail shoes' })).not.toBeInTheDocument());
    // The card marks that the order has a note.
    expect(opens('Trail shoes')).toHaveAccessibleName('Trail shoes, has a note — Waiting for a tracking number');
  });

  it('finds orders by their name or note, and forgets them with the parcels', async () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    keepDeviceOrder('Running shoes', 'From the outlet');
    keepDeviceOrder('Desk lamp');
    keepDeviceOrder('Books');
    keepDeviceOrder('Plant pots');
    const { user } = door();
    const list = screen.getByRole('region', { name: 'On this device' });
    await user.click(within(list).getByRole('button', { name: 'Search parcels' }));
    await user.type(within(list).getByRole('searchbox'), 'outlet');
    expect([...list.querySelectorAll('[data-order] strong')].map((found) => found.textContent)).toEqual(['Running shoes']);
    expect(within(list).queryAllByRole('link')).toHaveLength(0);
    await user.click(within(list).getByRole('button', { name: 'Hide search' }));
    await user.click(within(list).getByRole('button', { name: 'Forget all' }));
    await user.click(within(screen.getByRole('group', { name: 'Forget these 5 parcels?' })).getByRole('button', { name: 'Forget' }));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'On this device' })).not.toBeInTheDocument());
    expect(deviceOrders()).toEqual([]);
  });
});

describe('FrontDoor: an assistant in the browser', () => {
  beforeEach(() => { onTestFinished(() => { takeAskedAdd(); }); });

  it('fills the field with the number it was asked to add, and asks nobody until Track', async () => {
    const { field, user } = door();
    act(() => askAdd(UPS));
    await waitFor(() => expect(field).toHaveValue(UPS));
    expect(askedAdd()).toBeNull();
    expect(field).toHaveFocus();
    expect(mocks.detect).not.toHaveBeenCalled();
    expect(mocks.lookup).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Track' }));
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledWith({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }, expect.any(AbortSignal));
  });

  it('keeps the number while a parcel\'s page covers the door, and fills the field once it closes', async () => {
    askAdd(UPS);
    const view = render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} covered />, { wrapper: servingGuides });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
    const field = screen.getByRole('textbox', { name: 'Tracking number or link' });
    expect(field).toHaveValue('');
    expect(askedAdd()).toBe(UPS);
    view.rerender(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />);
    await waitFor(() => expect(field).toHaveValue(UPS));
    expect(askedAdd()).toBeNull();
  });
});
