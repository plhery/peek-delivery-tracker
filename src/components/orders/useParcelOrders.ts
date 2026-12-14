import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ApiParcelOrder } from '../../generated/apiContract';
import type { ApiAuth } from '../../lib/apiClient';
import { archiveOrder, changeOrder, listOrders, ORDERS_CHANGED, removeOrder, restoreOrder } from '../../lib/parcelOrdersApi';

const NONE: ApiParcelOrder[] = [];

/**
 * The account's orders without a tracking number yet, read when the list opens, comes back into view, and when one
 * is kept or becomes a parcel: those on the list (`orders`) and those archived (`archived`). Only an account keeps
 * them: the demo and a guest's device have none.
 */
export function useParcelOrders(mode: string, auth: ApiAuth | undefined) {
  const [account, setAccount] = useState<ApiParcelOrder[]>(NONE);
  const all = mode === 'api' && auth ? account : NONE;
  const orders = useMemo(() => all.filter((order) => !order.archived_at), [all]);
  const archived = useMemo(() => all.filter((order) => order.archived_at)
    .sort((first, second) => second.archived_at!.localeCompare(first.archived_at!)), [all]);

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

  const replace = useCallback((changed: ApiParcelOrder) => {
    setAccount((current) => current.map((order) => order.id === changed.id ? changed : order));
  }, []);

  /** Deletes an order for good; a refusal is thrown for the page or the card to say. */
  const remove = useCallback(async (id: string) => {
    if (mode !== 'api' || !auth) return;
    await removeOrder(id, auth);
    setAccount((current) => current.filter((order) => order.id !== id));
  }, [mode, auth]);

  /** Archives an order, or brings it back; a refusal is thrown, such as a restore past the account's parcel limit. */
  const archive = useCallback(async (id: string) => {
    if (mode !== 'api' || !auth) return;
    replace(await archiveOrder(id, auth));
  }, [mode, auth, replace]);
  const restore = useCallback(async (id: string) => {
    if (mode !== 'api' || !auth) return;
    replace(await restoreOrder(id, auth));
  }, [mode, auth, replace]);

  /** Renames an order or changes its note; a refusal is thrown for its page to say. `keepalive` as the page goes away. */
  const change = useCallback(async (id: string, changes: { label?: string; note?: string | null }, keepalive = false) => {
    if (mode !== 'api' || !auth) return;
    replace(await changeOrder(id, changes, auth, keepalive));
  }, [mode, auth, replace]);

  /** The order became a parcel: its card goes at once, ahead of the next read. */
  const taken = useCallback((id: string) => {
    setAccount((current) => current.filter((order) => order.id !== id));
  }, []);

  return { orders, archived, remove, archive, restore, change, taken };
}
