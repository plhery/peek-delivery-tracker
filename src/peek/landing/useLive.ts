import { lazy, useEffect, useState, useSyncExternalStore, type ComponentType, type LazyExoticComponent, type RefObject } from 'react';
import { afterDoor } from '../lookup/doorCode';
import { catalogParts, parcelCode } from '../parcelCode';

export { useLive, useNear, useTabShown } from '../../lib/inView';

const subscribeToMotion = (notify: () => void) => {
  const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  query?.addEventListener('change', notify);
  return () => query?.removeEventListener('change', notify);
};
const motionReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/** Whether the reader asked for less motion. The server draws the moving page; the still frame replaces it before anything loops. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeToMotion, motionReduced, () => false);
}

/**
 * A picture whose code is fetched when `useNear` says so, after the door's own
 * code and the parcel page's: a map's shapes are the largest file of a visit,
 * and a lookup's answer waits for that page. If the code cannot be fetched, as
 * on a connection that drops or a page being left, its place stays empty and
 * the page around it stands.
 */
export function lazyPicture<Props>(load: () => Promise<{ default: ComponentType<Props> }>): LazyExoticComponent<ComponentType<Props>> {
  const Nothing: ComponentType<Props> = () => null;
  return lazy(() => afterDoor(() => Promise.all([parcelCode.load(), catalogParts.load()])).catch(() => undefined)
    .then(load).catch(() => ({ default: Nothing })));
}

/**
 * For something that rises into place when it is first scrolled to: `wait`
 * while an element that started below the screen has not come into view, `go`
 * once it has. One that was in view from the start, or a reader who asked for
 * less motion, gets neither and sees it in place.
 */
export function useRise(target: RefObject<Element | null>): 'wait' | 'go' | undefined {
  const [rise, setRise] = useState<'wait' | 'go'>();
  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === 'undefined' || motionReduced()) return;
    let first = true;
    const observer = new IntersectionObserver((entries) => {
      const seen = entries.some((entry) => entry.isIntersecting);
      // Only what is wholly below the screen may be hidden: nothing in sight ever disappears.
      const below = entries.every((entry) => entry.boundingClientRect.top >= window.innerHeight);
      if (seen) {
        if (!first) setRise('go');
        observer.disconnect();
      } else if (first && below) setRise('wait');
      else if (first) observer.disconnect();
      first = false;
    }, { rootMargin: '0px 0px -12% 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);
  return rise;
}
