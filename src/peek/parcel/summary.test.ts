import { describe, expect, it } from 'vitest';
import { translate } from '../../i18n';
import de from '../../../shared/locales/de.json';
import zh from '../../../shared/locales/zh.json';
import type { Translate } from '../../lib/messages';
import { testParcel } from '../../test/parcelLinks';
import type { ParcelWithEvents, Stage } from '../../types';
import {
  capitalized,
  forgetDate,
  giftArrival,
  giftDelivered,
  giftPreviewText,
  journeyEndedBefore,
  momentLabel,
  parcelDetail,
  parcelFlag,
  parcelFreshness,
  parcelPreviewText,
  parcelTabTitle,
  previousEstimateLine,
} from './summary';

// Local time, so the day and the hour read the same wherever the tests run.
const NOW = new Date(2026, 9, 2, 12, 0).getTime();
const at = (day: number, hour: number, minute = 0) => new Date(2026, 9, day, hour, minute).toISOString();
const t: Translate = (key, variables) => translate('en', key, variables);
const wording = { t, languageTag: 'en-CH', now: NOW };
const german = { t: ((key, variables) => translate('de', key, variables, de)) as Translate, languageTag: 'de-CH', now: NOW };
const chinese = { t: ((key, variables) => translate('zh', key, variables, zh)) as Translate, languageTag: 'zh-CN', now: NOW };

function parcel(stages: [Stage, string][], overrides: Partial<ParcelWithEvents> = {}): ParcelWithEvents {
  return {
    ...testParcel(overrides),
    events: stages.map(([stage, occurredAt], index) => ({ id: `e${index}`, parcelId: 'parcel-1', stage, description: `Scan ${index}`, occurredAt })),
  };
}
const moving = (overrides: Partial<ParcelWithEvents> = {}) => parcel([['registered', at(1, 8)], ['in_transit', at(2, 9)]], overrides);

