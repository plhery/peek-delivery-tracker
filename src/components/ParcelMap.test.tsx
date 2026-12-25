import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { scroll, stubIntersections } from '../test/intersections';
import type { EventPlace, ParcelWithEvents, Stage, TrackingEvent } from '../types';
import { buildRoute, countryPlace, formatKm, type Place, type Scan } from './map/route';
import { ParcelCard } from './ParcelCard';
import { ParcelDetail } from './ParcelDetail';
import { ParcelMapSheet } from './ParcelMap';

vi.mock('../lib/analytics', async (importOriginal) => ({
  ...await importOriginal<typeof import('../lib/analytics')>(),
  trackAction: vi.fn(),
}));

const kyoto: EventPlace = { latitude: 35.01, longitude: 135.77, precision: 'city', country: 'JP', name: 'Kyoto' };
const leipzig: EventPlace = { latitude: 51.34, longitude: 12.37, precision: 'city', country: 'DE', name: 'Leipzig' };
const harkingen: EventPlace = { latitude: 47.305, longitude: 7.821, precision: 'city', country: 'CH', name: 'Härkingen' };
const event = (day: number, stage: Stage, place?: EventPlace): TrackingEvent => ({
  id: `event-${day}`, parcelId: 'parcel', stage, description: 'Scan', occurredAt: `2026-09-${String(day).padStart(2, '0')}T08:00:00Z`, place,
});
const parcel: ParcelWithEvents = {
  id: 'parcel', carrier: 'dhl', trackingNumber: '12345678', label: 'Tea', createdAt: '2026-09-10T12:00:00Z', syncStatus: 'ok',
  destinationCountry: 'CH',
  events: [event(20, 'out_for_delivery', harkingen), event(14, 'in_transit', leipzig), event(11, 'in_transit', kyoto)],
};

