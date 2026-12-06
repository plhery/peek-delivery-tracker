import { useCallback, useEffect, useState } from 'react';
import type { ApiParcelOrder } from '../../generated/apiContract';
import type { ApiAuth } from '../../lib/apiClient';
import { changeOrder, listOrders, ORDERS_CHANGED, removeOrder } from '../../lib/parcelOrdersApi';

/**
 * The account's orders without a tracking number yet, read when the list opens, comes back into view, and when one
 * is kept or becomes a parcel. Only an account keeps them: the demo and a guest's device have none.
 */
export function useParcelOrders(mode: string, auth: ApiAuth | undefined) {
  const [account, setAccount] = useState<ApiParcelOrder[]>([]);
  const orders = mode === 'api' && auth ? account : [];

  const read = useCallback((signal?: AbortSignal) => {
    if (mode !== 'api' || !auth) return;
    listOrders(auth, signal).then(setAccount, () => {
      // The list keeps the orders it showed; the next read tries again.
    });
  }, [mode, auth]);

  useEffect(() => {
    if (mode !== 'api' || !auth) return;
    const controller = new AbortController();
    read(controller.signal);
    const again = () => { if (document.visibilityState !== 'hidden') read(controller.signal); };
    window.addEventListener(ORDERS_CHANGED, again);
    document.addEventListener('visibilitychange', again);
    return () => {
      controller.abort();
      window.removeEventListener(ORDERS_CHANGED, again);
      document.removeEventListener('visibilitychange', again);
    };
  }, [mode, auth, read]);

  const remove = useCallback(async (id: string) => {
    if (mode !== 'api' || !auth) return;
    setAccount((current) => current.filter((order) => order.id !== id));
    try {
      await removeOrder(id, auth);
    } catch {
      read();
    }
  }, [mode, auth, read]);

  /** Renames an order or changes its note; a refusal is thrown for its page to say. `keepalive` as the page goes away. */
  const change = useCallback(async (id: string, changes: { label?: string; note?: string | null }, keepalive = false) => {
    if (mode !== 'api' || !auth) return;
    const changed = await changeOrder(id, changes, auth, keepalive);
    setAccount((current) => current.map((order) => order.id === id ? changed : order));
  }, [mode, auth]);

  /** The order became a parcel: its card goes at once, ahead of the next read. */
  const taken = useCallback((id: string) => {
    setAccount((current) => current.filter((order) => order.id !== id));
  }, []);

  return { orders, remove, change, taken };
}
