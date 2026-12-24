import en from '../../shared/locales/en.json';
import frMessages from '../../shared/locales/fr.json';
import { describe, expect, it } from 'vitest';
import type { ParcelWithEvents, SyncStatus } from '../types';
// The catalog names every carrier, as on any screen (carrierAnswers.ts).
import './carriers';
import { attentionLabel, parcelDeliveryEstimate, localizedParcelCompletionDate, parcelDisplayStatus, parcelDisplayStatusKey, parcelPassedEstimate, parcelRoundOver, parcelStatusLabel, roundOverDay, unfoundForAWeek, writtenAheadOnly } from './parcelStatus';
import { parcelAttention } from './parcelPriority';
import { translateMessage } from './messages';

function parcel(syncStatus: SyncStatus, stage: 'pending' | 'in_transit' | 'returned' = 'pending'): ParcelWithEvents {
  return {
    id: 'package-1',
    trackingNumber: '993412345699999980',
    label: 'Coffee',
    carrier: 'swiss-post',
    createdAt: '2026-07-16T10:00:00Z',
    syncStatus,
    events: [
      {
        id: 'event-1',
        parcelId: 'package-1',
        stage,
        description: 'Tracking added',
        occurredAt: '2026-07-16T10:00:00Z',
      },
    ],
  };
}

