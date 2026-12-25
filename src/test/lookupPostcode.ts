import { vi } from 'vitest';
import * as scraper from 'universal-parcel-scraper';

/**
 * Makes the lookups of `carriers` run only with the delivery postcode, or without it, whatever the installed scraper
 * says of them, for the test at hand. The test file mocks `universal-parcel-scraper` with its own exports, so they can
 * be spied on.
 */
export function lookupPostcode(needed: boolean, ...carriers: string[]): void {
  const { recognitionCandidates, requiredRequirements, activeRequirements } = scraper;
  vi.spyOn(scraper, 'recognitionCandidates').mockImplementation((...asked) => recognitionCandidates(...asked)
    .map((candidate) => carriers.includes(candidate.carrier) ? { ...candidate, needsInput: needed ? 'postcode' : null } : candidate));
  vi.spyOn(scraper, 'requiredRequirements').mockImplementation((carrier, number) => !carriers.includes(carrier)
    ? requiredRequirements(carrier, number)
    : needed ? activeRequirements(carrier, number).filter(({ field }) => field === 'postcode') : []);
}
