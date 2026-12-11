import { describe, expect, it } from 'vitest';
import { carrierPages } from 'universal-parcel-scraper/pages';
import { CARRIERS, carrierInfo } from './carriers';
import { carrierHasWebsite } from './carrierWebsite';
import type { CarrierId } from '../types';

const ids = (Array.isArray(CARRIERS) ? CARRIERS.map(({ id }) => id) : Object.keys(CARRIERS)) as CarrierId[];

describe('carrierHasWebsite', () => {
  it('counts a tracking page, a page for typing a number in, or a help page', () => {
    expect(carrierHasWebsite('swiss-post')).toBe(true);
    // The browser's catalog leaves search and help pages out: a carrier with only those still has a website.
    const pageOnly = ids.find((id) => !carrierInfo(id).trackingUrl && (carrierPages(id).trackingSearchUrl || carrierPages(id).helpUrl));
    expect(pageOnly).toBeDefined();
    expect(carrierHasWebsite(pageOnly!)).toBe(true);
  });

  it('finds none for a carrier the catalog gives no page', () => {
    const pageless = ids.find((id) => !carrierInfo(id).trackingUrl && !carrierPages(id).trackingSearchUrl && !carrierPages(id).helpUrl);
    expect(pageless).toBeDefined();
    expect(carrierHasWebsite(pageless!)).toBe(false);
  });
});
