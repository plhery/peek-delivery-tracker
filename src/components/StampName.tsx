import { Fragment } from 'react';

/**
 * A stamp's name under it. The column is narrow: a word that fits goes to the next line whole, and one longer than
 * the column, as in German, breaks with a hyphen where the browser knows the language.
 */
export function StampName({ title }: { title: string }) {
  return <span className="stamp-card__name">{title.split(' ').map((word, index) => <Fragment key={index}>{index > 0 && ' '}<span>{word}</span></Fragment>)}</span>;
}
