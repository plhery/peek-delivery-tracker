import { useEffect, type RefObject } from 'react';
import { trackAction, type LandingPart } from '../../lib/analytics';

/** The parts already counted as shown on this page load. */
const shown = new Set<LandingPart>();
/** How long a part has to stay on screen to count as shown: a page flicked through shows nothing. */
export const SHOWN_AFTER_MS = 1_000;

/**
 * Counts a part of the landing as shown (`landing-view`), once per page load: when half of `target`, a section's title
 * or the part itself, has stayed on screen for a second ([ANALYTICS.md](../../../docs/ANALYTICS.md)).
 */
export function useShown(target: RefObject<Element | null>, part: LandingPart): void {
  useEffect(() => {
    const element = target.current;
    if (!element || shown.has(part) || typeof IntersectionObserver === 'undefined') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= .5)) {
        clearTimeout(timer);
        timer = undefined;
        return;
      }
      timer ??= setTimeout(() => {
        observer.disconnect();
        if (shown.has(part)) return;
        shown.add(part);
        trackAction('landing-view', undefined, part);
      }, SHOWN_AFTER_MS);
    }, { threshold: .5 });
    observer.observe(element);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [target, part]);
}

/** Counts a part's link as followed (`landing-open`). */
export function followed(part: LandingPart): void {
  trackAction('landing-open', undefined, part);
}

/** Forgets what was counted as shown. Tests only. */
export function resetShown(): void {
  shown.clear();
}