describe('parcelDisplayStatus', () => {
  it('shows the initial lookup separately from carrier announcement', () => {
    expect(parcelDisplayStatus(parcel('pending'))).toEqual({
      label: "Checking for updates",
      tone: 'ok',
      syncing: true,
    });
    expect(parcelDisplayStatus(parcel('syncing')).label).toBe("Checking for updates");
    expect(parcelDisplayStatus(parcel('waiting')).label).toBe("Waiting for the carrier");
  });

  it('makes first-sync failures and unsupported carriers explicit', () => {
    expect(parcelDisplayStatus({ ...parcel('error'), syncError: 'carrier:several_parcels' }).label).toBe("Update unavailable");
    expect(parcelDisplayStatus(parcel('unsupported')).label).toBe("Check tracking website");
  });

  it('names the carrier a parcel with no scans waits for, which has not listed it yet or could not be reached', () => {
    const t = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('en', key, values, en);
    for (const unreached of [parcel('waiting'), parcel('error'), { ...parcel('error'), syncError: 'carrier:transport' }]) {
      expect(parcelDisplayStatusKey(unreached)).toBe('status.waitingFor');
      expect(parcelStatusLabel(unreached, t)).toBe('Waiting for Swiss Post');
      expect(parcelDisplayStatus(unreached)).toEqual({ label: 'Waiting for the carrier', tone: 'ok', syncing: false });
      // Not a missed update.
      if (unreached.syncStatus === 'error') expect(parcelAttention(unreached)).toBeNull();
    }
    // What only its owner can fix, or a postal service not named yet, keeps its words.
    expect(parcelDisplayStatusKey({ ...parcel('error'), syncError: 'carrier:input_required' })).toBe('status.failed');
    expect(parcelAttention({ ...parcel('error'), syncError: 'carrier:input_required' })).toBe('sync_error');
    expect(parcelDisplayStatusKey({ ...parcel('waiting'), carrier: 'intl-post' })).toBe('status.unannounced');
    // Its first scan says more.
    expect(parcelDisplayStatusKey({ ...parcel('error', 'in_transit'), syncError: 'carrier:transport' })).toBe('stage.in_transit');
  });

  it('says a provider did not find the parcel with the postcode its owner gave, rather than asking for one', () => {
    for (const carrier of ['swiss-post', 'unknown'] as const) {
      const asked = { ...parcel('waiting'), carrier, dpdPostcode: '75011', providerInputNeeded: { provider: 'ParcelsApp', field: 'dpdPostcode' as const } };
      expect(parcelDisplayStatusKey(asked)).toBe('status.inputNeeded');
      expect(parcelDisplayStatus(asked)).toEqual({ label: en['status.inputNeeded'], tone: 'warn', syncing: false });
      const refused = { ...asked, providerInputNeeded: { ...asked.providerInputNeeded, refusedPostcode: '75011' } };
      expect(parcelDisplayStatusKey(refused)).toBe('status.postcodeRefused');
      expect(parcelDisplayStatus(refused)).toEqual({ label: en['status.postcodeRefused'], tone: 'warn', syncing: false });
      // Its first scan says more.
      expect(parcelDisplayStatusKey({ ...refused, events: parcel('waiting', 'in_transit').events })).toBe('stage.in_transit');
    }
  });

  it('says its own carrier did not find the parcel with the postcode its owner gave, rather than waiting for it', () => {
    const waiting = { ...parcel('waiting'), carrier: 'spring-gds' as const, trackingNumber: '3SABCD826405193', dpdPostcode: '1234 AB' };
    expect(parcelDisplayStatusKey(waiting)).toBe('status.waitingFor');
    for (const refused of [{ ...waiting, postcodeRefused: true }, { ...waiting, postcodeRefused: true, syncStatus: 'error' as const, syncError: 'carrier:transport' },
      { ...waiting, postcodeRefused: true, syncStatus: 'error' as const, syncError: 'carrier:input_required' }]) {
      expect(parcelDisplayStatusKey(refused)).toBe('status.postcodeRefused');
      expect(parcelDisplayStatus(refused)).toEqual({ label: en['status.postcodeRefused'], tone: 'warn', syncing: false });
      // Its first scan says more; a check under way says so.
      expect(parcelDisplayStatusKey({ ...refused, events: parcel('waiting', 'in_transit').events })).toBe('stage.in_transit');
      expect(parcelDisplayStatusKey({ ...refused, syncStatus: 'syncing' })).toBe('status.syncing');
    }
    // Without a postcode stored there is none to check.
    expect(parcelDisplayStatusKey({ ...waiting, dpdPostcode: undefined, postcodeRefused: true })).toBe('status.waitingFor');
  });

  it('says its own carrier did not find the parcel with the phone digits its owner gave', () => {
    const waiting = { ...parcel('error'), syncError: 'carrier:input_required', carrier: 'j-and-t-cn' as const, trackingNumber: 'JT0805136742918', phoneDigits: '0123' };
    expect(parcelDisplayStatusKey(waiting)).toBe('status.failed');
    const refused = { ...waiting, phoneDigitsRefused: true };
    expect(parcelDisplayStatusKey(refused)).toBe('status.phoneDigitsRefused');
    expect(parcelDisplayStatus(refused)).toEqual({ label: en['status.phoneDigitsRefused'], tone: 'warn', syncing: false });
    // Its first scan says more; a check under way says so; without digits stored there are none to check.
    expect(parcelDisplayStatusKey({ ...refused, events: parcel('waiting', 'in_transit').events })).toBe('stage.in_transit');
    expect(parcelDisplayStatusKey({ ...refused, syncStatus: 'syncing' })).toBe('status.syncing');
    expect(parcelDisplayStatusKey({ ...refused, phoneDigits: undefined })).toBe('status.failed');
  });

  it.each(['carrier:refused_number', 'carrier:placeholder_number', 'carrier:number_unknown', 'carrier:tracking_withheld'])('asks to check a number no carrier will answer for (%s)', (syncError) => {
    for (const carrier of ['swiss-post', 'unknown'] as const) {
      const refused = { ...parcel('error'), carrier, syncError };
      expect(parcelDisplayStatusKey(refused)).toBe('status.checkNumber');
      expect(en[parcelDisplayStatusKey(refused)]).toBe(parcelDisplayStatus(refused).label);
    }
    // Scans already shown keep their stage.
    expect(parcelDisplayStatusKey({ ...parcel('error', 'in_transit'), syncError })).toBe('stage.in_transit');
  });

  it('checks universal-backed carriers automatically before their first result', () => {
    for (const carrier of ['fedex', 'asendia'] as const) {
      const saved = { ...parcel('pending'), carrier };
      expect(parcelDisplayStatus(saved)).toEqual({
        label: "Checking for updates", tone: 'ok', syncing: true,
      });
      expect(parcelDisplayStatusKey(saved)).toBe('status.syncing');
      saved.events[0].stage = 'in_transit';
      expect(parcelDisplayStatusKey(saved)).toBe('stage.in_transit');
    }
  });

  it('checks unidentified carriers automatically', () => {
    for (const carrier of ['unknown', 'intl-post'] as const) {
      expect(parcelDisplayStatusKey({ ...parcel('pending'), carrier })).toBe('status.syncing');
    }
  });

  it('names no carrier for a number none has answered for, even one that points to a carrier', () => {
    const t = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('en', key, values, en);
    const likely: ParcelWithEvents = { ...parcel('waiting'), carrier: 'unknown', trackingNumber: '06080000000002',
      likelyCarrier: { carrier: 'dpd', since: '2026-07-16T10:00:00Z' } };
    expect(parcelStatusLabel(likely, t)).toBe('No tracking history yet');
    // Filed under the carrier that answered, the parcel waits for it.
    expect(parcelStatusLabel({ ...likely, carrier: 'seur' }, t)).toBe('Waiting for SEUR');
  });

  it('asks to check a number no carrier was found for in a week', () => {
    const now = Date.parse('2026-07-20T10:00:00Z');
    const added = (createdAt: string, values: Partial<ParcelWithEvents> = {}): ParcelWithEvents =>
      ({ ...parcel('waiting'), carrier: 'unknown', createdAt, ...values });
    expect(unfoundForAWeek(added('2026-07-13T10:00:00Z'), now)).toBe(true);
    expect(unfoundForAWeek(added('2026-07-13T10:00:01Z'), now)).toBe(false);
    expect(unfoundForAWeek(added('2026-07-01T10:00:00Z', { carrier: 'seur' }), now)).toBe(false);
    expect(unfoundForAWeek({ ...parcel('waiting', 'in_transit'), carrier: 'unknown', createdAt: '2026-07-01T10:00:00Z' }, now)).toBe(false);
  });

  it('keeps a real carrier stage visible during later sync attempts or errors', () => {
    expect(parcelDisplayStatus(parcel('syncing', 'in_transit')).label).toBe('In transit');
    expect(parcelDisplayStatus(parcel('error', 'in_transit')).label).toBe('In transit');
  });

  it('keeps an older carrier event visible when tracking was added later', () => {
    const tracked = parcel('waiting');
    tracked.events.unshift({
      id: 'event-carrier',
      parcelId: tracked.id,
      stage: 'in_transit',
      description: 'In transit',
      occurredAt: '2026-07-15T10:00:00Z',
    });

    expect(parcelDisplayStatus(tracked).label).toBe('In transit');
  });

  it('folds a final event date into one concise status line', () => {
    const delivered = parcel('ok', 'in_transit');
    delivered.events[0].stage = 'delivered';
    // Noon on 16 July where the test runs: the 16th in every zone.
    delivered.events[0].occurredAt = new Date(2026, 6, 16, 12).toISOString();
    expect(localizedParcelCompletionDate(delivered, 'de-CH', (key) => en[key], new Date(2026, 8, 9).getTime())).toBe('Do 16. Juli');
  });
});

