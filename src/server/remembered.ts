/** A text a remembered function reads, or null for none. */
type Text = string | null;

/** How many answers each function keeps: about the scans the server serves in an hour. */
const REMEMBERED = 20_000;

/**
 * `read`, a function of texts alone, with its last answers kept: scans repeat their carrier's wordings, places and
 * times, and a list left open reads the same ones every 30 seconds. The oldest answer goes first. Callers share an
 * answer, so none may change it.
 */
export function remembered<Texts extends readonly Text[], Answer>(read: (...texts: Texts) => Answer, size = REMEMBERED): (...texts: Texts) => Answer {
  const answers = new Map<string, { answer: Answer }>();
  return (...texts) => {
    let key = '';
    for (const text of texts) key += text === null ? '-' : `${text.length}:${text}`;
    const known = answers.get(key);
    if (known) return known.answer;
    const answer = read(...texts);
    if (answers.size >= size) answers.delete(answers.keys().next().value!);
    answers.set(key, { answer });
    return answer;
  };
}