describe('what the card says under the headline', () => {
  it('writes a nearby estimate as it is said, and a later one after “Expected”', () => {
    expect(parcelDetail(moving({ expectedDelivery: '2026-10-02 13:00-17:00' }), wording)).toBe('Today, 13:00–17:00');
    expect(parcelDetail(moving({ expectedDelivery: '2026-10-03' }), wording)).toBe('Tomorrow');
    expect(parcelDetail(moving({ expectedDelivery: '2026-10-06' }), wording)).toBe('Expected: Tue 6 Oct');
    expect(parcelDetail(moving({ expectedDelivery: '2026-10-02 13:00-17:00' }), german)).toBe('Heute, 13:00–17:00');
    expect(parcelDetail(moving({ expectedDelivery: '2026-10-06' }), german)).toBe('Erwartet: Di 6. Okt');
    // A window of days that has begun reads by its last day; the parcel's page gives it whole.
    const window = moving({ expectedDeliveryFrom: '2026-10-02', expectedDelivery: '2026-10-06' });
    expect(parcelDetail(window, wording)).toBe('By Tue 6 Oct');
    expect(parcelDetail(window, german)).toBe('Bis Di 6. Okt');
    expect(parcelDetail(window, wording, true, true)).toBe('Today – Tue 6 Oct');
    expect(parcelDetail(moving({ expectedDeliveryFrom: '2026-10-05', expectedDelivery: '2026-10-06' }), wording)).toBe('Expected: Mon 5 Oct – Tue 6 Oct');
  });

  it('joins its lines as Chinese does, without the commas and full stops of other languages', () => {
    const today = moving({ expectedDelivery: '2026-10-02 13:00-17:00' });
    expect(parcelDetail(today, chinese)).toBe('今天 13:00–17:00');
    expect(parcelTabTitle({ parcel: today }, chinese)).toBe('运输中 · 13:00–17:00');
    expect(parcelPreviewText(today, 'DHL', chinese).description).toBe('今天 13:00–17:00。在 Peek 上跟踪它。');
    expect(parcelDetail(parcel([['delivered', at(1, 14, 12)]]), chinese)).toBe('昨天 14:12');
    expect(momentLabel(at(1, 14, 12), chinese)).toBe('昨天 14:12');
  });

  it('gives the carrier’s day while it has only the label as it gives any other', () => {
    const label = parcel([['registered', at(2, 9)]], { carrier: 'swiss-post', expectedDeliveryFrom: '2026-10-03', expectedDelivery: '2026-10-05' });
    expect(parcelDetail(label, wording, true, true)).toBe('Tomorrow – Mon 5 Oct');
    expect(parcelDetail(label, { ...german, locale: 'de' }, true, true)).toBe('Morgen – Mo 5. Okt');
    expect(parcelDetail(parcel([], { carrier: 'swiss-post', expectedDelivery: '2026-10-06' }), wording)).toBe('Expected: Tue 6 Oct');
    expect(parcelTabTitle({ parcel: label }, wording)).toBe('Label created · expected tomorrow – Mon 5 Oct');
  });

  it('says there is no date yet while the parcel travels without one, and nothing once it waits or failed', () => {
    expect(parcelDetail(moving(), wording)).toBe('No delivery date yet');
    // An estimate that has passed no longer helps.
    expect(parcelDetail(moving({ expectedDelivery: '2026-09-30' }), wording)).toBe('No delivery date yet');
    expect(parcelDetail(parcel([['ready_for_pickup', at(2, 9)]], { expectedDelivery: '2026-10-06' }), wording)).toBeNull();
    expect(parcelDetail(parcel([['exception', at(2, 9)]]), wording)).toBeNull();
    expect(parcelDetail(parcel([['pending', at(2, 9)]], { syncStatus: 'pending' }), wording)).toBeNull();
    expect(parcelDetail(parcel([]), wording)).toBeNull();
  });

  it('says until when a parcel can be collected while it waits, and nothing once that day has passed', () => {
    const waiting = (pickupDeadline: string) => parcel([['ready_for_pickup', at(1, 9)]], { pickupDeadline });
    expect(parcelDetail(waiting('2026-10-06'), wording)).toBe('Collect by Tue 6 Oct');
    expect(parcelDetail(waiting('2026-10-06'), { ...german, locale: 'de' })).toBe('Bis Di 6. Okt abholen');
    expect(parcelDetail(waiting('2026-10-03'), wording)).toBe('Collect by tomorrow');
    expect(parcelDetail(waiting('2026-10-02'), wording)).toBe('Last day to collect');
    expect(parcelDetail(waiting('2026-10-01'), wording)).toBeNull();
    expect(parcelDetail(parcel([['ready_for_pickup', at(1, 9)], ['delivered', at(2, 9, 12)]], { pickupDeadline: '2026-10-06' }), wording)).toBe('Today, 09:12');
  });

  it('says when a parcel arrived, with the hour only where the reader’s clock is known', () => {
    const delivered = parcel([['in_transit', at(1, 9)], ['delivered', at(2, 9, 12)]]);
    expect(parcelDetail(delivered, wording)).toBe('Today, 09:12');
    expect(parcelDetail(delivered, wording, false)).toBe('Today');
    expect(parcelDetail(parcel([['delivered', at(1, 14, 12)]]), { ...wording, now: NOW + 20 * 86_400_000 })).toBe('Thu 1 Oct, 14:12');
    expect(parcelDetail(parcel([['returned', at(1, 9)]]), wording)).toBe('Yesterday, 09:00');
    // While the carrier still scans it on its way back, the day it started.
    expect(parcelDetail(parcel([['returned', at(1, 9)]], { returnHeld: true }), wording)).toBe('On its way back since yesterday');
    expect(parcelDetail({ ...delivered, events: [{ ...delivered.events[1], occurredAt: 'not a date' }] }, wording)).toBeNull();
  });

  it('says since when a return is in progress, by the scan that started it, and flags nothing beside that status', () => {
    const back = parcel([['in_transit', at(1, 8)], ['exception', at(1, 9)], ['in_transit', at(2, 9)]], { returnScan: 'e1', expectedDelivery: '2026-10-02' });
    expect(parcelDetail(back, wording)).toBe('On its way back since yesterday');
    expect(parcelFlag(back, NOW)).toBeNull();
    expect(parcelTabTitle({ parcel: back }, wording)).toBe('Return in progress · Peek');
    expect(parcelTabTitle({ parcel: { ...back, sentBack: true } }, wording)).toBe('Sent back · Peek');
    expect(parcelPreviewText(back, 'DHL', wording)).toMatchObject({ title: 'Return in progress · DHL', detail: 'On its way back since yesterday' });
  });

  it('tells the estimate from before a change, and only while the new one still stands', () => {
    const changed = moving({ expectedDelivery: '2026-10-03' });
    expect(previousEstimateLine('2026-10-02 13:00-17:00', changed, wording)).toBe('Was: today, 13:00–17:00');
    expect(previousEstimateLine('2026-10-03', changed, wording)).toBeNull();
    expect(previousEstimateLine(null, changed, wording)).toBeNull();
    expect(previousEstimateLine('2026-10-02', parcel([['delivered', at(2, 9)]], { expectedDelivery: '2026-10-03' }), wording)).toBeNull();
  });

  it('flags what the deliveries list would, except a parcel waiting to be collected', () => {
    expect(parcelFlag(parcel([['ready_for_pickup', at(2, 9)]]), NOW)).toBeNull();
    expect(parcelFlag(parcel([['customs', at(2, 9)]]), NOW)).toBe('customs');
    expect(parcelFlag(parcel([['in_transit', at(1, 9)]]), NOW + 5 * 86_400_000)).toBe('stalled');
    expect(parcelFlag(moving({ syncStatus: 'error' }), NOW)).toBe('sync_error');
    expect(parcelFlag(moving(), NOW)).toBeNull();
    // A postcode its carrier needs is the headline: no first update is awaited, and none failed.
    const unscanned = { createdAt: at(1, 8), syncStatus: 'waiting' } as const;
    const later = NOW + 3 * 86_400_000;
    expect(parcelFlag(parcel([['pending', at(1, 8)]], unscanned), later)).toBe('not_announced');
    expect(parcelFlag(parcel([['pending', at(1, 8)]], { ...unscanned, needsDetail: 'postcode' }), later)).toBeNull();
    expect(parcelFlag(parcel([['pending', at(1, 8)]], { ...unscanned, syncStatus: 'error', needsDetail: 'phone_digits' }), later)).toBeNull();
  });

  it('knows when the journey ended a day ago', () => {
    expect(journeyEndedBefore(parcel([['delivered', at(2, 9)]]), NOW)).toBe(false);
    expect(journeyEndedBefore(parcel([['delivered', at(1, 11, 59)]]), NOW)).toBe(true);
    expect(journeyEndedBefore(parcel([['returned', at(1, 9)]]), NOW)).toBe(true);
    expect(journeyEndedBefore(parcel([['in_transit', at(1, 9)]]), NOW)).toBe(false);
    expect(journeyEndedBefore(parcel([]), NOW)).toBe(false);
  });

  it('writes the forget date as the app writes its dates', () => {
    expect(forgetDate(new Date(2026, 9, 30, 12).toISOString(), 'en-CH')).toBe('30 Oct');
    expect(forgetDate(new Date(2026, 9, 30, 12).toISOString(), 'de-CH')).toBe('30. Okt');
    expect(forgetDate(new Date(2026, 9, 30, 12).toISOString(), 'ru-RU')).toBe('30 окт');
    expect(forgetDate(new Date(2026, 9, 30, 12).toISOString(), 'zh-CN')).toBe('10月30日');
    expect(forgetDate(new Date(2026, 9, 1, 12).toISOString(), 'fr-CH')).toBe('1er oct');
    expect(forgetDate(null, 'en-CH')).toBeNull();
    expect(forgetDate('never', 'en-CH')).toBeNull();
  });

  it('places a moment for a reader, and capitalises in the reader’s language', () => {
    expect(momentLabel(at(2, 8, 12), wording)).toBe('08:12');
    expect(momentLabel(at(1, 8, 12), wording)).toBe('yesterday, 08:12');
    expect(momentLabel('', wording)).toBe('');
    expect(capitalized('état', 'fr-CH')).toBe('État');
    expect(capitalized('', 'en-CH')).toBe('');
  });
});

