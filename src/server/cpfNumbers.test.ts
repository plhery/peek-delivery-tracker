import { describe, expect, it } from 'vitest';
import { isValidCpf } from 'universal-parcel-scraper';
import { brazilianCpf } from './cpfNumbers';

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
