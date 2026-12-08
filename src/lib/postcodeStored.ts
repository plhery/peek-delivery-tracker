/**
 * The country stored with the parcel's postcode (`carrier_data.postcode_country`),
 * while the parcel still holds that postcode: a postcode changed since goes without it.
 */
export function storedPostcodeCountry(carrierData: unknown, postcode: string | null | undefined): string | undefined {
  if (!postcode || !carrierData || typeof carrierData !== 'object') return undefined;
  const stored = (carrierData as { postcode_country?: unknown }).postcode_country;
  if (!stored || typeof stored !== 'object') return undefined;
  const { postcode: given, country } = stored as { postcode?: unknown; country?: unknown };
  return given === postcode && typeof country === 'string' && /^[A-Z]{2}$/.test(country) ? country : undefined;
}
