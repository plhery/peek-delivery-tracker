import type { Instrumentation } from 'next';
import { settingReason } from './src/server/settingError';

export async function register(): Promise<void> {
  // Keep Node-only imports inside a positive runtime branch so Next's Edge
  // compiler can eliminate them before resolving their built-in dependencies.
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    let observability: typeof import('./src/server/observability') | null = null;
    try {
      observability = await import('./src/server/observability');
      observability.initObservability();
      await import('./instrumentation-node');
    } catch (error) {
      // A setting's message names what is wrong with it, which a deployment without Sentry learns only from this line.
      const reason = settingReason(error);
      if (observability) {
        observability.logOperationalEvent('server_startup_failed', {
          error_type: observability.errorType(error),
          ...(reason ? { reason } : {}),
        }, 'error');
        observability.captureOperationalError(error, {
          component: 'server',
          operation: 'startup',
        });
        await observability.flushObservability();
      } else {
        console.error(JSON.stringify({
          timestamp: new Date().toISOString(),
          level: 'error',
          event: 'server_startup_failed',
          error_type: error instanceof Error ? error.name : typeof error,
          ...(reason ? { reason } : {}),
        }));
      }
      // Next logs rejected instrumentation hooks but may leave its listener alive.
      // A partially initialized delivery worker must never pass container startup.
      process.exit(1);
    }
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  _request,
  context,
) => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const observability = await import('./src/server/observability');
    observability.captureOperationalError(error, {
      component: 'next-server',
      operation: 'request_error',
      route: context.routePath,
      routeType: context.routeType,
      // A parcel link's address is a capability, and so is the address an email's unsubscribe header posts to. A number
      // named in the path stays out of reports as it stays out of the logs.
      withoutRequest: context.routePath.startsWith('/p/') || context.routePath.startsWith('/track/') || context.routePath.startsWith('/api/email/'),
    });
    await observability.flushObservability(500);
  }
};
