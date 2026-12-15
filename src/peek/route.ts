import { useSyncExternalStore } from 'react';
import { isLandingPath, LANDING_PATH } from '../lib/experience';
import { cleanLinkText, MAX_GIFT_FROM_LENGTH, MAX_GIFT_NOTE_LENGTH } from './linkModel';
import { cleanParcelName } from './recents';
import { shopName } from '../lib/shops';
import { SAMPLE_LINK_ID, SAMPLE_PATH } from './sample';

const eventName = 'peek-route-change';

/** Pip carries this name on the front door and on the parcel page, so the browser can move it between them. */
export const PIP_TRANSITION_NAME = 'peek-pip';

/**
 * The link id in a `/p/<id>` address, or null anywhere else. Any id makes a
 * parcel address: a malformed one opens the same unavailable page as a
 * forgotten one. The sample parcel has an address of its own.
 */
export function parcelLinkIdFromPath(pathname: string): string | null {
  if (pathname === SAMPLE_PATH || pathname === `${SAMPLE_PATH}/`) return SAMPLE_LINK_ID;
  const segment = /^\/p\/([^/]+)\/?$/.exec(pathname)?.[1];
  if (!segment) return null;
  let id = segment;
  try { id = decodeURIComponent(segment); } catch { /* The segment as written is as malformed as any. */ }
  // Only the sample's own address shows the sample.
  return id === SAMPLE_LINK_ID ? 'unavailable' : id;
}

export function parcelLinkPath(id: string): string {
  return id === SAMPLE_LINK_ID ? SAMPLE_PATH : `/p/${encodeURIComponent(id)}`;
}

/** A parcel's own address, to share or copy. It never carries the name. */
export function parcelLinkURL(id: string, origin = window.location.origin): string {
  return new URL(parcelLinkPath(id), origin).href;
}

/**
 * A link's words: its public name, the shop it came from and its protected gift message. Older links
 * carried the name and the message in the fragment; new gift links fetch them from the server.
 */
export interface LinkWords {
  name: string | null;
  note: string | null;
  from: string | null;
  /** Left out by links made before a link could name its shop. */
  shop?: string | null;
}

const NO_WORDS: LinkWords = { name: null, note: null, from: null };
const WORD_KEYS = { n: 'name', s: 'shop', g: 'note', f: 'from' } as const;
/** The owner key a page hands the iPhone app in `#k=<key>`. The web has its own copy and never reads it. */
const OWNER_KEY_WORD = 'k';

/**
 * Reads `#n=<name>&s=<shop>&g=<note>&f=<from>`, passing over the `k` of a link meant
 * for the iPhone app. A part that is not one of these makes the whole `#`
 * someone else's.
 */
export function linkWordsFromHash(hash: string): LinkWords {
  if (!hash.startsWith('#') || hash.length < 2) return NO_WORDS;
  const words: LinkWords = { ...NO_WORDS };
  for (const part of hash.slice(1).split('&')) {
    const at = part.indexOf('=');
    const key = at < 0 ? '' : part.slice(0, at);
    if (key === OWNER_KEY_WORD) continue;
    if (!Object.hasOwn(WORD_KEYS, key)) return NO_WORDS;
    let value: string;
    try { value = decodeURIComponent(part.slice(at + 1)); } catch { continue; }
    const word = WORD_KEYS[key as keyof typeof WORD_KEYS];
    words[word] = word === 'name' ? cleanParcelName(value) : word === 'shop' ? shopName(value)
      : cleanLinkText(value, word === 'note' ? MAX_GIFT_NOTE_LENGTH : MAX_GIFT_FROM_LENGTH);
  }
  return words;
}

/**
 * The fragment without the owner key a link meant for the iPhone app carried,
 * so a copy or a share of the address never gives it away. Any other fragment
 * comes back as it is.
 */
export function hashWithoutOwnerKey(hash: string): string {
  if (!hash.startsWith('#')) return hash;
  const parts = hash.slice(1).split('&');
  const kept = parts.filter((part) => !part.startsWith(`${OWNER_KEY_WORD}=`));
  if (kept.length === parts.length) return hash;
  return kept.length ? `#${kept.join('&')}` : '';
}

