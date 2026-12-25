import 'server-only';

import { BROWSER_SOURCES, UNIVERSAL_SOURCES, carrierErrorKind } from 'universal-parcel-scraper';
import { recordProviderRefused } from './metrics';
import { captureProviderSetting, logOperationalEvent } from './observability';
import { selfPacedRefusal } from './trackingFailure';

/** A provider's name as the setting may spell it: whatever its case, spaces or hyphens. */
const spelled = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Every universal provider the scraper has: the default ones and those asked through a browser, Postal Ninja and
 * Track123 among them. Read from the scraper, so a provider it adds is known here without an app change.
 */
const PROVIDERS = [...new Set<string>([...UNIVERSAL_SOURCES, ...BROWSER_SOURCES])];
const KNOWN = new Set(PROVIDERS.map(spelled));
/** Providers Peek never asks, whatever the setting names. The scans one gave before stay with their parcels. */
const NOT_ASKED = new Set(['parcelsapp']);

/**
 * Whether checks and the Add preflight may ask `provider`, a universal provider, under
 * `setting`, the value of `TRACKING_UNIVERSAL_PROVIDERS`: every provider when it is unset
 * or empty, none for `none`, else the ones it names, separated by commas (`Ship24,
 * 17TRACK`). A name of no provider allows nobody, so a typo asks fewer providers, never more.
 */
export function providerAllowed(provider: string, setting: string | undefined): boolean {
  const names = (setting ?? '').split(',').map(spelled).filter(Boolean);
  return !setting?.trim() || names.includes(spelled(provider));
}

/**
 * The providers checks and the Add preflight ask, written as `setting` is: the ones it allows (`providerAllowed`)
 * except those Peek never asks (`NOT_ASKED`), `none` when that leaves nobody.
 */
export function askedProviders(setting = process.env.TRACKING_UNIVERSAL_PROVIDERS): string {
  return PROVIDERS.filter((provider) => !NOT_ASKED.has(spelled(provider)) && providerAllowed(provider, setting)).join(',') || 'none';
}

/** The names in `setting` that spell no provider, `none` aside, as written: each a provider the setting meant and turned off. */
export function unknownProviders(setting: string | undefined): string[] {
  return (setting ?? '').split(',').map((name) => name.trim())
    .filter((name) => name !== '' && spelled(name) !== 'none' && !KNOWN.has(spelled(name)));
}

const reportedKey = Symbol.for('peek.providerSettingReported');
const processScope = globalThis as typeof globalThis & { [reportedKey]?: true };

/**
 * At start, the names `TRACKING_UNIVERSAL_PROVIDERS` holds that spell no provider: logged, and reported to Sentry once
 * per process, with how many providers the setting still allows. The setting still allows only what it names. Nothing
 * else of it is logged or reported.
 */
export function reportProviderSetting(setting = process.env.TRACKING_UNIVERSAL_PROVIDERS): void {
  try {
    const unknown = unknownProviders(setting);
    if (!unknown.length || processScope[reportedKey]) return;
    processScope[reportedKey] = true;
    const asked = askedProviders(setting);
    const allowed = asked === 'none' ? 0 : asked.split(',').length;
    logOperationalEvent('provider_setting_unknown', { unknown: unknown.join(','), providers_allowed: allowed }, 'error');
    captureProviderSetting(unknown, allowed);
  } catch {
    // A warning about the setting must never stop the server.
  }
}

/**
 * The lookups each universal provider is sent in an hour, by every server together: the rate of its shared lease's
 * allowance (`acquire_tracking_provider`). The lease alone admits a lookup every five seconds, and a carrier's outage
 * sends its parcels to the providers together. The allowance holds half an hour of the limit, so a quiet provider takes
 * a burst, up to one and a half times its limit in a clock hour, and a busy one settles at its limit; a lookup it
 * refuses asks the next provider.
 *
 * Ordertracker is asked through its app's own endpoint, whose tolerance is unknown, about a few
 * carriers others also track: it takes less. 17TRACK's, Track123's and Postal Ninja's lookups are browser reads, the
 * last two the slowest; 17TRACK refused none of them at 120 an hour, and a refusal slows it down
 * (`REFUSAL_SLOWDOWN`). Ship24 could be lost with the least harm. UPU, the posts' own feed, has none.
 */
