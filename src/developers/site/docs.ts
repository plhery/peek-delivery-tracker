import contract from '../../../contracts/shop-api.json';
import type { ApiParcel } from '../types';
import type { CodeLanguage } from '../Code';
import { SHOP_ACCOUNT_PATH, SHOP_CARRIERS_PATH } from '../paths';
import { SHOP_JOURNEY } from './journey';
import { askSamples, deleteSamples, HEAR_SAMPLES, LANGUAGES, PAINT, sendSamples, type Samples } from './samples';

/*
 * The docs, as data: the page draws them and `docsMarkdown` writes the same words for an assistant. What the API takes,
 * answers and refuses is read from its contract, and `docs.test.ts` holds the rest against the server's own code.
 */

/** Words, with `code` and [links](address) written as in Markdown. */
type Words = { kind: 'words'; text: string };
type Table = { kind: 'table'; columns: readonly [string, string]; rows: readonly (readonly [string, string])[] };
type Way = { kind: 'way'; text: string; href: string };
/** Code in a card. `address` marks a title that is a method and an address, and `answer` is the code the answer came with. */
type Card = { kind: 'card'; title: string; address?: boolean; answer?: string; signed?: boolean } & (
  { samples: Samples } | { text: string; /** Left out of words that are no code. */ language?: CodeLanguage; copied?: boolean }
);
export type DocsBlock = Words | Table | Way | Card;

export interface DocsSection {
  id: string;
  title: string;
  words: readonly DocsBlock[];
  /** What stands beside the words. */
  beside: readonly DocsBlock[];
}

/** Under the page's title, and the Markdown's. */
export const DOCS_LEAD = 'You send a tracking number. Peek calls your server when the parcel moves.';

/** Where a link to write to Peek leads in the docs' words: the page and the Markdown each put the site's own there. */
export const WRITE_TO_PEEK = 'support';

const { schemas } = contract.components;
const post = contract.paths['/parcels'].post;
const get = contract.paths['/parcels'].get;

/** Stands for what a shortened answer leaves out. */
const MORE = '…';
/** A list of names stays on its line up to this many characters. */
const LINE = 56;

/** JSON as the docs print it: a short list on one line, and a line of its own for what was left out. */
export function printed(value: unknown, indent = ''): string {
  if (Array.isArray(value)) {
    const line = `[${value.map((item) => JSON.stringify(item)).join(', ')}]`;
    if (value.every((item) => typeof item !== 'object') && line.length <= LINE) return line;
    return `[\n${value.map((item) => `${indent}  ${printed(item, `${indent}  `)}`).join(',\n')}\n${indent}]`;
  }
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  const fields = Object.entries(value).map(([name, field]) => `${indent}  ${name === MORE ? MORE : `${JSON.stringify(name)}: ${printed(field, `${indent}  `)}`}`);
  return `{\n${fields.join(',\n')}\n${indent}}`;
}

/** The named fields of a parcel, and a mark for the others. */
function shortened(parcel: Partial<ApiParcel>, names: readonly (keyof ApiParcel)[]): object {
  return { ...Object.fromEntries(names.map((name) => [name, parcel[name]])), [MORE]: null };
}

/** The parcel the docs speak of, out for delivery. */
export const SAMPLE_PARCEL = schemas.Parcel.example as ApiParcel;

/** The same one as the first answer gives it, before anyone was asked. */
function newParcel(carriers: string[]): ApiParcel {
  return {
    ...SAMPLE_PARCEL, status: 'pending', carrier: null, carriers, expected: null, scan: null, scans: [], version: 1,
    updated_at: SAMPLE_PARCEL.created_at, last_checked_at: null, last_answer_at: null,
  };
}

/** What a test number does, in the order a shop meets them. */
export const TEST_PARCELS = [
  ['PEEK-TEST-JOURNEY', 'Goes from Hamburg to Zürich in a minute.'],
  ['PEEK-TEST-PICKUP', 'Waits at a pickup point.'],
  ['PEEK-TEST-POSTCODE', 'Asks for a postcode. Any will do.'],
  ['PEEK-TEST-NOTHING', 'Is never found.'],
] as const;

/** The codes an answer of each kind carries. Of a 422 there are many, and its message and field say more. */
export const ERROR_CODES: Readonly<Record<string, readonly string[]>> = {
  400: ['invalid_body'], 401: ['no_key', 'wrong_key'], 402: ['no_parcels_left'], 404: ['not_found', 'no_such_address'], 413: ['too_large'], 422: [],
  429: ['too_fast', 'month_limit', 'test_limit'], 500: ['failed'], 503: ['unavailable'],
};

/** A refusal as the API writes it. */
export const SAMPLE_REFUSAL = { error: { code: 'invalid_postcode', message: 'This is not a postcode.', field: 'postcode' } };

