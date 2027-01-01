import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { servingGuides } from '../test/guidePages';
import { LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { readCarrierHandoff, writeCarrierHandoff } from '../lib/carrierHandoff';
import { DOOR_BOOTSTRAP } from '../lib/doorWaitConfig';
import type { Opening } from '../lib/openingTimesConfig';
import { ownScripts } from '../test/ownScripts';
import { FrontDoor } from './FrontDoor';
import type { ParcelLookup } from './links';
import { doorWaits, endDoorWait } from './lookup/doorWait';
import { takePendingAdd } from './pendingAdd';
import { forgetAllRecents } from './recents';

// What reads the door's field comes when the test lets it, as it comes after the page in a browser.
const fetching = vi.hoisted(() => {
  let arrive = () => undefined as void;
  const arrived = new Promise<void>((resolve) => { arrive = resolve; });
  return { arrive: () => arrive(), arrived, asked: 0 };
});
vi.mock('./lookup/doorCode', async (original) => {
  const { laterCode } = await import('../lib/laterCode');
  const doorCode = laterCode(async () => {
    fetching.asked += 1;
    await fetching.arrived;
    return import('./lookup/doorWorks');
  }, () => false);
  return {
    ...await original<typeof import('./lookup/doorCode')>(),
    doorCode,
    afterDoor: <T,>(load: () => Promise<T>) => doorCode.settled().then(load),
  };
});
// The browser's check, by whether it was started.
const check = vi.hoisted(() => ({ warm: vi.fn() }));
vi.mock('./lookup/verification', async (original) => ({
  ...await original<typeof import('./lookup/verification')>(),
  mountLookupVerification: () => ({ warm: check.warm, dispose: vi.fn() }),
}));
// The browser loads the landing after all, where the router took too long.
const browser = vi.hoisted(() => ({ loads: false }));
vi.mock('../lib/inPlace', () => ({ landingLoads: () => browser.loads }));
const mocks = vi.hoisted(() => ({ lookup: vi.fn(), detect: vi.fn(), track: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  lookupParcel: mocks.lookup,
  detectCarrierPublic: mocks.detect,
}));

// Every number here is fictional.
const UPS = '1ZDEMO202600000001';
const lookup: ParcelLookup = { id: LINK_ID, key: OWNER_KEY, view: testView() };
const onTracked = vi.fn();
const waits = () => mocks.track.mock.calls.filter(([name]) => name === 'door-wait');
const onSignIn = vi.fn();
const door = () => <FrontDoor onTracked={onTracked} onSample={vi.fn()} onSignIn={onSignIn} />;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  mocks.lookup.mockResolvedValue(lookup);
  mocks.detect.mockImplementation(async (trackingNumber: string) => ({ trackingNumber, carrier: 'unknown' }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
  endDoorWait();
  forgetAllRecents();
});

describe('FrontDoor before what reads its field is here', () => {
  /** The page as the server sent it, brought alive after `before` had it. */
  async function alive(before: (field: HTMLTextAreaElement) => void) {
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = renderToString(servingGuides({ children: door() }));
    // The script the server wrote right behind the field, which the site's policy lets the browser run.
    expect(ownScripts(container.innerHTML)).toEqual([{ code: DOOR_BOOTSTRAP, allowed: true }]);
    expect(container.querySelector('script')!.previousElementSibling).toContainElement(container.querySelector('textarea'));
    window.eval(DOOR_BOOTSTRAP);
    before(container.querySelector('textarea')!);
    const view = render(door(), { wrapper: servingGuides, container, hydrate: true });
    await act(async () => undefined);
    expect(container.querySelector('script')).toBeNull();
    return { end: () => { view.unmount(); container.remove(); } };
  }

  it('checks the browser at once for someone already in the field, or whose number a carrier’s page hands over', async () => {
    const untouched = await alive(() => undefined);
    expect(check.warm).not.toHaveBeenCalled();
    untouched.end();
    const entered = await alive((field) => field.focus());
    expect(check.warm).toHaveBeenCalledOnce();
    entered.end();
    const typed = await alive((field) => { field.value = UPS; });
    expect(check.warm).toHaveBeenCalledTimes(2);
    typed.end();
    writeCarrierHandoff(UPS, Date.now(), { carrier: 'ups' });
    const handed = await alive((field) => { expect(field).toHaveValue(UPS); });
    expect(check.warm).toHaveBeenCalledTimes(3);
    // The number shows, and waits for what reads it.
    expect(document.querySelector('textarea')).toHaveValue(UPS);
    expect(sessionStorage).toHaveLength(1);
    handed.end();
  });

  it('shows a number handed over with its wait from its first frame, where the landing opened in a page’s place', async () => {
    writeCarrierHandoff(UPS, Date.now(), { carrier: 'ups' });
    // No document, so no script behind the field.
    const view = render(door(), { wrapper: servingGuides });
    expect(view.container.querySelector('script')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Tracking number or link' })).toHaveValue(UPS);
    expect(document.documentElement).toHaveAttribute('data-door-wait', 'number');
    expect(waits()).toEqual([['door-wait', undefined, 'page']]);
    expect(check.warm).toHaveBeenCalledOnce();
    await act(async () => undefined);
    view.unmount();
    // A number whose carrier is to be picked is no lookup that waits.
    endDoorWait();
    writeCarrierHandoff(UPS, Date.now(), { pick: true });
    render(door(), { wrapper: servingGuides });
    expect(screen.getByRole('textbox', { name: 'Tracking number or link' })).toHaveValue('');
    expect(doorWaits()).toBe(false);
    await act(async () => undefined);
  });

  it('takes along to sign in what was typed before it is here', async () => {
    render(door(), { wrapper: servingGuides });
    await act(async () => undefined);
    fireEvent.input(screen.getByRole('textbox', { name: 'Tracking number or link' }), { target: { value: UPS } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSignIn).toHaveBeenCalledOnce();
    expect(takePendingAdd()).toBe(UPS);
  });

  it('stands as the server drew it, keeps what is typed and tracks it on Enter once it is here', async () => {
    // The clipboard the Paste button reads exists from here on, as it does in a browser.
    userEvent.setup();
    const drawn = renderToString(servingGuides({ children: door() }));
    const opening = window.peekOpening = { page: 'front', sent: true, end: vi.fn() } as Opening;
    render(door(), { wrapper: servingGuides });
    const field = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Tracking number or link' });
    const feedback = document.querySelector('.door-feedback')!;
    const nothing = '<div class="door-feedback"><div class="door-said" aria-live="polite" aria-busy="false"></div></div>';
    expect(drawn).toContain(nothing);
    expect(feedback.outerHTML).toBe(nothing);
    // It is asked for as soon as the page is live.
    expect(fetching.asked).toBe(1);
    expect(screen.getByRole('button', { name: 'Paste' })).toBeDisabled();
    const track = screen.getByRole('button', { name: 'Track' });
    expect(track).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
    // Without a number Track leads to the field.
    fireEvent.click(track);
    expect(field).toHaveFocus();
    expect(doorWaits()).toBe(false);

    fireEvent.focus(field);
    fireEvent.input(field, { target: { value: '1ZDEMO' } });
    fireEvent.click(track);
    expect(doorWaits()).toBe(true);
    expect(track).toBeDisabled();
    // A number changed meanwhile is not looked up half-typed.
    fireEvent.input(field, { target: { value: UPS } });
    expect(doorWaits()).toBe(false);
    expect(track).toBeEnabled();
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(doorWaits()).toBe(true);
    expect(waits()).toEqual([['door-wait', undefined, 'door'], ['door-wait', undefined, 'door']]);
    expect(field).toHaveValue(UPS);
    expect(feedback.outerHTML).toBe(nothing);
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(opening.works).toBeUndefined();

    await act(async () => { fetching.arrive(); await fetching.arrived; });
    await waitFor(() => expect(onTracked).toHaveBeenCalledWith({ id: LINK_ID, key: OWNER_KEY, carrier: 'dhl', response: lookup.view }));
    expect(opening.works).toEqual(expect.any(Number));
    expect(mocks.lookup).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: UPS, carrier: 'ups' }), expect.any(AbortSignal));
    // The drawing after the answer ends the wait.
    await waitFor(() => expect(doorWaits()).toBe(false));
  });

  it('looks up what was tracked before the page was live, with its wait counted once', async () => {
    const pressed = await alive((field) => {
      field.value = UPS;
      field.form!.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      expect(doorWaits()).toBe(true);
    });
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ trackingNumber: UPS, carrier: 'ups' }), expect.any(AbortSignal));
    expect(waits()).toEqual([['door-wait', undefined, 'door']]);
    expect(doorWaits()).toBe(false);
    pressed.end();
  });

  it('goes back to the door for a text it can’t look up', async () => {
    writeCarrierHandoff('Order 112-0000000-0000000');
    const refused = await alive(() => { expect(doorWaits()).toBe(true); });
    await waitFor(() => expect(doorWaits()).toBe(false));
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(waits()).toEqual([['door-wait', undefined, 'page']]);
    expect(screen.getByRole('button', { name: 'Track' })).toBeEnabled();
    expect(document.querySelector('.door-waits')).toBeNull();
    // Track was pressed: what stops it is said at once, as after a press here.
    expect(screen.getByRole('alert')).toHaveTextContent('Amazon order number');
    refused.end();
  });

  it.each([['on a carrier’s page', true], ['before it could be read', false]])('leaves the choice among several numbers tracked %s to the visitor', async (_, handed) => {
    const text = `${UPS} and 00340434161094042557`;
    if (handed) writeCarrierHandoff(text, Date.now(), { carrier: 'ups' });
    const asked = await alive((field) => {
      if (!handed) {
        field.value = text;
        field.form!.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      }
      expect(doorWaits()).toBe(true);
    });
    await waitFor(() => expect(doorWaits()).toBe(false));
    expect(screen.getByRole('group', { name: '2 tracking numbers in this text' })).toBeInTheDocument();
    expect(mocks.lookup).not.toHaveBeenCalled();
    asked.end();
  });

  it('looks up the number a carrier’s page handed over once, and leaves alone what was typed in its place', async () => {
    writeCarrierHandoff(UPS, Date.now(), { carrier: 'ups' });
    const handed = await alive(() => undefined);
    await waitFor(() => expect(onTracked).toHaveBeenCalledOnce());
    expect(mocks.lookup).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ trackingNumber: UPS, carrier: 'ups' }), expect.any(AbortSignal));
    expect(sessionStorage).toHaveLength(0);
    handed.end();

    mocks.lookup.mockClear();
    writeCarrierHandoff(UPS, Date.now(), { carrier: 'ups' });
    const changed = await alive((field) => { fireEvent.input(field, { target: { value: `${UPS}2` } }); });
    expect(document.querySelector('textarea')).toHaveValue(`${UPS}2`);
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(sessionStorage).toHaveLength(0);
    changed.end();
  });

  it('leaves a number handed over to the document that is on its way after all', async () => {
    writeCarrierHandoff(UPS, Date.now(), { carrier: 'ups' });
    browser.loads = true;
    const view = render(door(), { wrapper: servingGuides });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
    expect(screen.getByRole('textbox', { name: 'Tracking number or link' })).toHaveValue(UPS);
    expect(mocks.lookup).not.toHaveBeenCalled();
    expect(readCarrierHandoff()?.text).toBe(UPS);
    view.unmount();
    browser.loads = false;
    render(door(), { wrapper: servingGuides });
    await waitFor(() => expect(mocks.lookup).toHaveBeenCalledOnce());
  });
});
