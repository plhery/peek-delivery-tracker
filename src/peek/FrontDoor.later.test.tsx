import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { servingGuides } from '../test/guidePages';
import { LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { FrontDoor } from './FrontDoor';
import type { ParcelLookup } from './links';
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
const mocks = vi.hoisted(() => ({ lookup: vi.fn(), detect: vi.fn() }));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  lookupParcel: mocks.lookup,
  detectCarrierPublic: mocks.detect,
}));

// Every number here is fictional.
const UPS = '1ZDEMO202600000001';
const lookup: ParcelLookup = { id: LINK_ID, key: OWNER_KEY, view: testView() };
const onTracked = vi.fn();
const door = () => <FrontDoor onTracked={onTracked} onSample={vi.fn()} onSignIn={vi.fn()} />;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: query.includes('reduce'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  mocks.lookup.mockResolvedValue(lookup);
  mocks.detect.mockImplementation(async (trackingNumber: string) => ({ trackingNumber, carrier: 'unknown' }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  forgetAllRecents();
});

describe('FrontDoor before what reads its field is here', () => {
  it('stands as the server drew it, keeps what is typed and tracks it on Enter once it is here', async () => {
    // The clipboard the Paste button reads exists from here on, as it does in a browser.
    userEvent.setup();
    const drawn = renderToString(servingGuides({ children: door() }));
    render(door(), { wrapper: servingGuides });
    const field = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Tracking number or link' });
    const feedback = document.querySelector('.door-feedback')!;
    const nothing = '<div class="door-feedback"><div class="door-said" aria-live="polite" aria-busy="false"></div></div>';
    expect(drawn).toContain(nothing);
    expect(feedback.outerHTML).toBe(nothing);
    // It is asked for as soon as the page is live.
    expect(fetching.asked).toBe(1);
    expect(screen.getByRole('button', { name: 'Paste' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Track' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();

    fireEvent.focus(field);
    fireEvent.input(field, { target: { value: UPS } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(field).toHaveValue(UPS);
    expect(feedback.outerHTML).toBe(nothing);
    expect(mocks.lookup).not.toHaveBeenCalled();

    await act(async () => { fetching.arrive(); await fetching.arrived; });
    await waitFor(() => expect(onTracked).toHaveBeenCalledWith({ id: LINK_ID, key: OWNER_KEY, carrier: 'dhl', response: lookup.view }));
    expect(mocks.lookup).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: UPS, carrier: 'ups' }), expect.any(AbortSignal));
  });
});
