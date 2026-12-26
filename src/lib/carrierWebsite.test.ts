import { describe, expect, it } from 'vitest';
import { CARRIERS } from 'universal-parcel-scraper';
import { carrierPages } from 'universal-parcel-scraper/pages';
import { carrierInfo } from './carriers';
import { carrierPages as listedPages } from './carrierPages';
import { carrierHasWebsite } from './carrierWebsite';
import type { CarrierId } from '../types';

const ids = (Array.isArray(CARRIERS) ? CARRIERS.map(({ id }) => id) : Object.keys(CARRIERS)) as CarrierId[];

describe('carrierHasWebsite', () => {
  it('counts a tracking page, a page for typing a number in, or a help page', () => {
    expect(carrierHasWebsite('swiss-post')).toBe(true);
    // The browser's catalog leaves search and help pages out: a carrier with only those still has a website, known at
    // once from the short list of the carriers Peek has a page on.
    const pageOnly = ids.find((id) => !carrierInfo(id).trackingUrl && (listedPages(id).trackingSearchUrl || listedPages(id).helpUrl));
    expect(pageOnly).toBeDefined();
    expect(carrierHasWebsite(pageOnly!)).toBe(true);
  });

  it('finds none for a carrier the catalog gives no page', () => {
    const pageless = ids.find((id) => !carrierInfo(id).trackingUrl && !carrierPages(id).trackingSearchUrl && !carrierPages(id).helpUrl);
    expect(pageless).toBeDefined();
    expect(carrierHasWebsite(pageless!)).toBe(false);
  });
});