describe('useful delivery estimates', () => {
  const now = new Date(2026, 8, 7, 12).getTime();
  it.each(['delivered', 'returned', 'failed_attempt', 'ready_for_pickup', 'exception'] as const)('hides estimates after %s', (stage) => {
    const saved = parcel('ok');
    saved.events[0].stage = stage;
    saved.expectedDelivery = '2026-09-07';
    expect(parcelDeliveryEstimate(saved, now)).toBeNull();
  });
  it('hides the estimate while a returned parcel is carried back', () => {
    const saved = parcel('ok', 'in_transit');
    saved.events[0].stage = 'returned';
    saved.events.push({ id: 'event-2', parcelId: 'package-1', stage: 'in_transit', description: 'Processed', occurredAt: '2026-07-17T10:00:00Z' });
    saved.expectedDelivery = '2026-09-08';
    expect(parcelDeliveryEstimate(saved, now)).toBeNull();
    expect(parcelDisplayStatus(saved).label).toBe(en['stage.returned']);
  });
  it('keeps only today\'s hours while out for delivery, and hides stale estimates', () => {
    const saved = parcel('ok');
    saved.events[0].stage = 'out_for_delivery';
    saved.expectedDelivery = '2026-09-07 14:00–16:00';
    expect(parcelDeliveryEstimate(saved, now)).toBe(saved.expectedDelivery);
    saved.expectedDeliveryFrom = new Date(2026, 8, 7, 14).toISOString();
    saved.expectedDelivery = new Date(2026, 8, 7, 16).toISOString();
    expect(parcelDeliveryEstimate(saved, now)).toBe(saved.expectedDelivery);
    // Out for delivery says today already: a day, or the last day of a window, would only repeat or contradict it.
    for (const [from, to] of [
      [undefined, '2026-09-07'], [undefined, '2026-09-08'], [undefined, '2026-09-08 09:00–12:00'],
      ['2026-09-06', '2026-09-08'], ['2026-09-06', new Date(2026, 8, 7, 18).toISOString()],
    ]) {
      saved.expectedDeliveryFrom = from;
      saved.expectedDelivery = to;
      expect(parcelDeliveryEstimate(saved, now)).toBeNull();
    }
    saved.expectedDeliveryFrom = undefined;
    saved.events[0].stage = 'in_transit';
    saved.expectedDelivery = '2026-09-07';
    expect(parcelDeliveryEstimate(saved, now)).toBe(saved.expectedDelivery);
    for (const value of ['2026-09-06', 'invalid']) {
      saved.expectedDelivery = value;
      expect(parcelDeliveryEstimate(saved, now)).toBeNull();
    }
  });
});

