import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TrackingEvent } from '../types';
import { deviceAlert, turnOnAlert } from './alerts';
import { alertParcels, alertsForAll, ALERTS_FOR_ALL_STORAGE_KEY, forgetAlertTries, setAlertsForAll } from './alertsForAll';
import { forgetAllLinkNotes, linkNote, noteLink } from './deviceNotes';
import type { RecentParcel } from './recents';

vi.mock('./alerts', async () => {
  const { linkNote } = await import('./deviceNotes');
  return { alertSupport: vi.fn(() => 'ready'), turnOnAlert: vi.fn(async () => undefined), deviceAlert: vi.fn(async (id: string) => linkNote(id).alert ?? null) };
});

const ALERTS = { available: true, vapidPublicKey: 'BEl6demo' };

function recent(id: string, stage: TrackingEvent['stage'] = 'in_transit'): RecentParcel {
  const event: TrackingEvent = { id: `${id}-1`, parcelId: id, stage, description: '', occurredAt: '2026-11-18T10:00:00.000Z' };
  return { id, key: `key-${id}`, name: null, snapshot: { link: { alerts: ALERTS }, parcel: { events: [event] } } } as unknown as RecentParcel;
}

describe('alerts for every parcel', () => {
  beforeEach(() => { vi.stubGlobal('Notification', { permission: 'granted' }); });
  afterEach(() => {
    setAlertsForAll(null);
    forgetAllLinkNotes();
    forgetAlertTries();
    vi.mocked(turnOnAlert).mockClear();
    vi.mocked(deviceAlert).mockClear();
    vi.unstubAllGlobals();
  });

  it('is this browser’s choice, with what the alerts announce', () => {
    expect(alertsForAll()).toBeNull();
    setAlertsForAll('delivery');
    expect(window.localStorage.getItem(ALERTS_FOR_ALL_STORAGE_KEY)).toBe('delivery');
    expect(alertsForAll()).toBe('delivery');
    window.localStorage.setItem(ALERTS_FOR_ALL_STORAGE_KEY, 'everything');
    expect(alertsForAll()).toBe('delivery');
  });

  it('turns alerts on for the parcels still on their way, passing over one turned off, one already on, one no longer updated and one archived', async () => {
    noteLink('MutedParcAB2', { muted: true });
    noteLink('BeepParcAB23', { alert: { preset: 'all', endpoint: 'https://push.example/1' } });
    const frozen = { ...recent('FrozParcAB23'), frozen: '2026-11-18T10:00:00.000Z' };
    const archived = { ...recent('ArchParcAB23'), archivedAt: '2026-11-18T10:00:00.000Z' };
    const parcels = [recent('WayParcAB234'), recent('MutedParcAB2'), recent('BeepParcAB23'), recent('DoneParcAB23', 'delivered'), frozen, archived];
    await alertParcels(parcels, 'fr');
    expect(turnOnAlert).not.toHaveBeenCalled();

    setAlertsForAll('important');
    await alertParcels(parcels, 'fr');
    expect(turnOnAlert).toHaveBeenCalledTimes(1);
    expect(turnOnAlert).toHaveBeenCalledWith({ linkId: 'WayParcAB234', key: 'key-WayParcAB234', alerts: ALERTS, preset: 'important', locale: 'fr' });
    // A parcel is tried once a page, whatever the server answered.
    await alertParcels(parcels, 'fr');
    expect(turnOnAlert).toHaveBeenCalledTimes(1);
    expect(deviceAlert).toHaveBeenCalledExactlyOnceWith('BeepParcAB23');
  });

  it('turns alerts on for a held or followed return and a delivery still unconfirmed, as the server takes them', async () => {
    const later = new Date(Date.now() + 3_600_000).toISOString();
    const earlier = new Date(Date.now() - 3_600_000).toISOString();
    const withParcel = (parcel: RecentParcel, extra: Record<string, unknown>) =>
      ({ ...parcel, snapshot: { ...parcel.snapshot, parcel: { ...parcel.snapshot.parcel, ...extra } } }) as RecentParcel;
    const parcels = [
      withParcel(recent('HeldParcAB23', 'returned'), { returnHeld: true }),
      withParcel(recent('BackParcAB23', 'returned'), { returnFollowedUntil: later }),
      withParcel(recent('SaidParcAB23', 'delivered'), { unconfirmedDeliveryUntil: later }),
      withParcel(recent('PastParcAB23', 'delivered'), { unconfirmedDeliveryUntil: earlier }),
      withParcel(recent('GoneParcAB23', 'returned'), { returnFollowedUntil: earlier }),
    ];
    setAlertsForAll('all');
    await alertParcels(parcels, 'en');
    expect(vi.mocked(turnOnAlert).mock.calls.map(([request]) => request.linkId)).toEqual(['HeldParcAB23', 'BackParcAB23', 'SaidParcAB23']);
  });

  it('turns an alert the server ended on again, with what it announced', async () => {
    const ended = recent('BeepParcAB23');
    noteLink(ended.id, { alert: { preset: 'delivery', endpoint: 'https://push.example/1' } });
    vi.mocked(deviceAlert).mockImplementationOnce(async (id) => { noteLink(id, { alert: null }); return null; });
    setAlertsForAll('all');
    await alertParcels([ended], 'de');
    expect(linkNote(ended.id).alert).toBeUndefined();
    expect(turnOnAlert).toHaveBeenCalledExactlyOnceWith({ linkId: ended.id, key: ended.key, alerts: ALERTS, preset: 'delivery', locale: 'de' });
  });

  it('asks the browser nothing: without its yes, no parcel is turned on', async () => {
    vi.stubGlobal('Notification', { permission: 'default' });
    setAlertsForAll('all');
    await alertParcels([recent('WayParcAB234')], 'en');
    expect(turnOnAlert).not.toHaveBeenCalled();
  });
});
