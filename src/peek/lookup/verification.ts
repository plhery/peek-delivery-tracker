import { trackAction, type VerificationReason } from '../../lib/analytics';
import { BROWSER_CHECK_META } from '../../lib/browserCheckConfig';
import { deviceOnline } from '../../lib/maintenance';

/**
 * Browser verification is kept in this tab's session storage, so a reload keeps
 * it until it expires; never in persistent storage or a parcel link.
 */
interface Proof { proof: string; expiresAt: number }
interface Turnstile {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
}
declare global { interface Window { turnstile?: Turnstile } }

export class LookupVerificationError extends Error {
  /** Why the check failed, as one fixed word for usage counts. */
  readonly reason: VerificationReason;
  /** The reader saw the check that failed: the same go makes no other one. */
  readonly seen: boolean;
  constructor(reason: VerificationReason, seen = false) {
    super('Browser verification could not finish. Please try again.');
    this.reason = reason;
    this.seen = seen;
  }
}

/** Turnstile's error code families, a code's first three digits (Cloudflare's client-side error codes). */
const WIDGET_FAMILIES = ['100', '102', '103', '104', '105', '106', '110', '120', '200', '300', '400', '600'];

/** The widget's error code in full, in one of the known families; its own timeouts (1106xx) as a timeout. */
function widgetFailure(code: unknown): VerificationReason {
  const text = String(code ?? '');
  if (/^1106\d\d$/.test(text)) return 'timeout';
  return /^\d{6}$/.test(text) && WIDGET_FAMILIES.includes(text.slice(0, 3)) ? `widget-${text}` as VerificationReason : 'widget';
}

const PROOF_KEY = 'sdt.lookup-proof.v1';
/** A number that waits for a check nobody sees gets a shown one beside it after this long. */
const UNSEEN_MS = 25_000;
/** Any check gives up after this long. */
const CHECK_MS = 60_000;
/** A number that has waited this long for the check is told what it waits for. */
const SAY_AFTER_MS = 5_000;
/** The landing leaves the check to one begun ahead for as long as that one is no older than this. */
const AHEAD_MS = 10_000;

/** The check a lookup form has mounted. */
interface Checker {
  run(refresh?: boolean): Promise<string | null>;
  /** A number waits for the check, until the function this returns is called. */
  wait(): () => void;
  /** The check begun ahead gave the tab its proof: the form's own is not needed. */
  proved(): void;
}

/** The tab's proof; undefined until session storage has been read. */
let proof: Proof | null | undefined;
let checker: Checker | null = null;
/** The check begun on the page that opens the landing in place, until it is over (`verifyLookupAhead`). */
let ahead: { began: number; over: Promise<void> } | null = null;
let script: Promise<void> | null = null;

function keep(next: Proof | null): void {
  proof = next;
  try {
    if (next) sessionStorage.setItem(PROOF_KEY, JSON.stringify(next));
    else sessionStorage.removeItem(PROOF_KEY);
  } catch {
    // Without session storage the proof lasts as long as the page.
  }
}

function current(): Proof | null {
  if (proof === undefined) {
    proof = null;
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(PROOF_KEY) ?? 'null');
      const { proof: value, expiresAt } = (saved ?? {}) as Partial<Proof>;
      if (typeof value === 'string' && typeof expiresAt === 'number') proof = { proof: value, expiresAt };
    } catch {
      // An unreadable proof is no proof: verification starts again.
    }
  }
  if (proof && proof.expiresAt <= Date.now()) keep(null);
  return proof;
}

/**
 * The proof's expiry on this device's clock. The server states it on its own clock and its response's `Date` says what
 * time that clock read, so a device set minutes or hours wrong still keeps the proof as long as the server takes it.
 * `Date` is to the second, so a second comes off. Without a readable `Date` the server's expiry stands as given.
 */
function localExpiry(expiresAt: number, served: string | null): number {
  const serverNow = served ? Date.parse(served) : Number.NaN;
  return Number.isFinite(serverNow) ? Date.now() + expiresAt - serverNow - 1_000 : expiresAt;
}

export function lookupProof(): string | null {
  const saved = current();
  return saved && saved.expiresAt > Date.now() + 5_000 ? saved.proof : null;
}

/** The server refused this proof: it is not sent again, from this page or after a reload. */
export function forgetLookupProof(rejected: string | null): void {
  if (rejected !== null && current()?.proof === rejected) keep(null);
}

/** Whether this page runs verification: a lookup form has mounted it. */
export function canVerifyLookup(): boolean {
  return checker !== null;
}

