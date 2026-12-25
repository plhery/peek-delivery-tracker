import { vi, type Mock } from 'vitest';
import type { Waiting } from '../server/supabase';

type Parcel = Record<string, unknown>;
interface Lists {
  listActivePackages: Mock;
  listFollowedOneOffPackages: Mock;
  listUnfiledOneOffPackages: Mock;
}

/** The names of what the sync loaders read of a parcel besides the columns (SYNC_EXTRAS in supabase.ts), which the lists of a run leave out. */
const BESIDES_THE_COLUMNS = new Set(['owner_locale', 'verify_until', 'verify_context', 'shop_number', 'stored_event_identities']);

/** The list a test sets, answering as the database does: without what only a read by id gives. */
function withoutExtras(list: Mock): Mock {
  return new Proxy(list, {
    async apply(target, self, args) {
      const parcels: Parcel[] = await Reflect.apply(target, self, args);
      return parcels.map((parcel) => Object.fromEntries(Object.entries(parcel).filter(([name]) => !BESIDES_THE_COLUMNS.has(name))));
    },
  });
}

/**
 * A stand-in for the database client whose lists a test sets, for a scheduled run: its lists leave out the stored rows
 * the test gave a parcel, and the read by id that a run makes after them gives the parcel whole, as the lists last had it.
 */
export function withListedParcels<Client extends Lists>(client: Client) {
  const { listActivePackages, listFollowedOneOffPackages, listUnfiledOneOffPackages } = client;
  const last = async (list: Mock): Promise<Parcel[]> => {
    try { return await list.mock.results.at(-1)?.value ?? []; }
    catch { return []; }
  };
  return Object.assign(client, {
    listActivePackages: withoutExtras(listActivePackages),
    listFollowedOneOffPackages: withoutExtras(listFollowedOneOffPackages),
    listUnfiledOneOffPackages: withoutExtras(listUnfiledOneOffPackages),
    listSyncCandidates: vi.fn(async (ids: readonly string[]): Promise<Parcel[]> =>
      (await Promise.all([listActivePackages, listFollowedOneOffPackages, listUnfiledOneOffPackages].map(last))).flat()
        .filter((parcel) => ids.includes(String(parcel.id)))),
  });
}

/** What `listWaitingPackages` answers when someone has every parcel on screen but these, which nobody waits for. */
export function onScreenBut(...unwatched: string[]): Map<string, Waiting> {
  return new (class extends Map<string, Waiting> {
    override has(id: string): boolean { return !unwatched.includes(id); }
    override get(id: string): Waiting | undefined { return this.has(id) ? 'on_screen' : undefined; }
  })();
}
