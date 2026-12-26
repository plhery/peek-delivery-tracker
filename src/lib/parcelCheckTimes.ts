// The moments of a check brought forward on opening (parcelCheck.ts), apart from its React hooks so the list's store,
// which server code imports too, can follow the checks as long as the page waits for them.

/** A check that starts while the reader looks shows only after this, so a quick one never flashes. */
export const CHECK_SHOW_AFTER_MS = 300;
/** Once shown, the mark stays at least this long, so it never blinks. */
export const CHECK_MIN_SHOWN_MS = 800;
/** From then the page says it is still checking. */
export const CHECK_SLOW_AFTER_MS = 10_000;
/** The page gives the carrier this long to answer, from when it is asked, then says it didn't. */
export const CHECK_GIVE_UP_MS = 45_000;
/** A check still waiting its turn in Peek's queue by then leaves the parcel as it was: nobody was asked, so nobody is blamed. */
export const CHECK_QUEUED_MS = 3 * 60_000;
/**
 * A refresh waits this long for its checks, then leaves the rest to the parcels' marks: a refresh's parcels take turns,
 * so a long list's last check can start a minute later.
 */
export const REFRESH_HOLD_MS = CHECK_SLOW_AFTER_MS;
/** How long the list follows a refresh's checks, reading it again as each starts and ends. */
export const REFRESH_FOLLOW_MS = 120_000;
/**
 * How long the first check of a parcel without a carrier runs before its reader is asked who delivers it: most carriers
 * that know the number have answered by then.
 */
export const ASKED_WHILE_CHECKING_MS = 10_000;