/** The proof a number waits for: its reader is told so when it takes long, and a check that hung unseen is made again. */
export async function getLookupProof(signal?: AbortSignal, refresh = false): Promise<string | null> {
  signal?.throwIfAborted();
  if (lookupProof()) return lookupProof();
  if (!checker) throw new LookupVerificationError('other');
  const over = checker.wait();
  try {
    const pending = checker.run(refresh);
    if (!signal) return await pending;
    return await new Promise((resolve, reject) => {
      const abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, { once: true });
      pending.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
    });
  } finally {
    over();
  }
}

/** How the check ends that started before any number waits for it: nothing is said of it, and it is not made again. */
export async function watchLookupProof(): Promise<string | null> {
  if (lookupProof()) return lookupProof();
  if (!checker) throw new LookupVerificationError('other');
  return checker.run();
}

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (script) return script;
  script = new Promise<void>((resolve, reject) => {
    const element = document.createElement('script');
    element.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    element.async = true;
    const nonce = document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce;
    if (nonce) element.nonce = nonce;
    const timeout = setTimeout(() => finish(false), 12_000);
    function finish(ok: boolean) {
      clearTimeout(timeout);
      element.onload = element.onerror = null;
      if (ok && window.turnstile) resolve();
      else { element.remove(); reject(new LookupVerificationError('script')); }
    }
    element.onload = () => finish(true);
    element.onerror = () => finish(false);
    document.head.append(element);
  }).catch((error) => { script = null; throw error; });
  return script;
}

/**
 * What the server compares with the automated browsers it knows, and does not keep: the screen's size, and whether
 * software drives this browser, which it then says itself (WebDriver).
 */
function browserSigns(): { screen: string; automated?: true } {
  return { screen: `${window.screen.width}x${window.screen.height}`, ...(navigator.webdriver ? { automated: true } : {}) };
}

/** Failures of the widget itself, after which the next check is shown (`mountLookupVerification`). */
const WIDGET_FAILED = (reason: VerificationReason) => reason === 'timeout' || reason.startsWith('widget');

/**
 * Failures that say nothing against the browser, whose check hung or was cut off on its way: a number that waits gets
 * another check. One that judged the browser, or whose token Peek refused, is not made again by itself.
 */
const CUT_OFF = (reason: VerificationReason) => ['timeout', 'script', 'setup', 'unanswered'].includes(reason) || reason.startsWith('widget-300');

/**
 * Peek's settings for the check: the site key, or null when the server verifies no one. The page brings the key, so
 * that Cloudflare's script needn't wait for it; one that brings none asks the server.
 */
