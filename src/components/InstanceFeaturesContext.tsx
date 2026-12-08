'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_INSTANCE_FEATURES, isInstanceFeatures, type InstanceFeatures } from '../lib/instanceFeatures';

const InstanceFeaturesContext = createContext<{ flags: InstanceFeatures; publish: (flags: InstanceFeatures) => void }>({
  flags: DEFAULT_INSTANCE_FEATURES,
  publish: () => { /* Outside an instance provider. */ },
});

export function InstanceFeaturesProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const [flags, setFlags] = useState(DEFAULT_INSTANCE_FEATURES);
  const revision = useRef(0);
  const publish = useCallback((next: InstanceFeatures) => {
    revision.current++;
    setFlags(next);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    async function refresh() {
      const request = ++revision.current;
      try {
        const response = await fetch('/api/instance/features', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const data: unknown = await response.json();
        if (!controller.signal.aborted && revision.current === request && isInstanceFeatures(data)) setFlags(data);
      } catch { /* Keep the last known flags during a temporary outage. */ }
    }
    void refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 60_000);
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [enabled]);
  return <InstanceFeaturesContext value={{ flags: enabled ? flags : DEFAULT_INSTANCE_FEATURES, publish }}>{children}</InstanceFeaturesContext>;
}

export function useInstanceFeatures() {
  return useContext(InstanceFeaturesContext);
}
