import { startBackgroundServices } from './src/server/background';
import { emailSettings } from './src/server/email/config';
import { keepAdapterHolds, warmDpdSession } from 'universal-parcel-scraper/node';
import { preloadPlaces } from 'universal-parcel-scraper/places';
import { hostAdapterEnvironment } from './src/server/adapterRegistry';
import { adapterHoldStore, logAdapterHoldsTakenUp } from './src/server/adapterHolds';
import { keepPeekAiModel } from './src/server/peekAi';
import { shippedPeekAiModel } from './src/server/peekAiShipped';
import { dpdSessionStore, logDpdSession } from './src/server/dpdSessions';
import { serviceClient } from './src/server/runtime';
import { startMigrationCheck } from './src/server/migrationCheck';
import { installShutdownHandlers } from './src/server/shutdown';
import { canonicalOrigin, siteHosts } from './src/server/siteHosts';
import { turnstileSettings } from './src/server/lookupVerification';
import { nativeAttestSettings } from './src/server/nativeVerification';
import { appleSignInConfiguration } from './src/server/appleSignIn';
import { inboundEmailSettings } from './src/server/inboundEmail/settings';
import { assistantSettings } from './src/server/assistants/settings';
import { shopImportSettings } from './src/server/shopImport/settings';
import { reportProviderSetting } from './src/server/providerPolicy';

// A malformed host setting must stop the deployment, not send visitors elsewhere.
siteHosts();
// Nor may incomplete mail settings promise emails the server cannot send.
emailSettings();
inboundEmailSettings();
assistantSettings();
// And a malformed Import from shops pause would close it to everyone.
shopImportSettings();
turnstileSettings();
nativeAttestSettings();
appleSignInConfiguration();
// A provider name the setting misspells turns that provider off, and every one when it names no other: said at start.
reportProviderSetting();
// Invalid server-side credentials are a deployment failure. Let initialization
// fail so an orchestrator cannot mark a process healthy while tracking and
// notification work is silently disabled.
startBackgroundServices();
// A database that lacks the image's migrations is said in the log and in /health, and never stops the server
// (docs/SELF-HOSTING.md).
if (process.env.NODE_ENV === 'production') {
  const ledger = serviceClient();
  if (ledger) startMigrationCheck(ledger);
}
// Next installs its signal handlers before calling instrumentation. Coordinate
// durable work first, then delegate to those handlers for the HTTP drain.
const globalRuntime = globalThis as typeof globalThis & { __deliveryShutdownInstalled?: boolean };
if (process.env.NODE_ENV === 'production' && !globalRuntime.__deliveryShutdownInstalled) {
  installShutdownHandlers();
  globalRuntime.__deliveryShutdownInstalled = true;
}
// DPD Germany and DPD Switzerland read through a session that takes tens of seconds to
// open. On a public site the scraper keeps one open from now on, in the background, the
// database keeps it across deploys, and the log tells how each opening ended. The
// production servers CI starts have no canonical origin and send DPD nothing.
if (process.env.NODE_ENV === 'production' && canonicalOrigin()) {
  const client = serviceClient();
  warmDpdSession(hostAdapterEnvironment(), {
    ...(client ? { store: dpdSessionStore(client) } : {}),
    onSession: logDpdSession,
  });
  // The adapters' pauses and pacing (a direct step's rest, USPS's outage pause, Correios's read
  // window) outlive the deploy in the database, in the module instance the registries use.
  if (client) void logAdapterHoldsTakenUp(keepAdapterHolds(adapterHoldStore(client)));
  // Peek AI's model is trained apart and stored in the database: read now and every hour. A database
  // with none leaves the public one that comes with the code.
  if (client) keepPeekAiModel(client, { shipped: shippedPeekAiModel });
}
// Half a second of parsing belongs before the first parcel list, not in it.
if (process.env.NODE_ENV === 'production') setTimeout(() => {
  try {
    preloadPlaces();
  } catch {
    // The first request retries, and parcels load without places if it fails again.
  }
}, 1_000).unref();
