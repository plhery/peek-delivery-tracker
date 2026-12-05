/** The longest name a parcel can carry into an account. */
export const MAX_NAME_LENGTH = 80;

/** A name as a parcel can keep it: trimmed, without control characters, at most 80 characters. */
export function cleanParcelName(value: string | null | undefined): string | null {
  const name = [...(value ?? '').replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim()]
    .slice(0, MAX_NAME_LENGTH).join('').trim();
  return name || null;
}