function show(values: Partial<ParcelWithEvents> = {}) {
  return render(<ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
}

describe('parcel map', () => {
  it('opens the whole journey from the card and closes it again', async () => {
    const user = userEvent.setup();
    show();
    // The parcel page renders into the document body.
    expect(document.querySelector('.detail__hero--map .detail__engraving')).not.toBeNull();
    const open = screen.getByRole('button', { name: 'Open the map' });
    // The map data loads on demand; until then the button waits.
    await waitFor(() => expect(open).toBeEnabled());
    await user.click(open);
    expect(trackAction).toHaveBeenCalledWith('parcel-map-open');
    const map = screen.getByRole('dialog', { name: 'Map of the journey from Kyoto to Härkingen' });
    expect(within(map).getByText('From').nextElementSibling).toHaveTextContent('Kyoto');
    expect(within(map).getByText('Now').nextElementSibling).toHaveTextContent('Härkingen');
    expect(within(map).getByText('3 countries')).toBeInTheDocument();
    expect(within(map).getByText(/ so far$/)).toBeInTheDocument();
    // Out for delivery, the camera follows the parcel to its last mile.
    const nearby = within(map).getByRole('button', { name: 'Nearby' });
    const journey = within(map).getByRole('button', { name: 'Journey' });
    expect(nearby).toHaveAttribute('aria-pressed', 'true');
    await user.click(journey);
    expect(journey).toHaveAttribute('aria-pressed', 'true');
    await user.click(journey);
    expect(journey).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /Map of the journey/ })).not.toBeInTheDocument();

    await user.click(open);
    await user.click(screen.getByRole('button', { name: 'Close the map' }));
    expect(screen.queryByRole('dialog', { name: /Map of the journey/ })).not.toBeInTheDocument();
  });

  it.each([['delivered', 'Delivered'], ['returned', 'Now']] as const)('ends the map of a parcel %s in another country than it was sent to there', async (stage, says) => {
    const user = userEvent.setup();
    show({ events: [event(20, stage, leipzig), event(14, 'in_transit', kyoto)] });
    const open = screen.getByRole('button', { name: 'Open the map' });
    await waitFor(() => expect(open).toBeEnabled());
    await user.click(open);
    const map = screen.getByRole('dialog', { name: 'Map of the journey from Kyoto to Leipzig' });
    expect(within(map).getByText(says).nextElementSibling).toHaveTextContent('Leipzig');
    expect(within(map).queryByText(/Switzerland/)).not.toBeInTheDocument();
  });

  it('opens from the engraving too', async () => {
    const user = userEvent.setup();
    show();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open the map' })).toBeEnabled());
    await user.click(document.querySelector('.detail__engraving')!);
    expect(screen.getByRole('dialog', { name: /Map of the journey/ })).toBeInTheDocument();
  });

  it('heads for the town the parcel is addressed to, when the server placed one, until it is within 15 km of it', async () => {
    const user = userEvent.setup();
    const bern: EventPlace = { latitude: 46.948, longitude: 7.447, precision: 'city', country: 'CH', name: 'Bern' };
    const view = show({ destinationPlace: bern });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open the map' })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: 'Open the map' }));
    const map = screen.getByRole('dialog', { name: 'Map of the journey from Kyoto to Bern' });
    // Härkingen is in Switzerland, which ends the country's route, but some 45 km from Bern.
    expect(within(map).getByText('To').nextElementSibling).toHaveTextContent('Bern');
    expect(within(map).getByText(/ to go$/)).toBeInTheDocument();
    view.unmount();
    show({ destinationPlace: { ...bern, name: 'Oensingen', latitude: 47.288, longitude: 7.723 } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open the map' })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: 'Open the map' }));
    expect(screen.queryByText(/ to go$/)).not.toBeInTheDocument();
  });

  it('heads for the town where the account\'s parcels are usually delivered as an estimate, when the server named it', async () => {
    const user = userEvent.setup();
    const bern: EventPlace = { latitude: 46.948, longitude: 7.447, precision: 'city', country: 'CH', name: 'Bern' };
    show({ usualPlace: bern, events: [event(18, 'in_transit', harkingen), event(14, 'in_transit', leipzig), event(11, 'in_transit', kyoto)] });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open the map' })).toBeEnabled());
    await user.click(screen.getByRole('button', { name: 'Open the map' }));
    const map = screen.getByRole('dialog', { name: 'Map of the journey from Kyoto, usually delivered near Bern' });
    expect(within(map).getByText('Usually delivered near').nextElementSibling).toHaveTextContent(/^Bern$/);
    expect(within(map).getByText(/^about .+ to go$/)).toBeInTheDocument();
    expect(within(map).queryByText('To')).not.toBeInTheDocument();
  });

  it('leaves the card as it was when no scan has a place', () => {
    show({ events: [event(11, 'in_transit')] });
    expect(document.querySelector('.detail__engraving')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Open the map' })).not.toBeInTheDocument();
  });
});

describe('next up engraving', () => {
  const card = (values: Partial<ParcelWithEvents> = {}, variant: 'hero' | 'regular' = 'hero') =>
    render(<ParcelCard parcel={{ ...parcel, ...values }} variant={variant} onOpen={vi.fn()} />).container;

  it('draws the route on the Next up card, which stays one button', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const { container } = render(<ParcelCard parcel={parcel} variant="hero" onOpen={onOpen} />);
    const engraving = container.querySelector('.parcel-card--map > .parcel-card__engraving');
    // Room is kept at once; the drawing arrives with the map data.
    expect(engraving).toHaveAttribute('aria-hidden', 'true');
    await waitFor(() => expect(engraving!.querySelector('.parcel-card__engraving-map')).not.toBeNull());
    await user.click(screen.getByRole('button', { name: /^Next up: Tea/ }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('leaves a parcel without places as it was', () => {
    expect(card({ events: [event(11, 'in_transit')] }).querySelector('.parcel-card--map, .parcel-card__engraving')).toBeNull();
    expect(card({ events: [event(11, 'in_transit')] }, 'regular').querySelector('.parcel-card--route, .card-route')).toBeNull();
  });
});

describe('card route', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('carries the journey small at the end of every other card, drawn once the card comes near the screen', async () => {
    stubIntersections();
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const { container } = render(<ParcelCard parcel={parcel} onOpen={onOpen} />);
    // Room is kept at once, and the card stays one button; Next up's engraving is not drawn here.
    const route = container.querySelector('.parcel-card--route > .card-route')!;
    expect(route).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.parcel-card--map, .parcel-card__engraving')).toBeNull();
    // Far down a long list, nothing is drawn.
    expect(route.querySelector('.card-route__map')).toBeNull();
    scroll(route, 1);
    await waitFor(() => expect(route.querySelector('.card-route__map')).not.toBeNull());
    // The whole journey in quiet marks, whatever the stage: a picture, not a map to read.
    const map = route.querySelector('.card-route__map')!;
    expect(map).toHaveAttribute('data-quiet', 'true');
    expect(map).toHaveAttribute('data-mode', 'journey');
    await user.click(screen.getByRole('button', { name: /^Tea/ }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('stays drawn once the card has been seen', async () => {
    stubIntersections();
    const { container } = render(<ParcelCard parcel={parcel} onOpen={vi.fn()} />);
    const route = container.querySelector('.card-route')!;
    scroll(route, 1);
    await waitFor(() => expect(route.querySelector('.card-route__map')).not.toBeNull());
    scroll(route, 0);
    expect(route.querySelector('.card-route__map')).not.toBeNull();
  });

  it('draws one card in each frame, down the list', async () => {
    stubIntersections();
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => frames.push(run));
    const list = (ids: string[]) => <>{ids.map((id) => <ParcelCard key={id} parcel={{ ...parcel, id }} onOpen={vi.fn()} />)}</>;
    const { container, rerender } = render(list(['a', 'b', 'c', 'd']));
    const routes = [...container.querySelectorAll('.card-route')];
    for (const route of routes) scroll(route, 1);
    await waitFor(() => expect(frames).toHaveLength(1));
    const drawnAfter = (frame = () => act(() => { for (const run of frames.splice(0)) run(0); })) => {
      frame();
      return routes.map((route) => !!route.querySelector('.card-route__map'));
    };
    expect(drawnAfter(() => undefined)).toEqual([false, false, false, false]);
    expect(drawnAfter()).toEqual([true, false, false, false]);
    // One that has left the list takes no turn.
    rerender(list(['a', 'c', 'd']));
    expect(drawnAfter()).toEqual([true, false, true, false]);
    expect(drawnAfter()).toEqual([true, false, true, true]);
    expect(frames).toHaveLength(0);
  });
});

describe('map summary', () => {
  const city = (name: string, country: string, longitude: number, latitude: number): Place => ({
    id: name, name, country, coordinate: [longitude, latitude], precision: 'city',
  });
  const scan = (place?: Place, stage: Stage = 'in_transit'): Scan => ({ at: '2026-09-28T10:00:00Z', description: 'Scan', stage, place });
  const tokyo = city('Tokyo', 'JP', 139.69, 35.69);
  const bern = city('Bern', 'CH', 7.45, 46.95);
  const sheet = (route: ReturnType<typeof buildRoute>, stage?: Stage) =>
    render(<ParcelMapSheet route={route} stage={stage} brand={{}} onClose={vi.fn()} />);

  it('tells how far is left to the destination country', () => {
    const route = buildRoute([scan(tokyo)], countryPlace('CH', 'Switzerland', [7.46, 46.72]));
    sheet(route, 'in_transit');
    expect(screen.getByRole('dialog', { name: 'Map of the journey from Tokyo to Switzerland' })).toBeInTheDocument();
    expect(screen.getByText('To').nextElementSibling).toHaveTextContent('Switzerland');
    expect(screen.getByText(`${formatKm(route.remainingKm!, 'en-CH')} to go`)).toBeInTheDocument();
    // The way still to go leads far from the parcel: both views, the whole journey first.
    const views = screen.getByRole('group', { name: 'Map view' });
    expect(within(views).getByRole('button', { name: 'Journey' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('says how far is left from the last stop until newer scans with no place have likely taken the parcel on', () => {
    const switzerland = countryPlace('CH', 'Switzerland', [7.46, 46.72]);
    const osaka = city('Osaka', 'JP', 135.5, 34.69);
    const ago = (hours: number, stage: Stage = 'in_transit'): Scan => ({ ...scan(undefined, stage), at: new Date(Date.now() - hours * 3_600_000).toISOString() });
    const toGo = (newer: Scan[]) => {
      const { unmount } = sheet(buildRoute([scan(tokyo), scan(osaka), ...newer], switzerland), 'in_transit');
      // Where it is going and how far it has come stay either way.
      expect(screen.getByText('To').nextElementSibling).toHaveTextContent('Switzerland');
      expect(screen.getByText(/ so far$/)).toBeInTheDocument();
      const said = screen.queryByText(/ to go$/) !== null;
      unmount();
      return said;
    };
    // A few hours of scans with no place are mostly a stop or two on in the same country: the way left still holds.
    expect(toGo([ago(5), ago(2)])).toBe(true);
    // A day after one that moves the parcel on, or at once after customs, it has likely gone much further.
    expect(toGo([ago(30), ago(2)])).toBe(false);
    expect(toGo([ago(1, 'customs')])).toBe(false);
    // A label, a notice or information received leaves it where it was.
    expect(toGo([ago(72, 'registered'), ago(48, 'pending')])).toBe(true);
    // Placed again, it is measured from there.
    expect(toGo([ago(30), { ...scan(city('Leipzig', 'DE', 12.37, 51.34)), at: new Date().toISOString() }])).toBe(true);
  });

  it('names a facility in full, where the card names its town', () => {
    const centre: Place = { ...city('Zürich', 'CH', 8.4695, 47.3959), site: 'Zürich-Mülligen' };
    sheet(buildRoute([scan(centre), scan(bern)]), 'in_transit');
    expect(screen.getByRole('dialog', { name: 'Map of the journey from Zürich-Mülligen to Bern' })).toBeInTheDocument();
    expect(screen.getByText('From').nextElementSibling).toHaveTextContent('Zürich-Mülligen');
  });

  it('says delivered, or last seen when the newest scan has no place', () => {
    const route = buildRoute([scan(tokyo), scan(bern)]);
    const view = sheet(route, 'delivered');
    expect(screen.getByText('Delivered').nextElementSibling).toHaveTextContent('Bern');
    // A finished journey states its length, not a distance so far.
    expect(screen.getByText(formatKm(route.km, 'en-CH'))).toBeInTheDocument();
    expect(screen.queryByText(/so far/)).not.toBeInTheDocument();
    view.unmount();
    const returned = sheet(buildRoute([scan(tokyo)], countryPlace('CH', 'Switzerland', [7.46, 46.72])), 'returned');
    expect(screen.queryByText(/to go/)).not.toBeInTheDocument();
    returned.unmount();
    const unplaced = sheet(buildRoute([scan(tokyo), scan(bern), scan()]));
    expect(screen.getByText('Last seen').nextElementSibling).toHaveTextContent('Bern');
    unplaced.unmount();
    // A delivery somewhere the map can't place isn't a delivery at the last stop it can.
    const elsewhere = sheet(buildRoute([scan(tokyo), scan(bern, 'out_for_delivery'), scan(undefined, 'delivered')]), 'delivered');
    expect(screen.queryByText('Delivered')).not.toBeInTheDocument();
    expect(screen.queryByText('Now')).not.toBeInTheDocument();
    expect(screen.getByText('Last seen').nextElementSibling).toHaveTextContent('Bern');
    elsewhere.unmount();
    // A delivery placed in Bern stays there when a later copy of it has no place.
    const copied = sheet(buildRoute([scan(tokyo), scan(bern, 'delivered'), scan(undefined, 'delivered')]), 'delivered');
    expect(screen.getByText('Delivered').nextElementSibling).toHaveTextContent('Bern');
    copied.unmount();
    const switzerland = countryPlace('CH', 'Switzerland', [7.46, 46.72]);
    // A delivery with no place, after a hub in the country the parcel was going to: it was delivered in that country, not at the hub.
    const hub: Place = { ...city('Zürich', 'CH', 8.4695, 47.3959), site: 'Zürich-Mülligen' };
    const home = sheet(buildRoute([scan(tokyo), scan(hub), scan(undefined, 'delivered')], switzerland), 'delivered');
    expect(screen.getByText('Delivered').nextElementSibling).toHaveTextContent('Switzerland');
    expect(screen.queryByText('Zürich-Mülligen')).not.toBeInTheDocument();
    home.unmount();
    // Out for delivery from Bern is no delivery in Bern.
    const round = sheet(buildRoute([scan(tokyo), scan(bern, 'out_for_delivery'), scan(undefined, 'delivered')], switzerland), 'delivered');
    expect(screen.getByText('Delivered').nextElementSibling).toHaveTextContent('Switzerland');
    round.unmount();
    // The last stop is in another country: the parcel was delivered in the one it was going to.
    sheet(buildRoute([scan(tokyo), scan(undefined, 'delivered')], switzerland), 'delivered');
    expect(screen.getByText('Delivered').nextElementSibling).toHaveTextContent('Switzerland');
  });

  it('shows a single place on its own', () => {
    sheet(buildRoute([scan(bern)]));
    expect(screen.getByRole('dialog', { name: 'Map showing Bern' })).toBeInTheDocument();
    expect(screen.queryByText('From')).not.toBeInTheDocument();
    expect(screen.getByText('Now').nextElementSibling).toHaveTextContent('Bern');
  });

  it('shows nothing to summarise before any scan has a place', () => {
    sheet(buildRoute([]));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByText('Now')).not.toBeInTheDocument();
  });
});
