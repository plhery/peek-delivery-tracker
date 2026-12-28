import { browserStorage } from '../store/apiRepo';

const SAVED_KEY = /^(sb-.+-auth-token)(?:-code-verifier)?$/;

/**
 * The key a browser keeps its sign-in under: `sb-<first label of the Supabase host>-auth-token`, unless a
 * sign-in, or one under way, is saved under another such key. That key stays, so moving Supabase to another
 * host signs no one out, and a tab still on the previous build shares the session instead of racing it.
 */
export function sessionStorageKey(supabaseUrl: string, storage: Storage | null = browserStorage()): string {
  const hostKey = `sb-${new URL(supabaseUrl).hostname.split('.')[0]}-auth-token`;
  if (!storage) return hostKey;
  try {
    const inUse = (key: string) => Boolean(storage.getItem(key) || storage.getItem(`${key}-code-verifier`))
      && storage.getItem(`${key}.signed-out`) !== 'true';
    if (inUse(hostKey)) return hostKey;
    for (let index = 0; index < storage.length; index++) {
      const key = SAVED_KEY.exec(storage.key(index) ?? '')?.[1];
      if (key && inUse(key)) return key;
    }
  } catch { /* Without storage there is no sign-in to keep. */ }
  return hostKey;
}

/** How many signed-out sessions a browser remembers: more than the tabs left open on one of them could need. */
const ENDED_KEPT = 20;

/** The session a saved sign-in belongs to, which its refreshes keep; null where it can't be told. */
function sessionOf(saved: string | null): string | null {
  try { return sessionOfToken((JSON.parse(saved ?? '') as { access_token: string }).access_token); }
  catch { return null; }
}

function sessionOfToken(accessToken: string): string | null {
  try {
    const payload = accessToken.split('.')[1];
    const { session_id: id } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { session_id?: unknown };
    return typeof id === 'string' && id ? id : null;
  } catch { return null; }
}

/**
 * A local logout must survive an offline/expired-token SDK refresh and reloads. It must also survive the browser's
 * other tabs: one of them may still hold the session, or be refreshing it, when the next sign-in begins. So the
 * sessions signed out here are named in `.ended`, and none of them is read or saved again.
 */
export class SessionStorage {
  private readonly memory = new Map<string, string>();
  private signedOut = false;

  constructor(readonly key: string, private readonly storage: Storage | null = browserStorage()) {}

  private read(key: string): string | null {
    try { return this.storage?.getItem(key) ?? this.memory.get(key) ?? null; }
    catch { return this.memory.get(key) ?? null; }
  }

  private save(key: string, value: string): void {
    this.memory.set(key, value);
    try { this.storage?.setItem(key, value); } catch { /* Use memory when storage is unavailable. */ }
  }

  private get endedSessions(): string[] { return this.read(`${this.key}.ended`)?.split(' ') ?? []; }

  private hasEnded(key: string, value: string | null): boolean {
    const ended = key === this.key && value ? this.endedSessions : [];
    return ended.length > 0 && ended.includes(sessionOf(value) ?? '');
  }

  get blocked(): boolean {
    return this.signedOut || this.read(`${this.key}.signed-out`) === 'true';
  }

  /** Whether the session of a token was signed out in this browser, in whichever tab and whatever was signed in since. */
  signedOutHere(accessToken: string | null): boolean {
    return this.blocked || (accessToken !== null && this.endedSessions.includes(sessionOfToken(accessToken) ?? ''));
  }

  getItem(key: string): string | null {
    if (this.blocked) return null;
    const value = this.read(key);
    return this.hasEnded(key, value) ? null : value;
  }

  setItem(key: string, value: string): void {
    if (!this.blocked && !this.hasEnded(key, value)) this.save(key, value);
  }

  removeItem(key: string): void {
    this.memory.delete(key);
    try { this.storage?.removeItem(key); } catch { /* Storage may be unavailable. */ }
  }

  signOut(): void {
    this.signedOut = true;
    const session = sessionOf(this.read(this.key));
    // The sign-in goes first: a browser with no room left can then still note that it ended.
    for (const suffix of ['', '-user', '-code-verifier']) this.removeItem(`${this.key}${suffix}`);
    this.save(`${this.key}.signed-out`, 'true');
    if (session) this.save(`${this.key}.ended`, [session, ...this.endedSessions.filter((id) => id !== session)].slice(0, ENDED_KEPT).join(' '));
  }

  allowSignIn(): void {
    this.signedOut = false;
    this.removeItem(`${this.key}.signed-out`);
  }
}
