/** A box's edge, and how far apart the boxes stand. */
const SIDE = 15, ACROSS = .866 * SIDE, DOWN = .5 * SIDE, COLUMNS = 10, COLUMN = 36, LINE = 38;

/** A hundred carriers as a hundred boxes, the first `read` of them whole and the others an outline. */
function Hundred({ read }: { read: number }) {
  const faces = { top: '', left: '', right: '', missing: '' };
  const n = (value: number) => value.toFixed(1);
  for (let index = 0; index < 100; index += 1) {
    const x = index % COLUMNS * COLUMN + ACROSS + 1, y = Math.floor(index / COLUMNS) * LINE + 1;
    if (index < read) {
      faces.top += `M${n(x)} ${n(y)}l${n(ACROSS)} ${n(DOWN)}l${n(-ACROSS)} ${n(DOWN)}l${n(-ACROSS)} ${n(-DOWN)}z`;
      faces.left += `M${n(x - ACROSS)} ${n(y + DOWN)}l${n(ACROSS)} ${n(DOWN)}v${SIDE}l${n(-ACROSS)} ${n(-DOWN)}z`;
      faces.right += `M${n(x + ACROSS)} ${n(y + DOWN)}l${n(-ACROSS)} ${n(DOWN)}v${SIDE}l${n(ACROSS)} ${n(-DOWN)}z`;
    } else faces.missing += `M${n(x)} ${n(y)}l${n(ACROSS)} ${n(DOWN)}v${SIDE}l${n(-ACROSS)} ${n(DOWN)}l${n(-ACROSS)} ${n(-DOWN)}v${-SIDE}z`;
  }
  return <svg viewBox={`0 0 ${n((COLUMNS - 1) * COLUMN + 2 * ACROSS + 2)} ${(COLUMNS - 1) * LINE + 2 * SIDE + 2}`} fill="none" aria-hidden="true">
    {Object.entries(faces).map(([face, path]) => <path key={face} className={`dev-hundred__${face}`} d={path} />)}
  </svg>;
}

/** The scraper's public benchmark: how many of a hundred carriers Peek read, beside the tracker that came closest. */
export function Coverage() {
  return <div className="dev-hundreds">
    <figure className="dev-hundred"><Hundred read={92} /><figcaption>Peek read 92</figcaption></figure>
    <figure className="dev-hundred dev-hundred--other"><Hundred read={73} /><figcaption>The best other tracker read 73</figcaption></figure>
  </div>;
}