describe('an expected day that passed', () => {
  const now = new Date(2026, 10, 20, 12).getTime();
  it('is the day the server names, once it has passed on this device too', () => {
    const saved = parcel('ok', 'in_transit');
    expect(parcelPassedEstimate(saved, now)).toBeNull();
    saved.expectedDeliveryPassed = '2026-11-17';
    expect(parcelPassedEstimate(saved, now)).toEqual(new Date(2026, 10, 17));
    // Served by a clock that runs ahead of this device's: the day is still today here.
    saved.expectedDeliveryPassed = '2026-11-20';
    expect(parcelPassedEstimate(saved, now)).toBeNull();
    saved.expectedDeliveryPassed = 'invalid';
    expect(parcelPassedEstimate(saved, now)).toBeNull();
  });
  it('is said for a week after the day, even on a copy the device kept that no check updates', () => {
    const saved = { ...parcel('ok', 'in_transit'), expectedDeliveryPassed: '2026-11-13' };
    expect(parcelPassedEstimate(saved, now)).toEqual(new Date(2026, 10, 13));
    saved.expectedDeliveryPassed = '2026-11-12';
    expect(parcelPassedEstimate(saved, now)).toBeNull();
  });
  it('gives way to an estimate the page shows, and goes once the parcel is archived', () => {
    const saved = { ...parcel('ok', 'in_transit'), expectedDeliveryPassed: '2026-11-17' };
    expect(parcelPassedEstimate({ ...saved, expectedDelivery: '2026-11-23' }, now)).toBeNull();
    expect(parcelPassedEstimate({ ...saved, archivedAt: '2026-11-19T10:00:00Z' }, now)).toBeNull();
  });
});

describe('relative completion dates', () => {
  it.each(['delivered', 'returned'] as const)('uses nearby day labels for %s without a time', (stage) => {
    const saved = parcel('ok');
    saved.events[0].stage = stage;
    const now = new Date(2026, 8, 9, 12).getTime();
    for (const [day, expected] of [[8, 'yesterday'], [9, 'today'], [10, 'tomorrow'], [12, 'Sat 12 Sep']] as const) {
      saved.events[0].occurredAt = new Date(2026, 8, day, 23, 55).toISOString();
      expect(localizedParcelCompletionDate(saved, 'en-CH', (key) => en[key], now)).toBe(expected);
    }
    saved.events[0].occurredAt = 'invalid';
    expect(localizedParcelCompletionDate(saved, 'en-CH', (key) => en[key], now)).toBeNull();
  });

  it('dates a completion the carrier dated by its day alone by that day', () => {
    const saved = parcel('ok');
    saved.events[0] = { ...saved.events[0], stage: 'delivered', occurredAt: new Date(2026, 8, 8, 23).toISOString(), day: '2026-09-09' };
    expect(localizedParcelCompletionDate(saved, 'en-CH', (key) => en[key], new Date(2026, 8, 9, 12).getTime())).toBe('today');
  });

  it('does not show completion dates for active parcels', () => {
    expect(localizedParcelCompletionDate(parcel('ok', 'in_transit'), 'en-CH', (key) => en[key])).toBeNull();
  });
});

