import { describe, expect, it } from 'vitest';
import { isValidCpf } from 'universal-parcel-scraper';
import { brazilianCpf, personalIdNumber, spanishPersonalId } from './cpfNumbers';

/**
 * Nine digits completed by the one ending of 100 whose check digits fit, found here and never written down: a made-up
 * valid CPF could be a real person's.
 */
function completedCpf(base: string): string {
  const number = Array.from({ length: 100 }, (_, ending) => base + String(ending).padStart(2, '0')).find((candidate) => isValidCpf(candidate));
  if (!number) throw new Error('No CPF ending fits');
  return number;
}

describe('brazilianCpf', () => {
  const cpf = completedCpf('123456789');
  // The same nine digits with the wrong check digits.
  const wrong = cpf.slice(0, 9) + String((Number(cpf.slice(9)) + 1) % 100).padStart(2, '0');

  it('reads a CPF as one for a parcel in Brazil, by its lookup country or a carrier that delivers there alone', () => {
    expect(brazilianCpf(cpf, 'BR')).toBe(true);
    expect(brazilianCpf(cpf, null, ['braspress'])).toBe(true);
    expect(brazilianCpf(cpf, 'FR', ['unknown', 'braspress'])).toBe(true);
  });

  it('leaves the same digits to the providers elsewhere, and numbers that are no CPF', () => {
    expect(brazilianCpf(cpf, 'FR')).toBe(false);
    expect(brazilianCpf(cpf, null, ['unknown', undefined, 'ups'])).toBe(false);
    expect(isValidCpf(wrong)).toBe(false);
    expect(brazilianCpf(wrong, 'BR', ['braspress'])).toBe(false);
    expect(brazilianCpf('11111111111', 'BR')).toBe(false);
    expect(brazilianCpf('LB123456789BR', 'BR')).toBe(false);
  });
});

/**
 * Eight characters completed by the letter their digits give, found here and never written down: a made-up valid DNI
 * or NIE could be a real person's. An NIE's X, Y or Z reads as 0, 1 or 2.
 */
function withSpanishLetter(base: string): string {
  return base + 'TRWAGMYFPDXBNJZSQVHLCKE'[Number(base.replace(/^[XYZ]/, (prefix) => String('XYZ'.indexOf(prefix)))) % 23];
}

describe('spanishPersonalId', () => {
  const dni = withSpanishLetter('31415926');
  // The same digits with another letter.
  const wrong = dni.slice(0, 8) + (dni.endsWith('A') ? 'B' : 'A');

  it('reads eight digits and the letter they give as a DNI, however it was typed, wherever the parcel is', () => {
    expect(spanishPersonalId(dni)).toBe(true);
    expect(spanishPersonalId(`${dni.slice(0, 2)}.${dni.slice(2, 5)}.${dni.slice(5, 8)}-${dni.slice(8).toLowerCase()}`)).toBe(true);
    expect(personalIdNumber(dni, null)).toBe(true);
    expect(personalIdNumber(dni, 'FR', ['unknown'])).toBe(true);
  });

  it('leaves another letter, other shapes and an NIE a carrier\'s rule claims to the providers', () => {
    expect(spanishPersonalId(wrong)).toBe(false);
    expect(spanishPersonalId(dni.slice(0, 8))).toBe(false);
    expect(spanishPersonalId(`9${dni}`)).toBe(false);
    // 2GO's rule takes a letter, seven digits and a letter, an NIE's shape.
    expect(spanishPersonalId(withSpanishLetter('X2718281'))).toBe(false);
    expect(personalIdNumber(wrong, 'ES')).toBe(false);
  });
});
