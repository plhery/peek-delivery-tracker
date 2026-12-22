import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARRIER_ASK_STORAGE_KEY, noteCarrierPick, settleCarrierPick } from './carrierAsk';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('./analytics', async (original) => ({ ...await original<typeof import('./analytics')>(), trackAction: mocks.track }));

const NOW = Date.parse('2026-12-22T10:00:00Z');
const DAY = 24 * 3_600_000;

describe('the carrier tapped for a parcel', () => {
  beforeEach(() => { mocks.track.mockReset(); });
  afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

  it('counts once whether it is the one whose scans arrived', () => {
    noteCarrierPick('p1', ['dpd'], 'first', 'guess', NOW);
    noteCarrierPick('p2', ['brt'], 'other', 'several', NOW);
    settleCarrierPick('p1', 'dpd', NOW + DAY);
    settleCarrierPick('p1', 'dpd', NOW + DAY);
    settleCarrierPick('p2', 'seur', NOW + DAY);
    settleCarrierPick('p3', 'seur', NOW + DAY);
    expect(mocks.track.mock.calls).toEqual([
      ['parcel-carrier-ask-answered', 'success', 'first', 'guess'],
      ['parcel-carrier-ask-answered', 'error', 'other', 'several'],
    ]);
    expect(localStorage.getItem(CARRIER_ASK_STORAGE_KEY)).toBeNull();
  });

  it('keeps the last carrier tapped, for a month, and the latest forty parcels', () => {
    noteCarrierPick('p1', ['dpd'], 'first', 'guess', NOW);
    noteCarrierPick('p1', ['brt'], 'second', 'guess', NOW + 1);
    settleCarrierPick('p1', 'brt', NOW + 2);
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-carrier-ask-answered', 'success', 'second', 'guess');
    mocks.track.mockReset();
    noteCarrierPick('old', ['dpd'], 'first', 'guess', NOW);
    settleCarrierPick('old', 'dpd', NOW + 30 * DAY);
    for (let parcel = 0; parcel <= 40; parcel++) noteCarrierPick(`q${parcel}`, ['dpd'], 'first', 'several', NOW);
    settleCarrierPick('q0', 'dpd', NOW);
    expect(mocks.track).not.toHaveBeenCalled();
    settleCarrierPick('q1', 'dpd', NOW);
    expect(mocks.track).toHaveBeenCalledOnce();
  });

  it('counts nothing where the browser keeps nothing, or keeps something else', () => {
    localStorage.setItem(CARRIER_ASK_STORAGE_KEY, '{"p1":{"at":1},"p2":null}');
    settleCarrierPick('p1', 'dpd', NOW);
    localStorage.setItem(CARRIER_ASK_STORAGE_KEY, 'not json');
    settleCarrierPick('p1', 'dpd', NOW);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    noteCarrierPick('p1', ['dpd'], 'first', 'guess', NOW);
    expect(mocks.track).not.toHaveBeenCalled();
  });
});
