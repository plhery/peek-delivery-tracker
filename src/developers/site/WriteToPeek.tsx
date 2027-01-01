'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { readableAddress } from '../../lib/mailLinkConfig';
import type { Contact } from './support';

const never = () => () => undefined;

/**
 * A link to write to Peek, with `subject` already in the mail. The page carries the address scrambled, so the link leads to
 * the help page until the page runs. Without `children` it is the address itself.
 */
export function WriteToPeek({ contact: { mail, page }, subject, className, children }: {
  contact: Contact; subject?: string; className?: string; children?: ReactNode;
}) {
  const running = useSyncExternalStore(never, () => true, () => false);
  const address = running && mail ? readableAddress(mail) : null;
  const href = address ? `mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}` : page;
  return <a className={className} href={href}>{children ?? address ?? 'Write to Peek'}</a>;
}
