import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_SCAN_PREFERENCES, type ScanPreferences } from '../lib/scanPreferences';

type Save = (patch: Partial<ScanPreferences>) => Promise<void>;
const ScanPreferencesContext = createContext<{
  flags: ScanPreferences; save?: Save; busy: boolean; error: boolean;
}>({ flags: DEFAULT_SCAN_PREFERENCES, busy: false, error: false });

/** The signed-in account owns these choices. No instance-wide flags or admin access are needed. */
export function ScanPreferencesProvider({ flags, save, children }: { flags: ScanPreferences; save?: Save; children: ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const saving = useRef(false);
  async function change(patch: Partial<ScanPreferences>) {
    if (!save || saving.current) return;
    saving.current = true;
    setBusy(true);
    setError(false);
    try { await save(patch); }
    catch { setError(true); }
    finally { saving.current = false; setBusy(false); }
  }
  return <ScanPreferencesContext value={{ flags, save: save ? change : undefined, busy, error }}>{children}</ScanPreferencesContext>;
}

export function useScanPreferences() {
  return useContext(ScanPreferencesContext);
}
