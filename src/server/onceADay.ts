import 'server-only';

/** The parcels remembered, once for each `what`; a list left open asks for its parcels every 30 seconds. */
const REMEMBERED = 50_000;

/** Whether a parcel is counted for the first time today (UTC) with `what`: one counter for each thing that is counted. */
export function onceADay(): (parcel: unknown, what: string) => boolean {
  const counted = new Map<string, string>();
  return (parcel, what) => {
    if (typeof parcel !== 'string' || !parcel) return true;
    const key = `${parcel}|${what}`;
    const day = new Date().toISOString().slice(0, 10);
    if (counted.get(key) === day) return false;
    counted.delete(key);
    counted.set(key, day);
    if (counted.size > REMEMBERED) counted.delete(counted.keys().next().value!);
    return true;
  };
}