export const PROVIDER_HOURLY_LIMITS: Readonly<Record<string, number>> = {
  Ship24: 180, '17TRACK': 180, Ordertracker: 60, 'Postal Ninja': 40, Track123: 30,
};

/** A provider's hourly limit (`PROVIDER_HOURLY_LIMITS`), undefined for one without a limit. */
export function hourlyLimit(provider: string): number | undefined {
  return Object.hasOwn(PROVIDER_HOURLY_LIMITS, provider) ? PROVIDER_HOURLY_LIMITS[provider]! : undefined;
}

const SIX_HOURS = 6 * 60 * 60_000;

/**
 * Providers asked at a fraction of their limit for a while after they refuse the server (`providerRefused`), and what
 * a refusal is for each. 17TRACK asks for a verification it can't be given, or answers that it is asked too much; the
 * scraper's own pacing is no refusal. From the first refusal the provider takes half as many, and its allowance holds
 * half as many, until it has refused none for six hours.
 */
const REFUSAL_SLOWDOWN: Readonly<Record<string, { factor: number; ms: number; refusal: (error: unknown) => string | undefined }>> = {
  '17TRACK': {
    factor: 0.5, ms: SIX_HOURS,
    refusal: (error) => {
      const kind = carrierErrorKind(error);
      return kind === 'challenge' || (kind === 'rate_limited' && !selfPacedRefusal(error)) ? kind : undefined;
    },
  },
};

// When each provider last refused the server. Shared by every check in the process, however many bundles load this module.
const refusedKey = Symbol.for('peek.providerGuestRefusals');
const refusedScope = globalThis as typeof globalThis & { [refusedKey]?: Map<string, number> };
const refusals: Map<string, number> = refusedScope[refusedKey] ??= new Map();

/**
 * `error`, `provider`'s answer to one of this process's lookups at `at`, the provider's refusal of the server
 * (`REFUSAL_SLOWDOWN`): counted by its reason, and the provider slows down (`providerLimit`). Any other error is no
 * refusal and changes nothing.
 */
export function providerRefused(provider: string, error: unknown, at = Date.now()): void {
  const reason = Object.hasOwn(REFUSAL_SLOWDOWN, provider) ? REFUSAL_SLOWDOWN[provider]!.refusal(error) : undefined;
  if (!reason) return;
  refusals.set(provider, Math.max(at, refusals.get(provider) ?? at));
  recordProviderRefused(provider, reason);
}

/**
 * What a lookup states to `provider`'s hourly allowance: the limit (`hourlyLimit`), lowered while the provider recently
 * refused the server (`REFUSAL_SLOWDOWN`), and the lookups it leaves in the allowance when nobody waits for its answer
 * (`background`), a third of what the allowance holds, for the Adds and refreshes someone does wait for. Undefined for
 * a provider without a limit.
 */
export function providerLimit(provider: string, background: boolean, now = Date.now()):
  { limit: number; reserve: number } | undefined {
  const hourly = hourlyLimit(provider);
  if (hourly === undefined) return undefined;
  const slowdown = Object.hasOwn(REFUSAL_SLOWDOWN, provider) ? REFUSAL_SLOWDOWN[provider]! : undefined;
  const refused = refusals.get(provider);
  const limit = slowdown && refused !== undefined && now - refused < slowdown.ms ? Math.max(4, Math.floor(hourly * slowdown.factor)) : hourly;
  return { limit, reserve: background ? Math.floor(limit / 6) : 0 };
}
