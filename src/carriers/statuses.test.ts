import { describe, expect, it } from 'vitest';
import { CARRIER_STATUS_PAGES } from '../generated/carrierStatuses';
import { CARRIER_LINKS } from '../generated/carriers';
import { readPart } from './SectionReads';
import { carrierStatusesPath } from './statuses';

describe('the way from a parcel to its carrier’s statuses', () => {
  it('leads to the status section of the carrier’s page in the reader’s language, by the page’s id', () => {
    expect(carrierStatusesPath('quickpac planzer', 'planzer', 'en')).toBe('/carriers/planzer#statuses');
    expect(carrierStatusesPath('quickpac planzer', 'planzer', 'de')).toBe('/de/carriers/planzer#statuses');
    expect(carrierStatusesPath('aliexpress=cainiao', 'aliexpress', 'fr')).toBe('/fr/carriers/cainiao#statuses');
  });

  it('leads nowhere for a carrier without such a page in that language', () => {
    expect(carrierStatusesPath('quickpac planzer', 'dhl', 'en')).toBeNull();
    expect(carrierStatusesPath('', 'planzer', 'en')).toBeNull();
  });

  it('names only carriers whose page is written in that language', () => {
    for (const [locale, pages] of Object.entries(CARRIER_STATUS_PAGES)) {
      for (const entry of pages.split(' ').filter(Boolean)) {
        const [catalog, page = catalog] = entry.split('=');
        expect(CARRIER_LINKS[locale as keyof typeof CARRIER_LINKS].some((link) => link.id === page && link.catalog === catalog)).toBe(true);
      }
    }
    expect(CARRIER_STATUS_PAGES.en.split(' ').length).toBeGreaterThan(300);
  });
});

describe('the part of a carrier page being read', () => {
  it('is the lead until a heading reaches the reading band, then the last heading in it', () => {
    expect(readPart([500, 1200, 2000], 1000)).toBe(1);
    expect(readPart([400, 1200, 2000], 1000)).toBe(2);
    expect(readPart([-900, 100, 900], 1000)).toBe(3);
    expect(readPart([-3000, -2000, -500], 1000)).toBe(4);
    expect(readPart([], 1000)).toBe(1);
  });
});
