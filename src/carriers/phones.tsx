import { Fragment, type ReactNode } from 'react';
import { PhoneNumber } from './PhoneNumber';
import { phoneNumbers } from './phoneNumbers';

/**
 * English pages whose numbers stay text: they are being compared with their older or longer text, and a link on one
 * side alone would spoil that. `docs/ANALYTICS.md` counts the links of the others.
 */
const HELD_BACK: ReadonlySet<string> = new Set([
  'xinghe-freight', 'gofo', 'ywe', 'shouwu', 'sxw-express', 'xyl-ships', 'yanwen', 'china-post', 'yunexpress', 'dhlink', 'juxi-express',
  'js-express', 'mtscn', 'jcex', 'jrt', 'gzyl', 'india-post', 'straightship', 'j-and-t-de', 'huahan', 'j-and-t-middle-east', 'wanbexpress',
  'a-tu-hora-express', 'airmee', 'delivengo', 'fsqh', 'hywl', 'mayiyinfu', 'ozon-logistics', 'pengyou', 'posta-srbije', 'qlgj', 'sending', 'speedy',
]);

/** Whether a phone can call the numbers written on a carrier's page in `language`. */
export function callsNumbers(carrier: string, language: string): boolean {
  return language !== 'en' || !HELD_BACK.has(carrier);
}

/** Text with each phone number in it to call; `rest` draws what stands around them, `before` is what the sentence says before. */
export function withPhones(text: string, before: string, rest: (text: string) => ReactNode): ReactNode {
  const parts: ReactNode[] = [];
  let from = 0;
  for (const { index, text: number, dial } of phoneNumbers(text, before)) {
    if (index > from) parts.push(<Fragment key={from}>{rest(text.slice(from, index))}</Fragment>);
    parts.push(<PhoneNumber key={index} dial={dial}>{number}</PhoneNumber>);
    from = index + number.length;
  }
  if (from === 0) return rest(text);
  if (from < text.length) parts.push(<Fragment key={from}>{rest(text.slice(from))}</Fragment>);
  return parts;
}
