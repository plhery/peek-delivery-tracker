import { describe, expect, it, onTestFinished } from 'vitest';
import { answerFromCatalog, LIGHT_ANSWERS } from './carrierAnswers';
import {
  DEFAULT_PARCEL_SORT,
  PARCEL_SORTS,
  parcelComparator,
  parcelMatchesSearch,
  parcelMatchesStatus,
  sortPastParcels,
  viewParcels,
} from './parcelView';
import type { ParcelWithEvents, Stage } from '../types';

const NOW = new Date(2026, 7, 5, 12).getTime();

function parcel(
  id: string,
  stage: Stage,
  carrier: ParcelWithEvents['carrier'] = 'swiss-post',
): ParcelWithEvents {
  return {
    id,
    trackingNumber: `9934.${id}56-12345678`,
    label: `${id} coffee`,
    carrier,
    createdAt: `2026-08-0${id.length}T08:00:00Z`,
    syncStatus: 'ok',
    events: [{
      id: `event-${id}`,
      parcelId: id,
      stage,
      description: `${stage} at the parcel center`,
      location: 'Härkingen',
      occurredAt: `2026-08-0${Math.min(id.length + 1, 9)}T08:00:00Z`,
    }],
  };
}

describe('parcel view', () => {
  it('searches labels, compact tracking numbers, carriers, and event details', () => {
    const item = parcel('alpha', 'in_transit', 'swiss-post');
    expect(parcelMatchesSearch(item, 'alpha coffee')).toBe(true);
    expect(parcelMatchesSearch(item, '9934 alpha56')).toBe(true);
    expect(parcelMatchesSearch(item, 'swiss post')).toBe(true);
    expect(parcelMatchesSearch(item, 'härkingen')).toBe(true);
    expect(parcelMatchesSearch(item, 'shoes')).toBe(false);
  });

  it("searches and sorts carriers by the name the reader sees, and finds the Latin one too", () => {
    onTestFinished(() => answerFromCatalog(LIGHT_ANSWERS));
    answerFromCatalog({
      ...LIGHT_ANSWERS,
      carrierInfo: (id, locale) => ({ id, name: id === 'zto' && locale === 'zh' ? '中通快递' : LIGHT_ANSWERS.carrierInfo(id).name, color: '' }),
      latinName: (id, locale) => (id === 'zto' && locale === 'zh' ? 'ZTO Express' : undefined),
    });
    const zto = parcel('alpha', 'in_transit', 'zto');
    for (const query of ['中通', 'zto express']) expect(parcelMatchesSearch(zto, query, 'zh'), query).toBe(true);
    expect(parcelMatchesSearch(zto, '中通', 'en')).toBe(false);
    const sorted = (locale: string) => viewParcels([zto, parcel('beta', 'in_transit', 'dhl')], {
      query: '', status: 'all', sort: 'carrier', now: NOW, locale,
    }).map(({ carrier }) => carrier);
    expect(sorted('en')).toEqual(['dhl', 'zto']);
    expect(sorted('zh')).toEqual(['zto', 'dhl']);
  });

  it('searches the private note’s words and its files’ names', () => {
    const item = {
      ...parcel('alpha', 'in_transit'),
      note: 'Door code 4812, leave with the neighbour',
      files: [{ id: 'f', name: 'Return label.pdf', contentType: 'application/pdf' as const, size: 1, createdAt: '', url: '', thumbnailUrl: null, expiresAt: '' }],
    };
    expect(parcelMatchesSearch(item, 'neighbour')).toBe(true);
    expect(parcelMatchesSearch(item, 'return label')).toBe(true);
    expect(parcelMatchesSearch({ ...item, note: undefined, files: undefined }, 'neighbour')).toBe(false);
  });

  it('filters active, actionable, today, delivered, and archived parcels', () => {
    const active = parcel('active', 'in_transit');
    active.expectedDelivery = '2026-08-05 13:00–15:00';
    const attention = parcel('attention', 'customs');
    const delivered = parcel('delivered', 'delivered');
    const archived = { ...parcel('archived', 'delivered'), archivedAt: '2026-08-05T09:00:00Z' };

    expect(parcelMatchesStatus(active, 'active', NOW)).toBe(true);
    expect(parcelMatchesStatus(active, 'today', NOW)).toBe(true);
    expect(parcelMatchesStatus(attention, 'attention', NOW)).toBe(true);
    expect(parcelMatchesStatus(delivered, 'delivered', NOW)).toBe(true);
    expect(parcelMatchesStatus(archived, 'archived', NOW)).toBe(true);
    expect(parcelMatchesStatus(archived, 'delivered', NOW)).toBe(false);
  });

  it('keeps what is out for delivery today under "Arriving today", whichever day its carrier expected', () => {
    const out = { ...parcel('out', 'out_for_delivery'), deliveryRoundEndsAt: new Date(2026, 7, 5, 23, 59).toISOString() };
    expect(parcelMatchesStatus(out, 'today', NOW)).toBe(true);
    expect(parcelMatchesStatus({ ...out, expectedDelivery: '2026-08-07' }, 'today', NOW)).toBe(true);
    expect(parcelMatchesStatus({ ...out, archivedAt: '2026-08-05T09:00:00Z' }, 'today', NOW)).toBe(false);
    // The round is over: it did not come.
    expect(parcelMatchesStatus({ ...out, deliveryRoundEndsAt: new Date(2026, 7, 4, 23, 59).toISOString() }, 'today', NOW)).toBe(false);
  });

  it('leaves out of "Arriving today" a parcel whose card no longer expects it today', () => {
    const due = (stage: Stage, more: Partial<ParcelWithEvents> = {}) => (
      parcelMatchesStatus({ ...parcel('due', stage), expectedDelivery: '2026-08-05', ...more }, 'today', NOW)
    );
    expect(due('in_transit')).toBe(true);
    expect(due('failed_attempt')).toBe(false);
    expect(due('ready_for_pickup')).toBe(false);
    expect(due('exception')).toBe(false);
    expect(due('in_transit', { returnScan: 'event-due' })).toBe(false);
    // An hour with an offset is a day of the reader's own calendar, as on the card: UTC here.
    expect(due('in_transit', { expectedDelivery: '2026-08-04T22:30:00-02:00' })).toBe(true);
    expect(due('in_transit', { expectedDelivery: '2026-08-05T22:30:00-02:00' })).toBe(false);
  });

  it('combines search, status, carrier, and stable sort choices', () => {
    const swiss = parcel('long-name', 'in_transit', 'swiss-post');
    swiss.expectedDelivery = '2026-08-08';
    const ups = parcel('ups', 'in_transit', 'ups');
    ups.expectedDelivery = '2026-08-06';
    const delivered = parcel('past', 'delivered', 'swiss-post');

    expect(viewParcels([swiss, ups, delivered], {
      query: '', status: 'active', sort: 'eta', now: NOW,
    }).map((item) => item.id)).toEqual(['ups', 'long-name']);

    expect(viewParcels([swiss, ups, delivered], {
      query: 'coffee', status: 'all', carrier: 'swiss-post', sort: 'newest', now: NOW,
    }).map((item) => item.id)).toEqual(['long-name', 'past']);
  });

  // The same cases as the apps' tests (Android ParcelSortTests, iPhone ParcelLogicTests): keep the three in step.
  it('offers the orders without Priority, Delivery date being the list\'s own', () => {
    expect(PARCEL_SORTS).toEqual(['updated', 'newest', 'eta', 'carrier']);
    expect(DEFAULT_PARCEL_SORT).toBe('eta');
  });

  it('puts the one that moved last first of two due the same day, and parcels with no day last', () => {
    const moved = (id: string, at: string, expected?: string) => {
      const item = parcel(id, 'in_transit');
      item.events[0].occurredAt = at;
      item.expectedDelivery = expected;
      return item;
    };
    // "alpha" comes first by name, "zulu" moved last; "date" moved last of all but has no expected day.
    const alpha = moved('alpha', '2026-08-02T09:00:00Z', '2026-08-08');
    const zulu = moved('zulu', '2026-08-04T09:00:00Z', '2026-08-08 13:00–15:00');
    const soon = moved('soon', '2026-08-01T09:00:00Z', '2026-08-06');
    const undated = moved('date', '2026-08-05T09:00:00Z');

    expect(viewParcels([undated, alpha, zulu, soon], { query: '', status: 'all', sort: 'eta', now: NOW })
      .map((item) => item.id)).toEqual(['soon', 'zulu', 'alpha', 'date']);
  });

  it('sorts a day that has passed as none, though its carrier still names it', () => {
    const due = (id: string, day?: string) => ({ ...parcel(id, 'in_transit'), expectedDelivery: day });
    const list = [due('passed', '2026-08-04'), due('none'), due('tomorrow', '2026-08-06'), due('today', '2026-08-05')];
    const order = viewParcels(list, { query: '', status: 'all', sort: 'eta', now: NOW }).map((item) => item.id);
    expect(order.slice(0, 2)).toEqual(['today', 'tomorrow']);
    expect(order.slice(2).sort()).toEqual(['none', 'passed']);
  });

  it('takes a parcel without a scan as moved when it was added', () => {
    const scanned = parcel('scanned', 'in_transit');
    scanned.events[0].occurredAt = '2026-08-03T09:00:00Z';
    scanned.expectedDelivery = '2026-08-08';
    const unscanned = { ...parcel('unscanned', 'in_transit'), createdAt: '2026-08-04T09:00:00Z', events: [], expectedDelivery: '2026-08-08' };

    expect([scanned, unscanned].sort(parcelComparator('eta', NOW)).map((item) => item.id)).toEqual(['unscanned', 'scanned']);
  });

  it('falls back to the name for the same day and the same move', () => {
    const bravo = parcel('bravo', 'in_transit');
    const alpha = parcel('alpha', 'in_transit');
    for (const item of [bravo, alpha]) {
      item.events[0].occurredAt = '2026-08-03T09:00:00Z';
      item.expectedDelivery = '2026-08-08';
    }

    expect([bravo, alpha].sort(parcelComparator('eta', NOW)).map((item) => item.id)).toEqual(['alpha', 'bravo']);
  });

  it('orders archived parcels by their latest completion, newest first', () => {
    const olderDelivery = {
      ...parcel('older', 'delivered'),
      archivedAt: '2026-08-31T12:00:00Z',
    };
    olderDelivery.events[0].occurredAt = '2026-08-20T08:00:00Z';
    const newerDelivery = {
      ...parcel('newer', 'delivered'),
      archivedAt: '2026-08-21T12:00:00Z',
    };
    newerDelivery.events[0].occurredAt = '2026-08-30T08:00:00Z';

    expect(sortPastParcels([olderDelivery, newerDelivery]).map(({ id }) => id))
      .toEqual(['newer', 'older']);
  });
});