describe('a delivery round that is over', () => {
  const t = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('en', key, values, en);
  const fr = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('fr', key, values, frMessages);
  // Out for delivery on Fri 4 Dec at 08:42 in Zürich; the round ends at that day's midnight there.
  function onRound(): ParcelWithEvents {
    return {
      ...parcel('ok'),
      deliveryRoundEndsAt: '2026-12-04T23:00:00Z',
      events: [{ id: 'event-ofd', parcelId: 'package-1', stage: 'out_for_delivery', description: 'Out for delivery', occurredAt: '2026-12-04T07:42:00Z' }],
    };
  }
  const during = Date.parse('2026-12-04T15:00:00Z');
  const nextMorning = Date.parse('2026-12-05T08:00:00Z');
  const later = Date.parse('2026-12-09T08:00:00Z');

  it('names the round\'s day once it is over, with the stalled flag, and says nothing new while it lasts', () => {
    expect(roundOverDay(onRound(), during)).toBeNull();
    expect(parcelRoundOver(onRound(), during)).toBe(false);
    expect(parcelStatusLabel(onRound(), t, 'en', 'en-GB', during)).toBe('Out for delivery');
    expect(parcelAttention(onRound(), during)).toBeNull();

    expect(parcelRoundOver(onRound(), nextMorning)).toBe(true);
    expect(parcelStatusLabel(onRound(), t, 'en', 'en-GB', nextMorning)).toBe('Out for delivery yesterday');
    expect(parcelStatusLabel(onRound(), t, 'en', 'en-GB', later)).toBe('Out for delivery on Fri 4 Dec');
    expect(parcelStatusLabel(onRound(), fr, 'fr', 'fr-FR', later)).toMatch(/^Parti en livraison le ven\.? 4 déc/);
    expect(parcelAttention(onRound(), later)).toBe('stalled');
    expect(attentionLabel('stalled', onRound(), t, 'en-GB', later)).toBe('No delivery recorded yet');
  });

  it('keeps the bare status where no language is given, and for a scan after the round', () => {
    expect(parcelStatusLabel(onRound(), t, 'en', undefined, later)).toBe('Out for delivery');
    const delivered = onRound();
    delivered.events = [...delivered.events, { id: 'event-done', parcelId: 'package-1', stage: 'delivered', description: 'Delivered', occurredAt: '2026-12-05T09:00:00Z' }];
    expect(roundOverDay(delivered, later)).toBeNull();
    expect(parcelStatusLabel(delivered, t, 'en', 'en-GB', later)).toBe('Delivered');
  });

  it('waits without the round\'s end from the server', () => {
    const unknown = { ...onRound(), deliveryRoundEndsAt: undefined };
    expect(roundOverDay(unknown, later)).toBeNull();
    expect(parcelStatusLabel(unknown, t, 'en', 'en-GB', later)).toBe('Out for delivery');
  });
});

describe('a parcel gone quiet', () => {
  it('names the day of the notice its carrier dated after the scan', () => {
    const t = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('en', key, values, en);
    const now = Date.parse('2026-12-11T08:00:00Z');
    const scan = { ...parcel('ok', 'in_transit').events[0]!, occurredAt: '2026-11-19T12:00:00Z' };
    const quiet: ParcelWithEvents = { ...parcel('ok', 'in_transit'), events: [scan] };
    expect(attentionLabel('stalled', quiet, t, 'en-GB', now)).toBe('No tracking update since Thu 19 Nov');
    const told = { ...quiet, latestNotice: 'event-2', events: [scan, { ...scan, id: 'event-2', occurredAt: '2026-11-23T12:00:00Z', relayOf: scan.id }] };
    expect(attentionLabel('stalled', told, t, 'en-GB', now)).toBe('No tracking update since Mon 23 Nov');
  });
});