const names = (texts: readonly string[]) => texts.map((text) => `\`${text}\``);
/** A text of the contract as the page sets it: with its curly apostrophes, and an address as code. */
const set = (text: string) => text.replaceAll('\'', '’').replace(/\bGET \/(\w+)/g, '`GET /v1/$1`');
/** A field's description in the contract, for those that have one: the others say it by their name. */
const described = (properties: Readonly<Record<string, object>>): [string, string][] => Object.entries(properties)
  .flatMap(([name, property]): [string, string][] => ('description' in property && typeof property.description === 'string' ? [[name, set(property.description)]] : []));

/** "`pending`: No carrier knows it yet.", a line for each status. */
const STATUSES = schemas.Status.description.split('\n').map((line) => /^- `(\w+)`: (.+)$/.exec(line)!).map(([, status, text]): [string, string] => [status!, set(text!)]);

const FILTERS = get.parameters.map((parameter): [string, string] => [
  parameter.name,
  'description' in parameter && parameter.description ? set(parameter.description) : `How many at once: ${parameter.schema.default}, or up to ${parameter.schema.maximum}.`,
]);

const refusals: Readonly<Record<string, { description: string }>> = { ...contract.paths['/parcels/{id}'].get.responses, ...post.responses };
const ERRORS = Object.entries(ERROR_CODES).map(([status, codes]): [string, string] => [status, [set(refusals[status]!.description), ...names(codes)].join(' ')]);

/** Parcels a list may hold. */
const MOST_A_CALL = post.requestBody.content['application/json'].schema.oneOf[1]!.maxItems;

/**
 * The docs in a parcel's order. `api` is where the API is called, `carriers` whom the sample number may be with, and
 * `mostAMonth` how many parcels a shop may send in 30 days.
 */
export function docsSections({ api, carriers, mostAMonth }: { api: string; carriers: string[]; mostAMonth: number }): DocsSection[] {
  const heard = SHOP_JOURNEY[2]!.call;
  const { id } = SAMPLE_PARCEL;
  return [
    {
      id: 'start', title: 'Your first parcel',
      words: [
        { kind: 'words', text: 'Get a key, send a number. This one is a test: it goes from Hamburg to Zürich in a minute, and costs nothing.' },
        { kind: 'way', text: 'Get a test key', href: SHOP_ACCOUNT_PATH },
      ],
      beside: [{ kind: 'card', title: 'Terminal', text: sendSamples(api, { number: TEST_PARCELS[0][0] }).curl, language: 'shell', copied: true }],
    },
    {
      id: 'send', title: 'Send a parcel',
      words: [
        { kind: 'words', text: `One call when the order ships. Up to ${MOST_A_CALL} parcels at once, if you send a list. Each then gets its own answer.` },
        { kind: 'table', columns: ['You send', 'What it’s for'], rows: described(schemas.NewParcel.properties) },
        { kind: 'words', text: 'Sent the same number twice? It’s the same parcel, and it counts once.' },
      ],
      beside: [
        { kind: 'card', title: 'POST /v1/parcels', address: true, samples: sendSamples(api) },
        {
          kind: 'card', title: 'The answer', answer: '201', language: 'json',
          text: printed(shortened(newParcel(carriers), ['id', 'number', 'reference', 'status', 'carrier', 'carriers', 'needs'])),
        },
      ],
    },
    {
      id: 'hear', title: 'Hear back',
      words: [
        { kind: 'words', text: 'Give Peek an address on your server. It calls there whenever something changes, with the whole parcel.' },
        { kind: 'table', columns: ['The call', 'Why'], rows: Object.entries(contract.webhooks).map(([type, hook]) => [type, set(`${hook.post.summary}.`)]) },
        { kind: 'words', text: 'Answer with any 2xx within ten seconds. If you don’t, Peek tries again for three days, and writes to you after the first of them.' },
        { kind: 'words', text: 'Each call is signed with [Standard Webhooks](https://www.standardwebhooks.com), so your usual library can check it.' },
        { kind: 'words', text: `[Your account](${SHOP_ACCOUNT_PATH}) takes the address and gives you the secret.` },
      ],
      beside: [
        { kind: 'card', title: 'POST shop.example/peek', address: true, signed: true, language: 'json', text: printed({ ...heard, data: { ...heard.data, [MORE]: null } }) },
        { kind: 'card', title: 'On your server', samples: HEAR_SAMPLES },
      ],
    },
    {
      id: 'statuses', title: 'The eleven statuses',
      words: [{ kind: 'words', text: 'The same ones for every carrier. They can go back as well as forward: a parcel marked delivered sometimes isn’t.' }],
      beside: [{ kind: 'table', columns: ['Status', 'In plain words'], rows: STATUSES }],
    },
    {
      id: 'ask', title: 'Ask about a parcel',
      words: [
        { kind: 'words', text: 'You rarely need to: the calls to your server say it all. But you can ask by your order number, by status, or for everything that changed since yesterday.' },
        { kind: 'table', columns: ['You ask for', 'What you get'], rows: FILTERS },
        { kind: 'words', text: 'One parcel alone is at `/v1/parcels/` and its `id`.' },
        { kind: 'words', text: 'Peek looks about every three hours, and every half hour or so on the day of delivery. Asking more often doesn’t make the carrier faster.' },
        { kind: 'table', columns: ['In a parcel', 'What it says'], rows: described(schemas.Parcel.properties) },
      ],
      beside: [
        { kind: 'card', title: 'GET /v1/parcels', address: true, samples: askSamples(api) },
        { kind: 'card', title: 'The answer, one parcel of it', answer: '200', language: 'json', text: printed(SAMPLE_PARCEL) },
      ],
    },
    {
      id: 'missing', title: 'When something’s missing',
      words: [
        { kind: 'words', text: 'Some carriers won’t say a word without the postcode. If you didn’t send it, Peek asks for it.' },
        { kind: 'words', text: 'Send the same number again, with the postcode this time. Peek picks up from there.' },
        { kind: 'words', text: `[Which carriers want what](${SHOP_CARRIERS_PATH})` },
      ],
      beside: [{
        kind: 'card', title: 'POST shop.example/peek', address: true, signed: true, language: 'json',
        text: printed({ type: 'parcel.needs_input', timestamp: heard.timestamp, data: shortened({ id: 'pcl_3Tn9wB6xLd2sVq8hKf5mRj', reference: 'order-1038', needs: ['postcode'] }, ['id', 'reference', 'needs']) }),
      }],
    },
    {
      id: 'test', title: 'Test parcels',
      words: [{ kind: 'words', text: 'These work with a test key, 200 times a day. They call your server just as a real parcel would, and are gone the next day. Each one you send starts anew.' }],
      beside: [{ kind: 'table', columns: ['Number', 'What it does'], rows: TEST_PARCELS }],
    },
    {
      id: 'limits', title: 'Limits and errors',
      words: [
        { kind: 'words', text: `Ten calls a second, and ${MOST_A_CALL} parcels in each. Every error says what to do in plain English, with a \`code\` for your program.` },
        { kind: 'words', text: `A shop can send ${mostAMonth.toLocaleString('en-GB')} parcels in 30 days. If you ship more, [write to Peek](${WRITE_TO_PEEK}).` },
        { kind: 'words', text: 'FedEx, Royal Mail, USPS and Correios Brazil turn many requests away, so they have a daily limit on Peek’s side.' },
        { kind: 'words', text: '`GET /v1/balance` says how many parcels you have left.' },
      ],
      beside: [
        { kind: 'table', columns: ['Code', 'What happened'], rows: ERRORS },
        { kind: 'card', title: 'An error', answer: '422', language: 'json', text: printed(SAMPLE_REFUSAL) },
      ],
    },
    {
      id: 'keeps', title: 'What Peek keeps',
      words: [
        { kind: 'words', text: 'The number, what you send with it and what the carrier answers, until 30 days after the parcel ends. You can delete one sooner.' },
        { kind: 'words', text: 'Peek never passes on the recipient’s name, address, signature or doorstep photo, even when the carrier shows them.' },
      ],
      beside: [
        { kind: 'card', title: 'DELETE /v1/parcels/{id}', address: true, samples: deleteSamples(api, id) },
        { kind: 'card', title: 'The answer', answer: '204', text: 'Gone. Nothing else to read here.' },
      ],
    },
  ];
}

