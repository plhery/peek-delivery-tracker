import { use, useEffect, useSyncExternalStore } from 'react';
import { type CodeReloadCause, noteCodeReload } from './codeReloads';
import { claimReload } from './pageReload';
import { StillToCome } from './stillToCome';

/** How long to wait before asking again for code that could not be fetched. */
const RETRY_MS = [1_000, 3_000];
const RELOAD_KEY = 'sdt.code-reload.v1';
const RELOAD_EVERY_MS = 60_000;

const reloadPage = () => window.location.reload();

/**
 * After a deployment the page's own files may be gone: a reload brings the new page, at most once a minute. The page
 * it brings counts it, with its `cause`. Whether the page is reloading.
 */
export function reloadForNewCode(cause: CodeReloadCause, reload: () => void = reloadPage): boolean {
  if (!claimReload(RELOAD_KEY, RELOAD_EVERY_MS)) return false;
  noteCodeReload(cause);
  reload();
  return true;
}

const reloadForScreens = () => { reloadForNewCode('screens'); };

const never = () => () => undefined;
const alive = () => false;
const arrivingFromServer = () => true;

export interface LaterCode<Code> {
  /** The code is here: every page waiting for it draws with it. A page that opens on these screens says so as it loads. */
  provide(code: Code): void;
  /** Fetches the code once. A failed fetch is forgotten, so the next call tries again. */
  load(): Promise<void>;
  /** The code, once it is here. */
  read(): Code | undefined;
  /** The code, for a page that can't be drawn without it: until it is here the page is held back, and it is asked for. */
  need(): Code;
  /** Fetches the code, and tries again as `useCode` does; when it keeps failing, reloads the page. Settles once the code is here. */
  insist(): Promise<void>;
  /** Settles once a fetch asked for so far is over, whether it brought the code or not; at once when none was asked for. */
  settled(): Promise<void>;
  /**
   * The code, once it is here; fetched when `wanted`. A fetch that fails is
   * tried again, and when the browser comes back online; when it keeps
   * failing, `giveUp` reloads the page.
   */
  useCode(wanted: boolean, giveUp?: () => void): Code | undefined;
  /**
   * Holds the page back until the code asked for at the start is here, so a
   * browser that opens on these screens comes alive on them, as it did when
   * every page carried their code. Any other page never waits.
   */
  useEarly(): void;
}

/**
 * Screens whose code a page comes without: it is fetched when one of them is
 * about to show. A browser that `expected` says will open on them asks for
 * it as soon as the page's own code runs.
 */
export function laterCode<Code>(fetchCode: () => Promise<Code>, expected: () => boolean): LaterCode<Code> {
  let code: Code | undefined;
  let loading: Promise<void> | undefined;
  let failures = 0;
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  };
  const read = () => code;
  let came: () => void;
  const arrival = new Promise<void>((resolve) => { came = resolve; });

  function provide(provided: Code): void {
    code = provided;
    failures = 0;
    came();
    for (const listener of listeners) listener();
  }

  function load(): Promise<void> {
    if (code) return Promise.resolve();
    return loading ??= fetchCode().then(provide, (error: unknown) => {
      loading = undefined;
      throw error;
    });
  }

  /** Asks until the code is here, as `useCode` says. Returns what stops asking. */
  function pursue(giveUp: () => void): () => void {
    // Kept: the code may come once the page is gone, as between two test files.
    const page = window;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const attempt = () => {
      load().then(stop, () => {
        if (stopped || code || navigator.onLine === false) return;
        const wait = RETRY_MS[failures++];
        if (wait === undefined) giveUp();
        else timer = setTimeout(attempt, wait);
      });
    };
    function stop() {
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      page.removeEventListener('online', attempt);
    }
    attempt();
    page.addEventListener('online', attempt);
    return stop;
  }

  let insisting = false;
  function insist(): Promise<void> {
    if (!code && !insisting && typeof window !== 'undefined') {
      insisting = true;
      pursue(reloadForScreens);
    }
    return arrival;
  }

  // It never fails: a page whose code could not be fetched comes alive without it, and asks again when a screen needs it.
  const early = typeof window !== 'undefined' && expected() ? load().catch(() => undefined) : null;

  return {
    provide,
    load,
    read,
    insist,
    need() {
      if (code) return code;
      throw new StillToCome('This code is still on its way', arrival, insist);
    },
    settled: () => (loading ?? Promise.resolve()).then(() => undefined, () => undefined),
    useCode(wanted, giveUp = reloadForScreens) {
      const loaded = useSyncExternalStore(subscribe, read, read);
      useEffect(() => {
        if (wanted && !loaded) return pursue(giveUp);
      }, [wanted, loaded, giveUp]);
      return loaded;
    },
    useEarly() {
      // Only a page still coming alive is held back, with what the server drew standing in place. One that is alive
      // draws at once, and waits where its screens say.
      const arriving = useSyncExternalStore(never, alive, arrivingFromServer);
      if (early && arriving) use(early);
    },
  };
}
