import { SERVER_UPDATE_MESSAGE } from '../store/apiRepo';

/**
 * Listens for the service worker's word that a push told of new state (public/push-sw.js), with the link it was
 * about when the push names one. Returns the way to stop.
 */
export function onServerUpdate(listener: (linkId: string | null) => void): () => void {
  const worker = typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? navigator.serviceWorker : null;
  if (typeof worker?.addEventListener !== 'function') return () => undefined;
  const onMessage = (event: MessageEvent) => {
    if (event.data?.type !== SERVER_UPDATE_MESSAGE) return;
    listener(typeof event.data.linkId === 'string' ? event.data.linkId : null);
  };
  worker.addEventListener('message', onMessage);
  worker.startMessages?.();
  return () => worker.removeEventListener('message', onMessage);
}
