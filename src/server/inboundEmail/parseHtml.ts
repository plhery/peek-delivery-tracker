import { Parser, type Handler } from 'htmlparser2';

/**
 * How many tags may be open in one another. The parser goes through the open ones at every tag, so that an email of
 * tags left open would take it seconds; a shipping email has fewer than a hundred.
 */
const MOST_OPEN_TAGS = 1_000;

/** Parses HTML into `handler`'s tags and text, up to where `enough` says so or MOST_OPEN_TAGS tags are open. */
export function parseHtml(html: string, handler: Pick<Handler, 'onopentag' | 'ontext' | 'onclosetag'>, enough?: () => boolean): void {
  let open = 0;
  const parser = new Parser({
    onopentag(name, attributes, implied) {
      handler.onopentag(name, attributes, implied);
      open++;
      if (open > MOST_OPEN_TAGS || enough?.()) parser.pause();
    },
    ontext: (text) => handler.ontext(text),
    onclosetag(name, implied) {
      open--;
      handler.onclosetag(name, implied);
    },
  });
  parser.end(html);
}
