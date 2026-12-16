import { CARRIER_DEFINITIONS, isCpfNumber } from 'universal-parcel-scraper';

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
