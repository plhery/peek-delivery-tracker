'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { trackAction } from '../lib/analytics';
import { namesPhone } from '../lib/phoneApp';

/** The page whose numbers were already counted as shown: once a visit, however many it has. */
let countedPage: string | undefined;

const never = () => () => undefined;
const onPhone = () => namesPhone(navigator.userAgent);

/** A phone number in a carrier page's text: on a phone, a tap calls it. Anywhere else it is the text it was. */
export function PhoneNumber({ dial, children }: { dial: string; children: string }) {
  // The server sends text, which is what a computer keeps.
  const calls = useSyncExternalStore(never, onPhone, () => false);
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const page = location.pathname;
    if (!calls || !link.current || countedPage === page) return;
    const show = () => {
      if (countedPage === page) return;
      countedPage = page;
      trackAction('carrier-phone-shown');
    };
    if (typeof IntersectionObserver === 'undefined') { show(); return; }
    const observer = new IntersectionObserver((entries) => { if (entries.some(({ isIntersecting }) => isIntersecting)) show(); });
    observer.observe(link.current);
    return () => observer.disconnect();
  }, [calls]);
  return calls ? <a ref={link} href={`tel:${dial}`} onClick={() => trackAction('carrier-phone-call')}>{children}</a> : <>{children}</>;
}