describe('how fresh a parcel is', () => {
  const base = { checking: false, offline: false, trouble: false, seenAt: null };

  it('says “updated” while the parcel moves', () => {
    expect(parcelFreshness({ ...base, parcel: moving({ lastSyncedAt: at(2, 11, 58) }) }, wording)).toEqual({
      kind: 'updated', label: 'Updated: 2 min ago', dot: true,
    });
    // Without a check time of the parcel's own, the device's last answer dates it.
    expect(parcelFreshness({ ...base, seenAt: at(2, 11), parcel: moving() }, wording).label).toBe('Updated: 1 h ago');
  });

  it('says “last checked” while there is nothing new to tell', () => {
    const quiet = [
      parcel([['registered', at(2, 9)]], { lastSyncedAt: at(2, 11, 55) }),
      parcel([['pending', at(2, 9)]], { lastSyncedAt: at(2, 11, 55), syncStatus: 'waiting' }),
      parcel([['in_transit', new Date(2026, 8, 26, 9).toISOString()]], { lastSyncedAt: at(2, 11, 55) }),
      // A generated track's moves, the newest an hour ago.
      { ...moving({ lastSyncedAt: at(2, 11, 55) }), events: [3, 2, 1, 0].map((step) => ({
        id: `move-${step}`, parcelId: 'parcel-1', stage: 'in_transit' as const, description: 'In transit', location: `Place ${step}`,
        occurredAt: new Date(NOW - 3_600_000 - step * 86_111_000).toISOString(),
      })) },
    ];
    for (const waiting of quiet) expect(parcelFreshness({ ...base, parcel: waiting }, wording)).toMatchObject({ kind: 'checked', label: 'Last checked: 5 min ago', dot: true });
  });

  it('dates the line by when the carrier last answered, not by a check no source answered', () => {
    expect(parcelFreshness({ ...base, parcel: moving({ lastSyncedAt: at(2, 11, 58), checkedAt: at(2, 9, 30) }) }, wording).label)
      .toBe('Updated: 2 h ago');
    expect(parcelFreshness({ ...base, trouble: true, parcel: moving({ lastSyncedAt: at(2, 11, 58), checkedAt: at(2, 9, 14) }) }, wording).label)
      .toBe('As of 09:14');
  });

  it('says “Live” until there is a check to date, “Offline” without a connection, and “As of” after a failure', () => {
    expect(parcelFreshness({ ...base, checking: true, parcel: moving({ lastSyncedAt: at(2, 11, 58) }) }, wording)).toMatchObject({ kind: 'live', label: 'Live' });
    expect(parcelFreshness({ ...base, parcel: moving() }, wording)).toMatchObject({ kind: 'live' });
    expect(parcelFreshness({ ...base, parcel: moving({ lastSyncedAt: 'never' }) }, wording)).toMatchObject({ kind: 'live' });
    expect(parcelFreshness({ ...base, offline: true, parcel: moving({ lastSyncedAt: at(2, 11, 58) }) }, wording)).toEqual({
      kind: 'offline', label: 'Offline', dot: true,
    });
    expect(parcelFreshness({ ...base, trouble: true, parcel: moving({ lastSyncedAt: at(2, 9, 14) }) }, wording)).toEqual({
      kind: 'stale', label: 'As of 09:14', dot: false,
    });
    expect(parcelFreshness({ ...base, parcel: moving({ lastSyncedAt: at(2, 9, 14), syncStatus: 'error' }) }, wording).kind).toBe('stale');
  });

  it('dates the end of the journey without a dot', () => {
    expect(parcelFreshness({ ...base, parcel: parcel([['delivered', at(2, 10)]], { lastSyncedAt: at(2, 11, 58) }) }, wording)).toEqual({
      kind: 'ended', label: '2 h ago', dot: false,
    });
  });
});

