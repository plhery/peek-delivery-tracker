import 'server-only';

import { createHmac } from 'node:crypto';
import { BlockList, isIP } from 'node:net';
import { clientIp } from './api';
import { lookupCountry } from './lookupCountry';
import type { LookupClient } from './metrics';

/**
 * Automated browsers the lookups without an account turn away beside the browser check, some of which pass it. Each
 * rule names one known visitor as narrowly as its traffic allows, and `automated_browsers_refused_total` counts it. The
 * notice they get, as anyone whose check fails, leads to the MCP server, which takes assistants with an account.
 */
export type AutomatedRule = 'declared' | 'webdriver' | 'linux_screen' | 'second_try';

type Headed = Pick<Request, 'headers'>;

/**
 * Headers that say a request comes from an automated browser: those Cloudflare's Browser Run adds to every request its
 * browsers make, which their users cannot remove, and the agent of a Web Bot Auth signature.
 */
const AGENT_HEADERS = ['cf-brapi-request-id', 'cf-brapi-devtools', 'cf-biso-devtools', 'cf-biso-request-id', 'signature-agent'];
/** User-agents that say so: Chrome without a window, and Meta's assistant when it reads a page without a browser. */
const AGENT_NAMES = /\bHeadlessChrome\/|\bMuse-PersonalAgent\b/i;
/** The one screen of an automated Chrome on desktop Linux that passes the browser check, which no reader's has. */
const AUTOMATED_LINUX_SCREEN = '1364x1024';
/** Chrome itself on Windows or desktop Linux, as Muse's browser presents itself: Edge, Opera and others add their name. */
const DESKTOP_CHROME = /\((?:Windows NT|X11; Linux)[^)]*\).*\bChrome\/[\d.]+ Safari\/[\d.]+$/;

/** Cloudflare's networks that Muse, Meta's assistant, browses from first. */
const museNetworks = new BlockList();
museNetworks.addSubnet('2606:54c1::', 32, 'ipv6');
museNetworks.addSubnet('104.29.0.0', 16, 'ipv4');
/** How long after its refusal there the same lookup from elsewhere counts as Muse's: nearly all come within 5 minutes. */
const SECOND_TRY_MS = 5 * 60_000;
/** Refused lookups remembered at once; past this the first goes. */
const MOST_REFUSED = 10_000;

const userAgent = (request: Headed) => request.headers.get('user-agent') ?? '';

/** Whether the request itself says it comes from an automated browser. */
function declared(request: Headed): boolean {
  return AGENT_HEADERS.some((name) => request.headers.has(name)) || AGENT_NAMES.test(userAgent(request));
}

function linuxChrome(request: Headed): boolean {
  const agent = userAgent(request);
  return /\bLinux\b/.test(agent) && /\bChrome\/\d/.test(agent) && !/Android|CrOS/.test(agent);
}

function onMuseNetwork(request: Headed): boolean {
  const ip = clientIp(request);
  const version = isIP(ip);
  return version !== 0 && museNetworks.check(ip, version === 6 ? 'ipv6' : 'ipv4');
}

/**
 * Who a lookup without an account comes from, for `lookup_proof_total`: `agent` when it says it is automated, `muse`
 * for Chrome on Windows or Linux on the networks Meta's assistant browses from, `linux_chrome` for any other Chrome on
 * desktop Linux, which most automated visitors present (a few readers too), and `other` for the rest, readers and the
 * apps.
 */
export function lookupClient(request: Headed): LookupClient {
  if (declared(request)) return 'agent';
  if (DESKTOP_CHROME.test(userAgent(request)) && onMuseNetwork(request)) return 'muse';
  return linuxChrome(request) ? 'linux_chrome' : 'other';
}

/** What a page says of its browser as it asks for a proof: the size of its screen, and whether software drives it. */
export interface BrowserSigns {
  screen?: unknown;
  automated?: unknown;
}

