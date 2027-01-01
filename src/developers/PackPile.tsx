import './shared.css';

const COLUMN = 0.866, HALF = 0.5;
type Point = [number, number];
const written = (points: readonly Point[]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/** The boxes of each pack, along, across and up: one box is fifty parcels. */
const PILES: Record<number, { boxes: [number, number, number]; tone: string }> = {
  500: { boxes: [5, 2, 1], tone: 'green' }, 2_000: { boxes: [5, 4, 2], tone: 'blue' }, 10_000: { boxes: [8, 5, 5], tone: 'lilac' },
};

/** A pack drawn to scale beside the others, `side` pixels to a box's edge. The boxes behind those in front aren't drawn. */
export function PackPile({ parcels, side = 22 }: { parcels: number; side?: number }) {
  const { boxes: [along, across, up], tone } = PILES[parcels]!;
  const width = (along + across) * COLUMN * side, height = (along + across) * HALF * side + up * side;
  const drawn = [];
  for (let k = 0; k < up; k += 1) for (let i = 0; i < along; i += 1) for (let j = 0; j < across; j += 1) {
    if (k < up - 1 && i < along - 1 && j < across - 1) continue;
    const at = (a: number, b: number, c: number): Point => [((i + a) - (j + b) + across) * COLUMN * side, ((i + a) + (j + b)) * HALF * side + (up - k - c) * side];
    drawn.push(<g key={`${k}-${i}-${j}`}>
      <polygon className="pile__left" points={written([at(0, 1, 1), at(1, 1, 1), at(1, 1, 0), at(0, 1, 0)])} />
      <polygon className="pile__right" points={written([at(1, 0, 1), at(1, 1, 1), at(1, 1, 0), at(1, 0, 0)])} />
      <polygon className="pile__top" points={written([at(0, 0, 1), at(1, 0, 1), at(1, 1, 1), at(0, 1, 1)])} />
      <polygon className="pile__tape" opacity=".75" points={written([at(0.42, 0, 1), at(0.58, 0, 1), at(0.58, 1, 1), at(0.42, 1, 1)])} />
      <polygon className="pile__tape" opacity=".5" points={written([at(0.42, 1, 1), at(0.58, 1, 1), at(0.58, 1, 0.72), at(0.42, 1, 0.72)])} />
      <polyline points={written([at(0, 1, 0), at(0, 1, 1), at(0, 0, 1), at(1, 0, 1), at(1, 0, 0), at(1, 1, 0), at(0, 1, 0)])} />
      <polyline points={written([at(0, 1, 1), at(1, 1, 1), at(1, 0, 1)])} />
      <polyline points={written([at(1, 1, 1), at(1, 1, 0)])} />
    </g>);
  }
  return <svg className={`pile tone-${tone}`} viewBox={`-1 -1 ${Math.ceil(width + 2)} ${Math.ceil(height + 2)}`} width={Math.ceil(width + 2)} height={Math.ceil(height + 2)} aria-hidden="true">{drawn}</svg>;
}