describe('a scan the carrier dated by its day alone', () => {
  // Its time only orders it: west of the carrier's zone, the start of its day is the evening before.
  const dayOnly = (stage: Stage): ParcelWithEvents => {
    const dated = parcel([['in_transit', at(1, 8)], [stage, at(1, 23)]], { lastSyncedAt: at(2, 11, 58) });
    return { ...dated, events: [dated.events[0], { ...dated.events[1], day: '2026-10-02' }] };
  };
  const base = { checking: false, offline: false, trouble: false, seenAt: null };

  it('says the day, never a time of it or how long ago the day began', () => {
    const delivered = dayOnly('delivered');
    expect(parcelDetail(delivered, wording)).toBe('Today');
    expect(parcelDetail(dayOnly('returned'), wording)).toBe('Today');
    expect(parcelDetail({ ...dayOnly('returned'), returnHeld: true }, wording)).toBe('On its way back since today');
    expect(momentLabel(delivered.events[1], wording)).toBe('today');
    expect(momentLabel(delivered.events[1], { ...wording, now: NOW + 86_400_000 })).toBe('yesterday');
    expect(parcelFreshness({ ...base, parcel: delivered }, wording)).toEqual({ kind: 'ended', label: 'Today', dot: false });
    expect(parcelTabTitle({ parcel: delivered }, wording)).toBe('Delivered · Peek');
    // A gift's card then gives the day itself.
    expect(giftDelivered(delivered, wording)).toBeNull();
  });
});

