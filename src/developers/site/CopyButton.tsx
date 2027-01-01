'use client';

import { useEffect, useState, type ReactNode } from 'react';

/** How long the button says that it copied. */
const SAID_FOR_MS = 2_000;

/** Puts `text` on the clipboard. `children` is the button's icon; `what` names the text for who can't see what stands beside it. */
export function CopyButton({ text, label = 'Copy', what, className = 'dev-copy', children }: {
  text: string; label?: string; what?: string; className?: string; children: ReactNode;
}) {
  const [said, setSaid] = useState('');
  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(''), SAID_FOR_MS);
    return () => clearTimeout(timer);
  }, [said]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setSaid('Copied');
    } catch {
      setSaid('Select it to copy');
    }
  }
  return <>
    <button type="button" className={className} onClick={() => void copy()} aria-label={what ? `${label} ${what}` : undefined}>{children}<span>{said || label}</span></button>
    <span className="sr-only" role="status">{said}</span>
  </>;
}