async function siteKey(): Promise<string | null> {
  const given = document.querySelector<HTMLMetaElement>(`meta[name="${BROWSER_CHECK_META}"]`)?.content;
  if (given) return given;
  let configuration: { siteKey?: unknown };
  try {
    const response = await fetch('/api/public/verification', {
      credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error('No verification settings');
    configuration = (await response.json() ?? {}) as { siteKey?: unknown };
  } catch {
    throw new LookupVerificationError('setup');
  }
  if (configuration.siteKey === null) return null;
  if (typeof configuration.siteKey !== 'string' || !configuration.siteKey) throw new LookupVerificationError('setup');
  return configuration.siteKey;
}

/** The proof Peek gives for a token, which it reads once. */
async function exchange(token: string): Promise<Proof> {
  let response: Response;
  try {
    response = await fetch('/api/public/verification', {
      method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, ...browserSigns() }),
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    throw new LookupVerificationError('unanswered');
  }
  if (!response.ok) throw new LookupVerificationError('refused');
  const result = (await response.json().catch(() => null) ?? {}) as Partial<Proof>;
  if (typeof result.proof !== 'string' || typeof result.expiresAt !== 'number') throw new LookupVerificationError('refused');
  const expiresAt = localExpiry(result.expiresAt, response.headers.get('Date'));
  if (expiresAt <= Date.now()) throw new LookupVerificationError('refused');
  return { proof: result.proof, expiresAt };
}

/** One check on the page, a widget of Cloudflare's. */
interface Check {
  /** It is in view from its start. */
  readonly visible: boolean;
  /** It passed or failed. Cloudflare may still try again by itself, and a token that comes then counts too. */
  over: boolean;
  end(): void;
  remove(): void;
}

/**
 * The widget stays in the form; Cloudflare shows it only when interaction is needed. Once the widget has failed or
 * timed out on this page, the next check is shown from the start, with Cloudflare's box to tick where it asks for one,
 * and counted (`door-verification-shown`). It starts by itself, once and counted (`door-verification-again`), when a
 * number waits for a check that nobody saw and that was cut off (`CUT_OFF`) or runs for too long. That one stays beside
 * it, still running or tried again by Cloudflare itself, and the first of the two that passes counts
 * (`door-verification-first` when it is the unseen one). A token that comes after both gave up, from Cloudflare's own
 * retry or a box ticked late, still gives the tab its proof (`onLate`). `onWait` says when a number has waited long
 * enough for the check to be told so, and when that wait is over. A `quiet` check never shows Cloudflare's box: where
 * one is asked for, it ends.
 */
export function mountLookupVerification(container: HTMLElement, language: string, { quiet = false, onWait, onLate }: {
  quiet?: boolean;
  onWait?: (waits: boolean) => void;
  onLate?: () => void;
} = {}) {
  let disposed = false;
  let pending: Promise<string | null> | null = null;
  /** The site key once read; null when the server verifies no one, which is asked once per page. */
  let key: string | null | undefined;
  /** The checks on the page: one, or an unseen one and the shown one beside it. */
  const checks = new Set<Check>();
  /** The check that the go which runs, or ran last, began with, once it is on the page. */
  let first: Check | null = null;
  /** Gives the go that runs its proof, and tells it that the check nobody sees runs for too long. */
  let passed: ((proof: string) => void) | null = null;
  let hangs: (() => void) | null = null;
  /** The token being read: the next one is sent only if this one gave no proof. */
  let reading: Promise<void> = Promise.resolve();
  /** The widget failed on this page: the next check is shown. */
  let shown = false;
  /** The reader has the check that runs in view: it is shown, or Cloudflare showed its box. */
  let seen = false;
  /** Once the check that runs unseen has run for too long: a number that waits gets the shown one too. */
  let hurry: (() => void) | null = null;
  /** How many requests wait for the check, and whether their reader was told. */
  let waiting = 0;
  let said = false;
  let saying: ReturnType<typeof setTimeout> | undefined;
  let resting: ReturnType<typeof setTimeout> | undefined;

  function say(waits: boolean) {
    if (said === waits) return;
    said = waits;
    if (waits) trackAction('door-verification-wait');
    onWait?.(waits);
  }

  function wait() {
    clearTimeout(resting);
    waiting += 1;
    hurry?.();
    if (pending && seen) say(true);
    else saying ??= setTimeout(() => say(true), SAY_AFTER_MS);
    return () => {
      waiting -= 1;
      // The carriers are asked about a number, then it is looked up: to its reader that is one wait.
      if (!waiting) resting = setTimeout(rest, 50);
    };
  }

  function rest() {
    clearTimeout(saying);
    saying = undefined;
    say(false);
  }

  /** The reader has a check in view from now on. */
  function show() {
    seen = true;
    if (waiting) say(true);
  }

  function pass(check: Check, proof: Proof) {
    if (check.visible) { if (!check.over) trackAction('door-verification-shown', 'success'); }
    else if (passed && checks.size > 1) trackAction('door-verification-first');
    check.end();
    keep(proof);
    // After the go the proof waits in the tab for the next try, the door's own or the reader's.
    if (passed) passed(proof.proof);
    else onLate?.();
    // One is enough: the other goes, and its token is never sent.
    for (const other of checks) if (other !== check) other.remove();
  }

  function proved() {
    const given = lookupProof();
    if (!given) return;
    if (passed) passed(given);
    else onLate?.();
    for (const check of checks) check.remove();
  }

  /** Waits for the check begun ahead, while it is young: another beside it would only slow both. How long it waited. */
  async function leaveToAhead(): Promise<number> {
    if (quiet || !ahead) return 0;
    const from = Date.now();
    let old: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([ahead.over, new Promise<void>((resolve) => { old = setTimeout(resolve, ahead!.began + AHEAD_MS - from); })]);
    clearTimeout(old);
    return Date.now() - from;
  }

  /** Starts a check, beside the go's first one or in the place of those of earlier goes. Its proof comes by `pass`. */
  async function start(visible: boolean): Promise<string | null> {
    let waited = 0;
    if (!first) {
      waited = await leaveToAhead();
      if (lookupProof()) return lookupProof();
      key = await siteKey();
      if (key === null) return null;
      await loadScript();
      if (disposed || !window.turnstile) throw new LookupVerificationError(disposed ? 'other' : 'script');
      // The check before this one may have passed meanwhile.
      if (lookupProof()) return lookupProof();
      for (const check of checks) check.remove();
    }
    return new Promise<never>((_, reject) => {
      const place = document.createElement('div');
      let widget: string | null = null;
      let exchanging = false;
      const timer = setTimeout(() => fail('timeout'), CHECK_MS);
      const unseen = visible ? undefined : setTimeout(() => {
        // One whose token Peek is reading is about to end, and without a connection another one would hang too.
        hurry = () => { if (!exchanging && deviceOnline()) hangs?.(); };
        if (waiting) hurry();
      }, UNSEEN_MS - waited);
      const check: Check = {
        visible, over: false, end,
        remove: () => {
          fail('other');
          checks.delete(check);
          if (widget !== null) window.turnstile?.remove(widget);
          place.remove();
        },
      };
      function fail(reason: VerificationReason) {
        if (check.over) return;
        end();
        if (visible && reason !== 'other') trackAction('door-verification-shown', 'error', undefined, reason);
        if (WIDGET_FAILED(reason)) shown = true;
        reject(new LookupVerificationError(reason));
      }
      function end() {
        check.over = true;
        clearTimeout(timer);
        clearTimeout(unseen);
        if (!visible) hurry = null;
      }
      checks.add(check);
      first ??= check;
      container.append(place);
      widget = window.turnstile!.render(place, {
        sitekey: key,
        action: 'parcel_lookup',
        appearance: visible ? 'always' : 'interaction-only',
        theme: 'auto',
        // Cloudflare draws "zh" in Traditional characters.
        language: language === 'zh' ? 'zh-cn' : language,
        'response-field': false,
        callback: (token: string) => {
          if (exchanging || disposed) return;
          exchanging = true;
          reading = reading.then(async () => {
            if (disposed || lookupProof()) return;
            const read = await exchange(token).catch((error: unknown) => error instanceof LookupVerificationError ? error.reason : 'unanswered');
            if (typeof read === 'string') fail(read);
            else if (!disposed) pass(check, read);
          }).finally(() => { exchanging = false; });
        },
        'error-callback': (code: unknown) => { fail(widgetFailure(code)); return true; },
        'expired-callback': () => fail('timeout'),
        'timeout-callback': () => fail('timeout'),
        'before-interactive-callback': () => {
          if (quiet) return fail('other');
          if (visible) return;
          const others = [...checks].filter((other) => other !== check);
          // The shown one is in view already: one box is enough. One that has failed makes room for this one.
          if (others.length && (check.over || others.some((other) => !other.over))) return queueMicrotask(check.remove);
          for (const other of others) queueMicrotask(other.remove);
          // The reader has the box in view: it stays for as long as any check may take.
          clearTimeout(unseen);
          hurry = null;
          show();
        },
      });
    });
  }

  /** One go: a check and, once, a shown one when a number waits for a check that nobody saw and that was cut off or hangs. */
  async function go(): Promise<string | null> {
    if (lookupProof()) return lookupProof();
    if (key === null) return null;
    const proof = new Promise<string>((resolve) => { passed = resolve; });
    const hung = new Promise<never>((_, reject) => { hangs = () => reject(new LookupVerificationError('timeout')); });
    first = null;
    seen = false;
    if (shown) show();
    try {
      const one = start(shown);
      return await Promise.race([proof, one, hung]).catch((error: unknown) => {
        const reason = error instanceof LookupVerificationError ? error.reason : 'other';
        if (seen || !waiting || disposed || !CUT_OFF(reason) || !deviceOnline()) throw error;
        trackAction('door-verification-again', undefined, undefined, reason);
        show();
        const other = start(true);
        // Both have to fail, and the one its reader saw says why.
        return Promise.race([proof, Promise.any([one, other]).catch(() => other)]);
      });
    } catch (error) {
      throw new LookupVerificationError(error instanceof LookupVerificationError ? error.reason : 'other', seen);
    } finally {
      passed = hangs = null;
    }
  }

  function run(refresh = false) {
    if (refresh && key === null) key = undefined;
    if (!pending) pending = go().finally(() => { pending = null; });
    return pending;
  }
  const mounted: Checker = { run, wait, proved };
  checker = mounted;
  return {
    warm: () => { void run().catch(() => undefined); },
    dispose: () => {
      disposed = true;
      clearTimeout(resting);
      rest();
      for (const check of checks) check.remove();
      if (checker === mounted) checker = null;
    },
  };
}

/**
 * Checks the browser on a page whose field opens the landing, while someone writes in it: the proof waits in this tab's
 * session storage for the lookup the landing sends. Nothing shows. A check that isn't over when the landing opens in the
 * page's place goes on under it, and the landing waits for it. Where Cloudflare wants its box ticked, or the check fails,
 * takes long or ends with its document, the landing runs its own, as if there had been none.
 */
export function verifyLookupAhead(language: string): void {
  // A form on the page runs its own.
  if (lookupProof() || ahead || checker) return;
  const container = document.createElement('div');
  // Within the window, as the landing's is: a browser slows down what a frame outside it does.
  container.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:0';
  document.body.append(container);
  const mounted = mountLookupVerification(container, language, { quiet: true });
  const over = watchLookupProof().catch(() => undefined).then(() => {
    ahead = null;
    mounted.dispose();
    container.remove();
    checker?.proved();
  });
  ahead = { began: Date.now(), over };
}