/** The rule that refuses this browser a proof, or null. What the page says is compared here and never kept. */
export function automatedBrowser(request: Headed, signs: BrowserSigns): AutomatedRule | null {
  if (declared(request)) return 'declared';
  if (signs.automated === true) return 'webdriver';
  return signs.screen === AUTOMATED_LINUX_SCREEN && linuxChrome(request) ? 'linux_screen' : null;
}

// Next can bundle the lookup and detection routes apart, each with its own copy of this module: the refused lookups
// live on globalThis, so the process has one list.
const globalRefused = globalThis as typeof globalThis & { __museRefusedLookups?: Map<string, number> };

/** A lookup as the same browser would make it again from elsewhere: its number, user-agent and country, as a keyed hash. */
function lookupKey(secret: string, request: Headed, trackingNumber: string): string {
  const number = trackingNumber.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  return createHmac('sha256', secret)
    .update(`muse-lookup-v1\n${number}\n${userAgent(request)}\n${lookupCountry(request) ?? ''}`).digest('base64url');
}

/**
 * Remembers for 5 minutes a lookup refused for want of a proof on the networks Muse browses from. Refused there, Muse
 * makes the same lookup again from a home connection, where its browser passes the check (`museSecondTry`).
 */
export function noteMuseRefusal(secret: string, request: Headed, trackingNumber: string, now = Date.now()): void {
  if (!DESKTOP_CHROME.test(userAgent(request)) || !onMuseNetwork(request)) return;
  const refused = globalRefused.__museRefusedLookups ??= new Map();
  const key = lookupKey(secret, request, trackingNumber);
  // The oldest come first, since each is kept as long as the others.
  refused.delete(key);
  for (const [kept, until] of refused) {
    if (until > now && refused.size < MOST_REFUSED) break;
    refused.delete(kept);
  }
  refused.set(key, now + SECOND_TRY_MS);
}

/**
 * Whether this is Muse's second try at a lookup: the same number, from the same browser and country, on another
 * network, within 5 minutes of its refusal. A try refused here does not count as a refusal, so the 5 minutes never
 * grow and a person who meets the rule waits no longer than that.
 */
export function museSecondTry(secret: string, request: Headed, trackingNumber: string, now = Date.now()): boolean {
  const refused = globalRefused.__museRefusedLookups;
  if (!refused?.size || !DESKTOP_CHROME.test(userAgent(request)) || onMuseNetwork(request)) return false;
  return (refused.get(lookupKey(secret, request, trackingNumber)) ?? 0) > now;
}

/** The system a user-agent, or the platform hint, names. */
function system(value: string): string {
  if (/Android/i.test(value)) return 'android';
  if (/Windows/i.test(value)) return 'windows';
  if (/iPhone|iPad|\biOS\b/i.test(value)) return 'ios';
  if (/Mac/i.test(value)) return 'mac';
  if (/CrOS|Chrome OS|Chromium OS/i.test(value)) return 'chromeos';
  return /Linux/i.test(value) ? 'linux' : 'other';
}

/** The browser its client hints name (`Sec-CH-UA`): `chromium` when they name no product built on it, `none` without hints. */
function brand(hints: string | null): string {
  if (!hints) return 'none';
  if (/"Google Chrome"/.test(hints)) return 'chrome';
  if (/"Microsoft Edge"/.test(hints)) return 'edge';
  // Beside Chromium, a browser lists its own name and one made up to keep servers from reading the list strictly.
  const names = [...hints.matchAll(/"((?:[^"\\]|\\.)*)";\s*v=/g)].map(([, name = '']) => name);
  const own = names.filter((name) => name !== 'Chromium' && !/not.*brand/i.test(name));
  return own.length ? 'other' : names.includes('Chromium') ? 'chromium' : 'other';
}

/**
 * The kind of browser, in fixed words, for the logs of the browser check: the system its user-agent names and the one
 * its hints name, which differ when it pretends, and its brand. No rule reads them.
 */
export function browserKind(request: Headed): Record<string, string> {
  const platform = request.headers.get('sec-ch-ua-platform');
  return {
    system: system(userAgent(request)),
    hinted_system: platform ? system(platform) : 'none',
    brand: brand(request.headers.get('sec-ch-ua')),
  };
}
