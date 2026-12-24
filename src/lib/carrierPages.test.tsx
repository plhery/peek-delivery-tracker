import { act, renderHook } from '@testing-library/react';
import { CARRIER_IDS } from 'universal-parcel-scraper';
import * as pages from 'universal-parcel-scraper/pages';
import { describe, expect, it, vi } from 'vitest';
import { CARD_CARRIERS } from '../generated/cardCarriers';
import { COMMON_CARRIER_PAGES } from '../generated/commonCarrierPages';
import type { CarrierId } from '../types';
import { carrierPages } from './carrierPages';
import { everyCarrierPages, useCarrierPages } from './carrierPagesCode';

const LISTED = Object.keys(COMMON_CARRIER_PAGES) as CarrierId[];
const OTHER = CARRIER_IDS.find((id) => !LISTED.includes(id) && pages.carrierPages(id).helpUrl)!;

// In order: every carrier's pages come with the second test, and stay.
describe('the carriers\' own search and help pages', () => {
  it('are told at once for every carrier with a page on Peek (npm run guides)', () => {
    expect(everyCarrierPages.read()).toBeUndefined();
    expect(LISTED).toEqual([...Object.keys(CARD_CARRIERS), 'unknown']);
    for (const id of LISTED) expect(carrierPages(id), id).toEqual(pages.carrierPages(id));
    const { result } = renderHook(() => useCarrierPages(['dhl', 'unknown', undefined, null], () => undefined));
    expect(result.current).toBe(true);
    expect(everyCarrierPages.read()).toBeUndefined();
  });

  it('are fetched for any other', async () => {
    expect(carrierPages(OTHER)).toEqual({});
    const { result } = renderHook(() => useCarrierPages(['dhl', OTHER], () => undefined));
    expect(result.current).toBe(false);
    await vi.waitFor(() => expect(everyCarrierPages.read()).toBeDefined());
    await act(async () => undefined);
    expect(result.current).toBe(true);
    expect(carrierPages(OTHER)).toEqual(pages.carrierPages(OTHER));
  });
});