describe('the tab’s title and the link preview', () => {
  it('follows the parcel: the hours when it comes today, the app’s name when there is no estimate', () => {
    expect(parcelTabTitle({ parcel: moving({ expectedDelivery: '2026-10-02 13:00-17:00' }) }, wording)).toBe('In transit · 13:00–17:00');
    expect(parcelTabTitle({ parcel: moving({ expectedDelivery: '2026-10-03' }) }, wording)).toBe('In transit · expected tomorrow');
    expect(parcelTabTitle({ parcel: moving() }, wording)).toBe('In transit · Peek');
    expect(parcelTabTitle({ parcel: moving(), name: 'New sneakers' }, wording)).toBe('New sneakers · In transit · Peek');
  });

  it('counts the scans that landed in a background tab, and says a lookup is still finding its carrier', () => {
    expect(parcelTabTitle({ parcel: moving(), unseen: 1 }, wording)).toBe('(1) In transit · Peek');
    expect(parcelTabTitle({ parcel: moving(), unseen: 0 }, wording)).toBe('In transit · Peek');
    expect(parcelTabTitle({ parcel: parcel([['pending', at(2, 9)]]), checking: true }, wording)).toBe('Finding the carrier… · Peek');
    // A carrier's scans show while the first check still asks others: the tab says what the page says.
    expect(parcelTabTitle({ parcel: moving(), checking: true, unseen: 2 }, wording)).toBe('(2) In transit · Peek');
  });

  it('says when the parcel arrived today, and only that it arrived on a later day', () => {
    const delivered = parcel([['delivered', at(2, 9, 12)]]);
    expect(parcelTabTitle({ parcel: delivered }, wording)).toBe('Delivered at 09:12 · Peek');
    expect(parcelTabTitle({ parcel: delivered }, { ...wording, now: NOW + 86_400_000 })).toBe('Delivered · Peek');
    expect(parcelTabTitle({ parcel: delivered }, german)).toBe('Zugestellt um 09:12 · Peek');
  });

  it('writes the preview’s two lines without a number, a name or a place', () => {
    const shown = moving({ expectedDelivery: '2026-10-02 13:00-17:00', label: 'A private name' });
    expect(parcelPreviewText(shown, 'DHL', wording)).toEqual({
      headline: 'In transit', detail: 'Today, 13:00–17:00', title: 'In transit · DHL', description: 'Today, 13:00–17:00. Follow it on Peek.',
    });
    expect(parcelPreviewText(parcel([['ready_for_pickup', at(2, 9)]]), 'DHL', wording).description).toBe('Follow it on Peek.');
    expect(JSON.stringify(parcelPreviewText(shown, 'DHL', wording))).not.toMatch(/1234567899|private name/);
  });

  it('says of a gift when it arrives and when it arrived, in the reader’s language', () => {
    expect(giftArrival(moving({ expectedDelivery: '2026-10-02 13:00-17:00' }), wording)).toBe('Arrives today, 13:00–17:00');
    expect(giftArrival(moving({ expectedDelivery: '2026-10-06' }), wording)).toBe('Arrives Tue 6 Oct');
    expect(giftArrival(moving({ expectedDelivery: '2026-10-03' }), german)).toBe('Kommt morgen');
    expect(giftArrival(moving(), wording)).toBeNull();
    // A gift's card names no stage: out for delivery, it comes today, whichever day the window ends.
    const out = (overrides: Partial<ParcelWithEvents>) => parcel([['in_transit', at(1, 8)], ['out_for_delivery', at(2, 7)]], overrides);
    expect(giftArrival(out({ expectedDeliveryFrom: '2026-10-01', expectedDelivery: '2026-10-03' }), wording)).toBe('Arrives today');
    expect(giftArrival(out({ expectedDelivery: '2026-10-02 13:00-17:00' }), wording)).toBe('Arrives today, 13:00–17:00');
    expect(giftArrival(out({}), wording)).toBeNull();
    // Sent out yesterday with no scan since, it comes today only if the carrier still says today.
    const outYesterday = (overrides: Partial<ParcelWithEvents>) => parcel([['in_transit', at(1, 6)], ['out_for_delivery', at(1, 7)]], overrides);
    expect(giftArrival(outYesterday({ expectedDelivery: '2026-10-03' }), wording)).toBeNull();
    expect(giftArrival(outYesterday({ expectedDelivery: '2026-10-02' }), wording)).toBe('Arrives today');
    const delivered = parcel([['in_transit', at(1, 8)], ['delivered', at(2, 9, 12)]]);
    expect(giftDelivered(delivered, wording)).toBe('Delivered today at 09:12');
    expect(giftDelivered(delivered, { ...wording, now: NOW + 86_400_000 })).toBe('Delivered yesterday at 09:12');
    expect(giftDelivered(delivered, german)).toBe('Zugestellt heute um 09:12');
    expect(giftDelivered(moving(), wording)).toBeNull();
  });

  it('previews a gift on its way with no carrier, name, number or place', () => {
    const gift = moving({ expectedDelivery: '2026-10-02 13:00-17:00', label: 'A private name', senderName: 'Example Shop' });
    expect(giftPreviewText(gift, wording)).toEqual({
      headline: 'Something’s on its way to you', detail: 'Arrives today, 13:00–17:00',
      title: 'Something’s on its way to you', description: 'Arrives today, 13:00–17:00. Follow it on Peek.',
    });
    expect(giftPreviewText(moving(), wording)).toMatchObject({ detail: null, description: 'Follow it on Peek.' });
    expect(JSON.stringify(giftPreviewText(gift, german))).not.toMatch(/1234567899|private name|Example Shop|DHL/);
  });
});

