import type { ReactNode } from 'react';

/**
 * Where a page's toasts come and go. It is on the page from the start, empty: a screen reader reads out what changes in
 * such a region, and often says nothing of one that arrives together with its words. A page that opens as a dialog has
 * its own, as what lies outside a dialog may not be read. It takes no room (styles.css).
 */
export function ToastRegion({ children }: { children: ReactNode }) {
  return <div className="toast-region" role="status" aria-atomic="false">{children}</div>;
}
