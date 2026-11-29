import { CARRIER_DEFINITIONS, type CarrierDetection, type CarrierId, type DetectionRule } from 'universal-parcel-scraper';

/**
 * The rule that decided detection's answer for one of its carriers, when that rule checked a
 * check digit. Detection names carriers, not rules: a carrier's deciding rule is its first rule
 * that fits the number and passes its checksum, of high confidence when the answer is. When all
 * the rules that could have decided name one checksum, the first of them passed it.
 */
export function checksumRule(detection: CarrierDetection, carrier: CarrierId, number: string): DetectionRule | null {
  const fitting = CARRIER_DEFINITIONS[carrier].detectionRules.filter((rule) => new RegExp(rule.pattern).test(number)
    && (!rule.rawPattern || new RegExp(rule.rawPattern).test(number)));
  const deciding = detection.confidence === 'high' ? fitting.filter((rule) => rule.confidence === 'high') : fitting;
  const checksum = deciding[0]?.checksum;
  return checksum && deciding.every((rule) => rule.checksum === checksum) ? deciding[0] : null;
}

/** The numbers left by taking out one digit of two identical neighbours, each once: what a digit typed twice was. */
export function doubledDigitReadings(number: string): string[] {
  const readings = new Set<string>();
  for (let index = 0; index < number.length - 1; index++) {
    if (/\d/.test(number[index]) && number[index] === number[index + 1]) readings.add(number.slice(0, index) + number.slice(index + 1));
  }
  return [...readings];
}
