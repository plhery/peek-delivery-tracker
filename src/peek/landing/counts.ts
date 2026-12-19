import { useEffect, useRef, type RefObject } from 'react';
import { trackAction, type LandingPart } from '../../lib/analytics';
import type { AddWay } from '../../lib/addWays';
import type { StoreApp } from '../../lib/storeApps';

/** The parts, and the other things, already counted as shown on this page load. */
const shown = new Set<string>();
/** How long a part has to stay on screen to count as shown: a page flicked through shows nothing. */
export const SHOWN_AFTER_MS = 1_000;

/**
 * Counts a part of the landing as shown (`landing-view`), once per page load: when half of `target`, a section's title
 * or the part itself, has stayed on screen for a second ([ANALYTICS.md](../../../docs/ANALYTICS.md)). Not while `shows`
 * is false.
 */
export function useShown(target: RefObject<Element | null>, part: LandingPart, shows = true): void {
  useSeen(target, part, () => trackAction('landing-view', undefined, part), shows);
}

/**
 * Counts `target` as shown with `report`, once per page load under `part`, when half of it has stayed on screen for a
 * second. For a target that comes and goes, `shows` is falsy while it isn't drawn and changes whenever another element
 * takes its place.
 */
export function useSeen(target: RefObject<Element | null>, part: string, report: () => void, shows: unknown = true): void {
  const reported = useRef(report);
  useEffect(() => { reported.current = report; });
  useEffect(() => {
    const element = target.current;
    if (!shows || !element || shown.has(part) || typeof IntersectionObserver === 'undefined') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= .5)) {
        clearTimeout(timer);
        timer = undefined;
        return;
      }
      timer ??= setTimeout(() => {
        observer.disconnect();
        seen(part, reported.current);
      }, SHOWN_AFTER_MS);
    }, { threshold: .5 });
    observer.observe(element);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [target, part, shows]);
}

/** Counts `part` as shown now with `report`, unless it was: a reader can use it before its second on screen is up. */
export function seen(part: string, report: () => void): void {
  if (shown.has(part)) return;
  shown.add(part);
  report();
}

/** Counts a part's link as followed (`landing-open`), with the app it leads to, or the chip pressed, where it has one. */
export function followed(part: LandingPart, reason?: StoreApp | AddWay): void {
  if (reason) trackAction('landing-open', undefined, part, reason);
  else trackAction('landing-open', undefined, part);
}

/** Forgets what was counted as shown. Tests only. */
export function resetShown(): void {
  shown.clear();
}
