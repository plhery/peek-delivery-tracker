/** How long a reload asked for by hand waits for a new build to be here: a line too slow for it reopens this one. */
const NEW_BUILD_WAIT_MS = 5_000;

/**
 * Done once a reload opens the newest build there is. The worker answers with the build it keeps, so one still on its
 * way, or that the browser has not asked for yet, comes first; without one, or offline, nothing is waited for.
 */
export async function newestBuildReady(
  serviceWorker: Pick<ServiceWorkerContainer, 'getRegistration'> | null =
    ('serviceWorker' in navigator ? navigator.serviceWorker : null),
): Promise<void> {
  const taken = async () => {
    const registration = await serviceWorker?.getRegistration();
    // Before a first installation the page came from the server, which a reload asks again.
    if (!registration?.active) return;
    const coming = () => registration.installing ?? registration.waiting;
    if (!coming()) await registration.update();
    const worker = coming();
    while (worker && worker.state !== 'activated' && worker.state !== 'redundant') {
      await new Promise((resolve) => { worker.addEventListener('statechange', resolve, { once: true }); });
    }
  };
  await Promise.race([taken().catch(() => undefined), new Promise((resolve) => { setTimeout(resolve, NEW_BUILD_WAIT_MS); })]);
}