describe('a timeline its carrier wrote in advance', () => {
  const t = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('en', key, values, en);
  const now = Date.parse('2026-12-11T08:00:00Z');
  // Yusuda's order entry on Thu 19 Nov, its whole script written ahead behind it.
  function scripted(stage: 'registered' | 'in_transit' = 'registered'): ParcelWithEvents {
    return {
      ...parcel('ok'), carrier: 'yusuda', writtenAheadBy: 'yusuda', createdAt: '2026-11-19T06:00:00Z',
      events: [{ id: 'event-entry', parcelId: 'package-1', stage, description: 'Order information received', occurredAt: '2026-11-19T06:36:00Z' }],
    };
  }

  it('says the carrier posts a pre-written timeline in place of the flag, with nothing past the registration', () => {
    expect(writtenAheadOnly(scripted())).toBe(true);
    expect(parcelAttention(scripted(), now)).toBe('stalled');
    expect(attentionLabel('stalled', scripted(), t, 'en-GB', now)).toBe('Yusuda posts a pre-written timeline, not real scans');
    // Waiting for its registration, it says the same.
    const waiting = { ...scripted(), events: [], syncStatus: 'waiting' as const };
    expect(writtenAheadOnly(waiting)).toBe(true);
    expect(attentionLabel('not_announced', waiting, t, 'en-GB', now)).toBe('Yusuda posts a pre-written timeline, not real scans');
  });

  it('says nothing once a scan takes the parcel further, once archived, or for another carrier', () => {
    expect(writtenAheadOnly(scripted('in_transit'))).toBe(false);
    expect(attentionLabel('stalled', scripted('in_transit'), t, 'en-GB', now)).toBe('No tracking update since Thu 19 Nov');
    expect(writtenAheadOnly({ ...scripted(), archivedAt: '2026-12-10T08:00:00Z' })).toBe(false);
    expect(writtenAheadOnly({ ...scripted(), writtenAheadBy: undefined })).toBe(false);
  });
});

describe('a return in progress', () => {
  const back = (stage: 'in_transit' = 'in_transit'): ParcelWithEvents => ({ ...parcel('ok', stage), returnScan: 'event-1', expectedDelivery: '2026-07-20' });
  const t = (key: Parameters<typeof translateMessage>[1], values?: Record<string, string | number>) => translateMessage('en', key, values, en);

  it('is the parcel\'s status in place of its stage, and needs no expected day', () => {
    expect(parcelDisplayStatus(back())).toEqual({ label: 'Return in progress', tone: 'warn', syncing: false });
    expect(parcelStatusLabel(back(), t)).toBe('Return in progress');
    expect(attentionLabel('returning', back(), t, 'en-GB')).toBe('Return in progress');
    const now = Date.parse('2026-07-18T10:00:00Z');
    expect(parcelDeliveryEstimate(back(), now)).toBeNull();
    expect(parcelDeliveryEstimate({ ...back(), returnScan: undefined }, now)).toBe('2026-07-20');
  });

  it('reads "Sent back" where its carrier never says when the sender has it, then and at the end', () => {
    for (const sent of [{ ...back(), sentBack: true }, { ...parcel('ok', 'returned'), sentBack: true }]) {
      expect(parcelDisplayStatus(sent)).toEqual({ label: 'Sent back', tone: 'warn', syncing: false });
      expect(parcelStatusLabel(sent, t)).toBe('Sent back');
    }
    expect(attentionLabel('returning', { ...back(), sentBack: true }, t, 'en-GB')).toBe('Sent back');
    expect(parcelStatusLabel({ ...parcel('ok', 'in_transit'), sentBack: true }, t)).toBe('In transit');
  });
});
