import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { Rect } from './map/layout';

/** The smallest box around the marks a card writes over its map, either of them absent. */
export function coveredBoth(first: Rect | null, second: Rect | null): Rect | null {
  if (!first || !second) return first ?? second;
  const x = Math.min(first.x, second.x);
  const y = Math.min(first.y, second.y);
  return {
    x, y,
    width: Math.max(first.x + first.width, second.x + second.width) - x,
    height: Math.max(first.y + first.height, second.y + second.height) - y,
  };
}

/**
 * Where something the card writes over its map stands, as a box of the map, which keeps its route, its names and Pip
 * clear of it. `frame` is the card the map is drawn across, from its top left corner; the mark gets the returned ref.
 */
export function useCoveredBox<Mark extends HTMLElement>(frame: RefObject<HTMLElement | null>, shown: boolean): [RefObject<Mark | null>, Rect | null] {
  const mark = useRef<Mark>(null);
  const [box, setBox] = useState<Rect | null>(null);
  useLayoutEffect(() => {
    const element = mark.current;
    const within = frame.current;
    if (!shown || !element || !within || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      // Offsets belong to the page's own layout, whatever the card's flight does to it on the screen.
      let x = 0;
      let y = 0;
      for (let node: HTMLElement | null = element; node && node !== within; node = node.offsetParent as HTMLElement | null) {
        x += node.offsetLeft;
        y += node.offsetTop;
      }
      const { offsetWidth: width, offsetHeight: height } = element;
      setBox(previous => !width || !height ? null
        : previous?.x === x && previous.y === y && previous.width === width && previous.height === height ? previous : { x, y, width, height });
    });
    observer.observe(element);
    observer.observe(within);
    return () => observer.disconnect();
  }, [frame, shown]);
  return [mark, shown ? box : null];
}
