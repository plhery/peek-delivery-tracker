'use client';

import { Fragment, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { useLive } from '../../lib/inView';

const never = () => () => undefined;

/**
 * The ribbon's road: a line of trucks (`RibbonTruck`) rolling by, pausing under the pointer, off screen and in a
 * background tab. One image to a screen reader.
 */
export function Road({ label, children }: { label: string; children: ReactNode }) {
  const road = useRef<HTMLDivElement>(null);
  const live = useLive(road);
  // The page arrives with one line of trucks, standing. Once it is live the line stands twice in the lane and rolls:
  // the second takes over where the first leaves.
  const rolling = useSyncExternalStore(never, () => true, () => false);
  // Only the trucks in sight ride: a phone shows four of the thirty-two, and moves each one that rides in every frame.
  useEffect(() => {
    if (!road.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((trucks) => {
      for (const { target, isIntersecting } of trucks) target.toggleAttribute('data-away', !isIntersecting);
    }, { root: road.current, rootMargin: '0px 40px' });
    for (const truck of road.current.querySelectorAll('.door-ribbon__truck')) observer.observe(truck);
    return () => observer.disconnect();
  }, [rolling]);
  return <div ref={road} className="door-ribbon__road" role="img" data-rolling={rolling || undefined} data-paused={!live || undefined} aria-label={label}>
    <div className="door-ribbon__lane">{(rolling ? [0, 1] : [0]).map((lap) => <Fragment key={lap}>{children}</Fragment>)}</div>
  </div>;
}
