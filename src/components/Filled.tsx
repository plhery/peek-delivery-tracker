import { Fragment, type ReactNode } from 'react';

/** A text with each `{{…}}` it names replaced by its piece: a link, or the name of a menu or button in bold. */
export function Filled({ text, pieces }: { text: string; pieces: Readonly<Record<string, ReactNode>> }) {
  return <>{text.split(/(\{\{\w+\}\})/).map((part, index) => {
    const name = part.slice(2, -2);
    return <Fragment key={index}>{part.startsWith('{{') && Object.hasOwn(pieces, name) ? pieces[name] : part}</Fragment>;
  })}</>;
}
