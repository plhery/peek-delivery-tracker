/**
 * The time zone this browser last gave an account, which the account's emails and reminders are told in. It gives it
 * again only once its own differs from that one: a computer left at home would else take a traveller's back.
 */
const toldZoneKey = (userId: string) => `deliveryTrackerTimeZone:${userId}`;

export function toldZone(userId: string): string | null {
  try {
    return localStorage.getItem(toldZoneKey(userId));
  } catch {
    return null;
  }
}

/** Notes the zone given, or with null, at the end of a sign-in, forgets it. */
export function noteToldZone(userId: string, zone: string | null): void {
  try {
    // The old one goes first: where there is no room for the new one, none is kept, and it is given again next start.
    localStorage.removeItem(toldZoneKey(userId));
    if (zone) localStorage.setItem(toldZoneKey(userId), zone);
  } catch {
    // Without storage the zone is given again on the next start.
  }
}
