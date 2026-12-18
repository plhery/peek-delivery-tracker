import { AUTOMATIC_CARRIER_IDS, carrierAdapter, carrierDefinition, detectCarrierMatch, requiredRequirements } from 'universal-parcel-scraper';
import { carrierBrand, carrierIdFromName } from 'universal-parcel-scraper/app';

/** A carrier the installed release tracks only through universal providers, one of its numbers and a name a provider gives it. */
export interface UniversalOnlyCarrier { id: string; number: string; name: string }

/** A number of one of the carrier's own high rules shaped `^PREFIX\d{n}SUFFIX$`, which detection gives that carrier alone. */
function ownNumber(id: string): string | null {
  for (const rule of carrierDefinition(id).detectionRules) {
    const shape = /^\^([A-Z]*)\\d\{(\d+)\}([A-Z]*)\$$/.exec(rule.pattern);
    if (rule.confidence !== 'high' || !shape) continue;
    const number = `${shape[1]}${'0'.repeat(Number(shape[2]) - 1)}1${shape[3]}`;
    const match = detectCarrierMatch(number);
    if (match.confidence === 'high' && match.carrier === id) return number;
  }
  return null;
}

/**
 * A carrier with no adapter of its own in the installed scraper release, for tests of what Peek does with one: Jomalls
 * while it has none, otherwise the first such carrier of the catalog that readers can pick, that recognition and the
 * browser leave alone, that asks no input and belongs to no brand, with a number shape and a name only it answers to.
 * A release that gives the carrier an adapter so moves the tests to another carrier instead of failing them and
 * stopping its adoption.
 */
export function universalOnlyCarrier(): UniversalOnlyCarrier {
  for (const id of ['jomalls', ...[...AUTOMATIC_CARRIER_IDS].sort()]) {
    if (!AUTOMATIC_CARRIER_IDS.has(id) || carrierAdapter(id) !== 'universal' || carrierBrand(id)) continue;
    const definition = carrierDefinition(id);
    if (!definition.selectable || definition.tracking.recognitionRank !== undefined || definition.tracking.browser) continue;
    const number = ownNumber(id);
    if (!number || requiredRequirements(id, number).length) continue;
    const name = [...definition.aliases ?? [], definition.displayName].find((alias) => carrierIdFromName(alias) === id);
    if (name) return { id, number, name };
  }
  throw new Error('No carrier of the installed release is tracked only through universal providers');
}