describe('a delivery round that is over, in the tab and the link preview', () => {
  // Out for delivery yesterday morning; that round ended at midnight.
  const roundOver = () => parcel([['in_transit', at(1, 6)], ['out_for_delivery', at(1, 8, 30)]], { deliveryRoundEndsAt: at(2, 0) });

  it('names the round\'s day, so a shared link does not still say out for delivery days later', () => {
    expect(parcelTabTitle({ parcel: roundOver() }, wording)).toBe('Out for delivery yesterday · Peek');
    expect(parcelPreviewText(roundOver(), 'Swiss Post', wording).title).toBe('Out for delivery yesterday · Swiss Post');
    expect(parcelPreviewText(roundOver(), 'Swiss Post', { ...wording, now: new Date(2026, 9, 6, 12).getTime() }).headline).toMatch(/^Out for delivery on Thu 1 Oct/);
    expect(parcelPreviewText(roundOver(), 'Swiss Post', german).headline).toBe('War gestern in Zustellung');
  });

  it('says out for delivery while the round lasts', () => {
    const today = parcel([['out_for_delivery', at(2, 8, 30)]], { deliveryRoundEndsAt: at(3, 0) });
    expect(parcelTabTitle({ parcel: today }, wording)).toBe('Out for delivery · Peek');
  });
});
