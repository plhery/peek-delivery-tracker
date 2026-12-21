import 'server-only';

import { AdapterRegistry, TrawlClient, REGISTRY, proxyEgressPool, type AdapterEnvironment } from 'universal-parcel-scraper/node';
import { recordTrackingProxyBytes } from './metrics';
import { reportTrackingBrowser } from './observability';
import { hostStepRecorder } from './stepRecorder';
import { trackingProxyFetcher } from './trackingProxy';

/**
 * The browser service's client, telling the running check when a call can open a browser: every call but a plain
 * HTTP request (`maxTier: 1`), which some adapters send through the service only for its network path. Out-for-delivery
 * checks run less often while the parcel's lookups open a browser (trackingSync.ts).
 */
export class HostTrawlClient extends TrawlClient {
  override scrape(...[request, options]: Parameters<TrawlClient['scrape']>): ReturnType<TrawlClient['scrape']> {
    if (request.maxTier !== 1) reportTrackingBrowser();
    return super.scrape(request, options);
  }

  override solve(...[url, options]: Parameters<TrawlClient['solve']>): ReturnType<TrawlClient['solve']> {
    reportTrackingBrowser();
    return super.solve(url, options);
  }
}

const processFetchers = globalThis as typeof globalThis & { __deliveryTrackingFetchers?: Map<string, typeof fetch | undefined> };

/**
 * The process's tracking fetcher for these proxy settings, made once. The scraper keeps DPD's app session for each
 * fetcher, so the lookups of every registry and tracker read DPD through the session `warmDpdSession` keeps open
 * (instrumentation-node.ts), and each proxy route keeps its connections. On globalThis: route bundles load their
 * own copy of this module.
 */
function hostFetcher(env: Record<string, string | undefined>): typeof fetch | undefined {
  const key = JSON.stringify([env.TRACKING_US_PROXY_URL, env.TRACKING_US_PROXY_HOSTS, env.TRACKING_PROXY_ROUTES]);
  const fetchers = processFetchers.__deliveryTrackingFetchers ??= new Map();
  if (!fetchers.has(key)) fetchers.set(key, trackingProxyFetcher(env, fetch, recordTrackingProxyBytes));
  return fetchers.get(key);
}

/** An HTTP(S) proxy origin, the only form the browser service takes for a read's proxy. */
function browserProxyOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !!url.hostname && ['', '/'].includes(url.pathname) && !url.search && !url.hash;
  } catch {
    return false;
  }
}

/**
 * The process environment with Correios' second browser window. The Correios adapter reads in the browser service
 * through `CORREIOS_BROWSER_PROXY_URL` when the service's own window for Correios has no turn free, so the service
 * reads Correios twice as often. Unset, it takes the first address of the datacenter plan
 * (`TRACKING_DATACENTER_PROXY_URLS`), billed flat, so no proxy is set twice; `CORREIOS_DATACENTER_EXIT=off` leaves
 * Correios one window. The address carries only those browser reads: the adapter sends its own requests and its
 * service's own window from the server.
 */
export function withCorreiosBrowserProxy(env: Record<string, string | undefined>): Record<string, string | undefined> {
  if (env.CORREIOS_BROWSER_PROXY_URL?.trim() || env.CORREIOS_DATACENTER_EXIT?.trim().toLowerCase() === 'off') return env;
  const exit = (env.TRACKING_DATACENTER_PROXY_URLS ?? '').split(/[\s,]+/).find(browserProxyOrigin);
  return exit ? { ...env, CORREIOS_BROWSER_PROXY_URL: exit } : env;
}

/**
 * The environment with the address the Temu adapter opens a shared page through once Temu asks the server's own for its
 * puzzle (`TEMU_ORDER_BROWSER_PROXY_URL`): unset, the last address of the datacenter plan, away from Correios' first.
 */
export function withTemuBrowserProxy(env: Record<string, string | undefined>): Record<string, string | undefined> {
  if (env.TEMU_ORDER_BROWSER_PROXY_URL?.trim()) return env;
  const exit = (env.TRACKING_DATACENTER_PROXY_URLS ?? '').split(/[\s,]+/).filter(browserProxyOrigin).pop();
  return exit ? { ...env, TEMU_ORDER_BROWSER_PROXY_URL: exit } : env;
}

/**
 * The environment this server hands to every carrier adapter: the private
 * browser service and local Chromium when configured, the telemetry sinks,
 * and the process environment for provider-specific flags. Adapters never
 * read secrets; the environment carries only what the package documents.
 */
export function hostAdapterEnvironment(env: Record<string, string | undefined> = process.env): AdapterEnvironment {
  const trawlUrl = env.FLARESOLVERR_URL?.trim();
  const datacenterUrl = env.FEDEX_DATACENTER_TRAWL_URL?.trim();
  return {
    fetcher: hostFetcher(env),
    trawlRoutes: datacenterUrl ? { 'fedex-datacenter': new HostTrawlClient(datacenterUrl) } : undefined,
    trawl: trawlUrl ? new HostTrawlClient(trawlUrl) : null,
    browserExecutablePath: env.TRACKING_CHROMIUM_CDP_URL?.trim() || env.TRACKING_CHROMIUM_PATH?.trim() || null,
    recorder: hostStepRecorder(),
    env: withTemuBrowserProxy(withCorreiosBrowserProxy(env)),
  };
}

type EgressPool = ReturnType<typeof proxyEgressPool>;
const processPools = globalThis as typeof globalThis & { __deliveryTrackingDatacenter?: Map<string, EgressPool> };

/**
 * The process's egresses through the datacenter proxy plan (`TRACKING_DATACENTER_PROXY_URLS`), made once, as the
 * fetcher is: each keeps its connections. Their tunnels are not routes, so the residential meter leaves them out.
 */
function datacenterPool(env: Record<string, string | undefined>): EgressPool {
  const urls = env.TRACKING_DATACENTER_PROXY_URLS?.trim() ?? '';
  const pools = processPools.__deliveryTrackingDatacenter ??= new Map();
  if (!pools.has(urls)) pools.set(urls, proxyEgressPool(urls, 'datacenter'));
  return pools.get(urls)!;
}

/**
 * The universal providers' environment: the host's, with the datacenter pool ParcelsApp reads whole lookups
 * through. The carriers' registry keeps the host's alone: Poste Italiane reads that pool too.
 */
export function universalAdapterEnvironment(env: Record<string, string | undefined> = process.env): AdapterEnvironment {
  const pool = datacenterPool(env);
  return { ...hostAdapterEnvironment(env), ...(pool.length ? { egressPools: { datacenter: pool } } : {}) };
}

export function createAdapterRegistry(environment: AdapterEnvironment = hostAdapterEnvironment()): AdapterRegistry {
  return new AdapterRegistry(REGISTRY, environment);
}
