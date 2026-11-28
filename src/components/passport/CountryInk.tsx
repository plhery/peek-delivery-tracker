import type { CSSProperties } from 'react';
import passportData from '../../../shared/passport.json';
import { countryInk } from '../../lib/passport';

type Continent = keyof typeof passportData.outlines;

/** When the `drop`th country landing together starts: 180 ms after its page settled, 120 ms apart, after the page grew. */
export const dropDelay = (drop: number) => `calc(var(--grow, 0ms) + ${180 + drop * 120}ms)`;

/** A stamp that gives way as the `drop`th country lands: it moves `x`, `y` px and comes back. */
export interface GiveWay { index: number; drop: number; x: number; y: number }

/**
 * How the Countries grid makes room for the countries landing at places `landing` (grid order, which is their drop
 * order) among `total` in `columns`, wherever they sort: `grownFrom` is how many rows the grid held without them when
 * they add a row (it grows from there first), and as each of the first two lands, the stamp before it in its row and the
 * one above give way, unless they are landing too.
 */
export function countriesRoom(landing: readonly number[], total: number, columns: number): { grownFrom: number | null; nudges: GiveWay[] } {
  const rows = (count: number) => Math.ceil(count / columns);
  const kept = total - landing.length;
  const landed = new Set(landing);
  const nudges = landing.slice(0, 2).flatMap((index, drop): GiveWay[] => [
    ...(index % columns ? [{ index: index - 1, drop, x: -1.5, y: 0 }] : []),
    { index: index - columns, drop, x: 0, y: -1.5 },
  ]).filter((nudge) => nudge.index >= 0 && !landed.has(nudge.index));
  return { grownFrom: kept > 0 && rows(total) > rows(kept) ? rows(kept) : null, nudges };
}

/**
 * A country's ink stamp: its continent's outline with the inner line, its running number, its code and the day a parcel
 * first reached it, in the country's tone and tilt; a friend's carries only its code. A new one drops in (`drop` is its
 * place among those landing together).
 */
export function CountryInk({ code, number, day, drop }: { code: string; number?: number; day?: string; drop?: number }) {
  const ink = countryInk(code);
  const continent = ink.continent as Continent;
  const outline = passportData.outlines[continent];
  const layout = passportData.layout[continent];
  const style = { '--tilt': `${ink.tilt}deg`, ...(drop === undefined ? {} : { '--drop-delay': dropDelay(drop) }) } as CSSProperties;
  return <span className={`passport-ink tone-${ink.tone}${drop === undefined ? '' : drop < 2 ? ' passport-ink--drop' : ' passport-ink--appear'}`} style={style} aria-hidden="true">
    <svg viewBox="0 0 124 92" fill="none" stroke="currentColor" strokeLinejoin="round">
      <path className="passport-ink__outline" d={outline} strokeWidth={1.7} />
      <path d={outline} strokeWidth={0.8 / layout.inner} opacity={0.55} transform={`translate(62 46) scale(${layout.inner}) translate(-62 -46)`} />
      <g fill="currentColor" stroke="none" textAnchor="middle">
        {number !== undefined && <text x={62} y={layout.number} fontSize={layout.small} fontWeight={600} letterSpacing={1.3}>{`Nº ${String(number).padStart(2, '0')}`}</text>}
        <text x={63} y={layout.code} fontSize={layout.codeSize} fontWeight={700} letterSpacing={2}>{code}</text>
        {day !== undefined && <text x={62} y={layout.date} fontSize={layout.small} fontWeight={600} letterSpacing={layout.dateSpacing}>{day}</text>}
      </g>
    </svg>
  </span>;
}
