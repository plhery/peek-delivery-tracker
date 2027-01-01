import { createElement } from 'react';
import mark from './mark.json';

/** Peek's mark: two eyes on a postal-yellow tile, the same drawing at every size. It is decorative: the written name stands beside it. */
export function Mark({ size, className = '' }: { size: number; className?: string }) {
  return <svg className={`peek-mark ${className}`.trim()} viewBox={`0 0 ${mark.size} ${mark.size}`} style={{ width: size, height: size }} aria-hidden="true">
    <rect width={mark.size} height={mark.size} rx={mark.tile.radius} fill={mark.tile.fill} />
    {mark.shapes.map(({ tag, ...attributes }, index) => createElement(tag, { key: index, ...attributes }))}
  </svg>;
}
