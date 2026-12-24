/**
 * What a visitor asks for before signing in, a parcel to keep or a text to add, goes to the account of the sign-in
 * begun for it. A note of it names its wish, and this tab holds which wish its last sign-in was for and which account
 * came of it: an account that came another way, in the same tab later or in another one, is not given it.
 */
export const SIGN_IN_WISH_STORAGE_KEY = 'sdt.web.signInWish.v1'; // gitleaks:allow -- sessionStorage name, not a credential
// Someone who comes back later to a provider's page left open may be another person.
const SIGN_IN_LASTS_MS = 60 * 60_000;

interface Trip { wish: string; at: number; account?: string }

// Without usable storage it lasts as long as the page, which covers signing in with an emailed code.
let memory: string | null = null;
let inMemory = false;
let account: string | null = null;
let begun: string | null = null;

const ownWish = (userId: string) => `account ${userId}`;

function trip(): Trip | null {
  try {
    const value = JSON.parse(inMemory ? memory ?? 'null' : window.sessionStorage.getItem(SIGN_IN_WISH_STORAGE_KEY) ?? 'null') as Partial<Trip> | null;
    return value && typeof value.wish === 'string' && typeof value.at === 'number' ? value as Trip : null;
  } catch {
    return null;
  }
}

function write(next: Trip | null): void {
  memory = next && JSON.stringify(next);
  try {
    if (memory) window.sessionStorage.setItem(SIGN_IN_WISH_STORAGE_KEY, memory);
    else window.sessionStorage.removeItem(SIGN_IN_WISH_STORAGE_KEY);
    inMemory = false;
  } catch {
    inMemory = true;
  }
}

/** The wish a new note names: the signed-in account's own, or one that waits for a sign-in. */
export function newWish(): string {
  return account ? ownWish(account) : Math.random().toString(36).slice(2);
}

/** Starts a sign-in for a wish: the account it ends in may have it. */
export function signInFor<Answer>(wish: string | null, start: () => Answer): Answer {
  begun = wish;
  try { return start(); } finally { begun = null; }
}

type SignIn = (() => Promise<void>) | undefined;
interface SignIns { signInWithGoogle?: SignIn; signInWithApple?: SignIn; signInWithOidc?: SignIn; verifyCode: (email: string, code: string) => Promise<void> }

/** The same ways to sign in, each for the wish that `noted` answers just before it starts. */
export function signInsFor<Methods extends SignIns>(methods: Methods, noted: () => string | null): Methods {
  const its = (signIn: SignIn) => signIn && (() => signInFor(noted(), signIn));
  return {
    ...methods,
    signInWithGoogle: its(methods.signInWithGoogle), signInWithApple: its(methods.signInWithApple), signInWithOidc: its(methods.signInWithOidc),
    verifyCode: (email: string, code: string) => signInFor(noted(), () => methods.verifyCode(email, code)),
  };
}

/** A sign-in starts in this tab. One begun for no wish leaves the earlier ones to nobody. */
export function signInBegins(now = Date.now()): void {
  write(begun ? { wish: begun, at: now } : null);
}

/** The sign-in this tab began ended in an account. */
export function signInCompletes(userId: string, now = Date.now()): void {
  const last = trip();
  if (!last || last.account) return;
  const age = now - last.at;
  write(age >= 0 && age < SIGN_IN_LASTS_MS ? { ...last, account: userId } : null);
}

/** Who this page is signed in as. An account that is no longer the one here has no wish left in this tab. */
export function signedInAs(userId: string | null): void {
  account = userId;
  const last = trip();
  if (last?.account && last.account !== userId) write(null);
}

/** Whether a note's wish is this account's. */
export function isWishOf(wish: unknown, userId: string): boolean {
  if (typeof wish !== 'string') return false;
  if (wish === ownWish(userId)) return true;
  const last = trip();
  return last?.wish === wish && last.account === userId;
}