/** The name a link carries in its `#n=<name>` part, which never reaches a server. */
export function linkNameFromHash(hash: string): string | null {
  return linkWordsFromHash(hash).name;
}

/** A parcel's address with an optional public name and shop. Gift messages are never written into URLs. */
export function parcelShareURL(id: string, words: Partial<LinkWords> = {}, origin = window.location.origin): string {
  const name = cleanParcelName(words.name);
  const shop = shopName(words.shop);
  const fragment = [name && `n=${encodeURIComponent(name)}`, shop && `s=${encodeURIComponent(shop)}`].filter(Boolean).join('&');
  return parcelLinkURL(id, origin) + (fragment ? `#${fragment}` : '');
}

/** The name in the open link's address. The address keeps it: a reload or a share still has it. */
export function linkNameFromLocation(): string | null {
  return typeof window === 'undefined' ? null : linkNameFromHash(window.location.hash);
}

function subscribe(notify: () => void) {
  window.addEventListener(eventName, notify);
  window.addEventListener('popstate', notify);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener('popstate', notify);
  };
}

const current = () => parcelLinkIdFromPath(window.location.pathname) ?? '';

/**
 * The link id of the parcel page the address shows, or null. `serverId` is
 * the id the server rendered the page for, so the first paint already is the
 * parcel page.
 */
export function useParcelLinkRoute(serverId: string | null = null): string | null {
  return useSyncExternalStore(subscribe, current, () => serverId ?? '') || null;
}

const atLanding = () => isLandingPath(window.location.pathname);

/**
 * Whether the address is one of the landing's own (`/home`, or a language's
 * such as `/de`), where the landing shows to someone signed in too.
 * `serverLanding` says the server rendered such an address.
 */
export function useLandingRoute(serverLanding = false): boolean {
  return useSyncExternalStore(subscribe, atLanding, () => serverLanding);
}

/** Shows the landing at its own address, without leaving the page. Back returns to where the reader was. */
export function openLanding(): void {
  window.history.pushState(null, '', LANDING_PATH);
  // Told the way the browser tells a step in the history, so everything that follows the address hears it.
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** In the history's state of a parcel page: how many steps back the front door it was opened from stands. */
const DOOR_STEPS = 'peekDoorSteps';
const doorSteps = (): number => {
  const steps: unknown = (window.history.state as Record<string, unknown> | null)?.[DOOR_STEPS];
  return typeof steps === 'number' && steps > 0 ? steps : 0;
};

/** What a page was opened from, for the page to grow out of. */
let opener: { id: string; element: HTMLElement } | null = null;

/**
 * Shows a parcel's page at its own address. Back returns to where the visitor was.
 * `from` is the card, or Pip, the visitor opened it with.
 */
export function openParcelLink(id: string, { replace = false, from }: { replace?: boolean; from?: HTMLElement } = {}): void {
  opener = from ? { id, element: from } : null;
  if (replace) window.history.replaceState(window.history.state, '', parcelLinkPath(id));
  else {
    // One page opened from another stands one step further from the door.
    const fromPage = parcelLinkIdFromPath(window.location.pathname) !== null;
    const steps = fromPage ? doorSteps() && doorSteps() + 1 : 1;
    window.history.pushState(steps ? { [DOOR_STEPS]: steps } : null, '', parcelLinkPath(id));
  }
  window.dispatchEvent(new Event(eventName));
}

/** The element the page of this parcel was opened with, until another page opens or it is forgotten. */
export function parcelLinkOpener(id: string): HTMLElement | null {
  return opener?.id === id ? opener.element : null;
}

export function forgetParcelLinkOpener(): void {
  opener = null;
}

/**
 * Leaves the parcel page, or the landing's own address: for the front door, or the deliveries of someone signed in.
 * `state` goes with the new step in the history.
 */
export function leaveParcelLink(path = '/', state: unknown = null): void {
  window.history.pushState(state, '', path);
  window.dispatchEvent(new Event(eventName));
}

/** Closes a page that lies over the front door: back to the door's own step in the history, where there is one. */
export function closeParcelLink(): void {
  const steps = doorSteps();
  if (steps) window.history.go(-steps);
  else leaveParcelLink();
}
