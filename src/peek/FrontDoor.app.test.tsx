import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../test/doorCode';
import '../test/parcelCode';
import { servingGuides } from '../test/guidePages';
import { LINK_ID, OWNER_KEY, testView } from '../test/parcelLinks';
import { FrontDoor } from './FrontDoor';
import { resetShown } from './landing/counts';
import { forgetDeviceChecks } from './lookup/deviceList';
import { forgetAllRecents, rememberParcel } from './recents';

const mocks = vi.hoisted(() => ({ sample: vi.fn(), read: vi.fn() }));
vi.mock('./links', async (original) => ({
  ...await original<typeof import('./links')>(),
  startSample: mocks.sample,
  readParcelLink: mocks.read,
}));

const onTracked = vi.fn();
const onSample = vi.fn();
const onSignIn = vi.fn();
const sampleView = testView();

/** The page runs as the installed app, for a reader who asked for less motion. */
function installed(app: boolean) {
  vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
    matches: (app && query.includes('standalone')) || query.includes('reduce'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })));
}
const door = () => {
  // The clipboard the Paste button reads exists from here on, as it does in a browser.
  userEvent.setup();
  return render(<FrontDoor onTracked={onTracked} onSample={onSample} onSignIn={onSignIn} />, { wrapper: servingGuides });
};

beforeEach(() => {
  vi.clearAllMocks();
  resetShown();
  installed(true);
  mocks.sample.mockResolvedValue(sampleView);
  mocks.read.mockImplementation(async () => 'unavailable');
});
afterEach(() => {
  vi.unstubAllGlobals();
  forgetAllRecents();
  forgetDeviceChecks();
  history.replaceState(null, '', '/');
});

describe('FrontDoor in the installed app', () => {
  it('opens a first visit on the sample parcel’s journey under the question, without the site’s pitch', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    door();
    expect(document.querySelector('.door')).toHaveAttribute('data-app', 'true');
    expect(screen.getByRole('heading', { level: 1, name: 'Where’s my parcel?' })).toBeVisible();
    expect(screen.getByText('Paste a number, a link or a whole email.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Paste and track' })).toBeInTheDocument();
    // The parcel is named at the foot of its map, a day from its door for a reader who asked for less motion.
    const caption = document.querySelector<HTMLElement>('.door-app__caption')!;
    expect(caption).toHaveTextContent('New trainers 👟');
    expect(caption.querySelector('.door-app__status [data-on]')).toHaveTextContent('In transit · expected tomorrow');
    // The site's pitch, its sections, its foot and its source link stay on the website.
    expect(screen.queryByRole('heading', { level: 2, name: 'Will I know when it moves?' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /GitHub/ })).not.toBeInTheDocument();
    expect(document.querySelector('.door-pip, .hero-pills, footer')).toBeNull();
    expect(counted.mock.calls).toEqual([['app-door-view']]);
    // A tap on the map opens the sample parcel in place.
    fireEvent.click(screen.getByRole('link', { name: 'Open a sample parcel' }));
    expect(counted).toHaveBeenLastCalledWith('app-door-open');
    expect(mocks.sample).toHaveBeenCalledWith('en');
    await vi.waitFor(() => expect(onSample).toHaveBeenCalledWith(sampleView));
    expect(location.pathname).toBe('/');
  });

  it('counts the first screen once a page load', async () => {
    const counted = vi.spyOn(await import('../lib/analytics'), 'trackAction');
    door().unmount();
    door();
    expect(counted.mock.calls.filter(([name]) => name === 'app-door-view')).toHaveLength(1);
  });

  it('opens on the parcels of the device, with neither the journey nor the pitch', () => {
    rememberParcel({ id: LINK_ID, key: OWNER_KEY, view: testView(), now: Date.now() });
    door();
    expect(within(screen.getByRole('region', { name: 'On this device' })).getAllByRole('link')[0]).toHaveAttribute('href', `/p/${LINK_ID}`);
    expect(document.querySelector('.door-app__picture, .door-app__caption, .door-ribbon, footer')).toBeNull();
    expect(screen.queryByRole('heading', { level: 2, name: 'Will I know when it moves?' })).not.toBeInTheDocument();
  });

  it('keeps the landing in a browser tab', () => {
    installed(false);
    door();
    expect(document.querySelector('.door')).not.toHaveAttribute('data-app');
    expect(document.querySelector('.door-app__picture')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Will I know when it moves?' })).toBeInTheDocument();
  });
});
