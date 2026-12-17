import { CARRIER_DEFINITIONS, isCpfNumber } from 'universal-parcel-scraper';
import { detectCarrierMatch } from '../lib/carriers';

/**
 * A Brazilian CPF, a person's tax id, typed as the number of a parcel in Brazil. Braspress's own tracker finds the
 * recipient's shipments by it, as other Brazilian carriers' do, but no universal provider tracks one: none is asked
 * about it, on Add or on a check, so a person's tax id goes only to the carrier that asks for it. The parcel is in
 * Brazil when its lookup country is, or when one of `carriers` (filed, confirmed, the page the number was typed on)
 * delivers in Brazil alone. A number a Brazilian carrier's own check digit claims stays that carrier's (isCpfNumber).
 */
export function brazilianCpf(number: string, country: string | null | undefined, carriers: readonly unknown[] = []): boolean {
  const brazil = country === 'BR' || carriers.some((carrier) => typeof carrier === 'string'
    && CARRIER_DEFINITIONS[carrier as keyof typeof CARRIER_DEFINITIONS]?.countries?.join() === 'BR');
  return brazil && isCpfNumber(number, 'BR');
}

/** The letter a Spanish DNI's number gives, by its remainder of 23; an NIE's X, Y or Z reads as 0, 1 or 2. */
const SPANISH_ID_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';

/**
 * A Spanish DNI or NIE, a person's identity number, typed as a parcel's: eight digits, or X, Y or Z and seven, with the
 * letter their digits give. No carrier tracks by one, so no universal provider is asked about it and its checks open no
 * support case: a person's id stays here. One a carrier's own rule claims, as 2GO's takes an NIE's shape, stays that
 * carrier's number.
 */
export function spanishPersonalId(number: string): boolean {
  const value = number.replace(/[\s.-]/g, '').toUpperCase();
  const match = /^(?:\d{8}|[XYZ]\d{7})([A-Z])$/.exec(value);
  if (!match) return false;
  const digits = Number(value.slice(0, 8).replace(/^[XYZ]/, (prefix) => String('XYZ'.indexOf(prefix))));
  if (SPANISH_ID_LETTERS[digits % 23] !== match[1]) return false;
  const detection = detectCarrierMatch(value);
  return detection.carrier === 'unknown' && !detection.candidates.length;
}

/** A person's id typed as the number, which no universal provider is asked about: a Brazilian CPF or a Spanish DNI or NIE. */
export function personalIdNumber(number: string, country: string | null | undefined, carriers: readonly unknown[] = []): boolean {
  return brazilianCpf(number, country, carriers) || spanishPersonalId(number);
}
