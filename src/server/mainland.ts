/** Overseas territories by the country whose post serves them: a scan in San Juan names either. */
const MAINLAND = new Map(Object.entries({ US: 'PR GU VI AS MP', FR: 'GP MQ GF RE YT PM BL MF NC PF WF', GB: 'GG JE IM GI UK', CN: 'HK MO',
  NL: 'AW CW SX BQ', DK: 'GL FO', FI: 'AX' }).flatMap(([land, territories]) => territories.split(' ').map((territory) => [territory, land])));

/** The country whose post serves a country's or territory's parcels, as two letters. */
export const mainland = (country: string): string => MAINLAND.get(country) ?? country;

/** Codes ISO 3166 leaves to their users, which name no country: Spring GDS writes XM for Madeira. */
const OWN_CODE = /^(?:AA|Q[M-Z]|X[A-JL-Z]|ZZ)$/;

/** Whether a scan's country is the parcel's destination or serves it, and undefined where either isn't known. */
export const inCountry = (country: string | undefined, destination: string | null): boolean | undefined =>
  country && destination && !OWN_CODE.test(destination) ? mainland(country) === mainland(destination) : undefined;