/** How a fence names a language. */
const FENCE: Readonly<Record<CodeLanguage, string>> = { json: 'json', shell: 'sh', js: 'js', php: 'php', python: 'python' };
const fenced = (text: string, language: CodeLanguage) => `\`\`\`${FENCE[language]}\n${text}\n\`\`\``;

/** The whole page as Markdown, for an assistant that writes the shop's code. `contact` is where a shop writes to Peek. */
export function docsMarkdown(sections: readonly DocsSection[], { api, home, contact }: { api: string; home: URL; contact: string }): string {
  const linked = (text: string) => text.replace(/\]\(([^)]+)\)/g, (_, href: string) => `](${href === WRITE_TO_PEEK ? contact : new URL(href, home).href})`);
  const block = (part: DocsBlock): string => {
    if (part.kind === 'words') return linked(part.text);
    if (part.kind === 'way') return linked(`[${part.text}](${part.href})`);
    if (part.kind === 'table') {
      const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
      return [row(part.columns), row(['---', '---']), ...part.rows.map(([name, text]) => row([`\`${name}\``, text]))].join('\n');
    }
    const title = `**${part.address ? `\`${part.title}\`` : part.title}**${part.answer ? ` (${part.answer})` : ''}`;
    return 'samples' in part
      ? [title, ...LANGUAGES.map(({ value }) => fenced(part.samples[value], PAINT[value]))].join('\n\n')
      : `${title}\n\n${part.language ? fenced(part.text, part.language) : part.text}`;
  };
  return [
    `# Peek's tracking API`,
    DOCS_LEAD,
    [`- Address: ${api}`, '- Key: `Authorization: Bearer` and the key, from your server alone', `- OpenAPI file: ${api}/openapi.json`].join('\n'),
    ...sections.flatMap(({ title, words, beside }) => [`## ${title}`, ...[...words, ...beside].map(block)]),
  ].join('\n\n').concat('\n');
}
