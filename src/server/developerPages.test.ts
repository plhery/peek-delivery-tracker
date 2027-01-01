import { readdirSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import contract from '../../contracts/shop-api.json';
import { QUESTIONS } from '../developers/site/Questions';
import { docsMarkdown, docsSections, ERROR_CODES, SAMPLE_REFUSAL, TEST_PARCELS, WRITE_TO_PEEK, type DocsBlock } from '../developers/site/docs';
import { calledWith, SHOP_JOURNEY } from '../developers/site/journey';
import { SAMPLE_NUMBER, SAMPLE_REFERENCE } from '../developers/site/samples';
import { SUPPORT_MAIL } from '../developers/site/support';
import { carrierInfo } from '../lib/carriers';
import { STAGE_META } from '../lib/stages';
import { stubPeekEnv } from '../test/peekEnv';
import type { CarrierId } from '../types';
import { ANSWER_WITHIN_MS, RETRY_AFTER_SECONDS } from './shopApi/callbacks';
import { shopCarriers } from './shopApi/carriers';
import { ShopApiError } from './shopApi/errors';
import { callbackFor, NEW_STATE, possibleCarriers, shopParcel, type ShopParcelState } from './shopApi/parcel';
import { parcelQuery } from './shopApi/parcels';
import { registered, registerItem, testParcelOf } from './shopApi/register';
import { CALLS_A_SECOND, CARRIER_PACE, MOST_PARCELS_A_SHOP } from './shopApi/settings';
import { sampleParcel } from './shopApi/testParcels';
import { parcelRow } from './shopApi/testing';

vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers({ host: 'peek.example', 'x-forwarded-proto': 'https' }),
}));
// Outside a request there is nothing to wait for.
vi.mock('next/server', async (original) => ({ ...await original<typeof import('next/server')>(), connection: async () => undefined }));

const { shopCarriersMetadata, ShopCarriersRoute, shopDocsMetadata, ShopDocsRoute, shopLandingMetadata, ShopLandingRoute } = await import('./developerPages');

const API = 'https://peek.example/v1';
const sections = docsSections({ api: API, carriers: possibleCarriers(SAMPLE_NUMBER), mostAMonth: MOST_PARCELS_A_SHOP });
const section = (id: string) => {
  const { words, beside } = sections.find((one) => one.id === id)!;
  return [...words, ...beside];
};
const words = (id: string) => section(id).flatMap((block) => (block.kind === 'words' ? [block.text] : [])).join('\n');
const rows = (id: string, column: string) => (section(id).find((block) => block.kind === 'table' && block.columns[0] === column) as Extract<DocsBlock, { kind: 'table' }>).rows;
/** The JSON of a card, without the line that stands for what it leaves out. */
const answered = (id: string, title: string) => {
  const card = section(id).find((block) => block.kind === 'card' && block.title === title) as { text: string };
  return JSON.parse(card.text.replace(/,\n\s*…/g, '')) as Record<string, unknown>;
};
const refusedWith = (act: () => unknown) => {
  try {
    act();
  } catch (error) {
    if (error instanceof ShopApiError) return error;
    throw error;
  }
  throw new Error('Nothing was refused');
};

describe('the docs of the tracking API', () => {
  it('names the fields, filters, statuses and calls the API has, and no other', () => {
    const { message } = refusedWith(() => registerItem({ nothing: '' }, 'live'));
    expect(rows('send', 'You send').map(([name]) => name).sort()).toEqual(/It takes (.+)\.$/.exec(message)![1]!.split(', ').sort());

    const asked = refusedWith(() => parcelQuery(new URLSearchParams({ nothing: '' }), 'live')).message;
    expect(rows('ask', 'You ask for').map(([name]) => name).sort()).toEqual(/It takes (.+)\.$/.exec(asked)![1]!.split(', ').sort());

    expect(rows('statuses', 'Status').map(([name]) => name).sort()).toEqual(Object.keys(STAGE_META).sort());
    expect(sections.find(({ id }) => id === 'statuses')!.title).toBe('The eleven statuses');
    expect(Object.keys(STAGE_META)).toHaveLength(11);

    const fields = Object.keys(sampleParcel(new Date()));
    for (const [name] of rows('ask', 'In a parcel')) expect(fields, name).toContain(name);

    const after: ShopParcelState = { ...NEW_STATE, status: 'in_transit' };
    expect(rows('hear', 'The call').map(([name]) => name)).toEqual([
      callbackFor({}, after, null), callbackFor({}, { ...NEW_STATE, needs: ['postcode'] }, null), callbackFor(after, after, 'silent'),
    ]);
  });

  it('gives the codes the server refuses with, under their status', () => {
    const files = ['src/server/shopApi', 'app/v1'].flatMap((folder) => readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts')).map((name) => readFileSync(`${folder}/${name}`, 'utf8'))).join('\n');
    const statusOf = new Map([...files.matchAll(/new ShopApiError\((\d{3}), '(\w+)'/g)].map(([, status, code]) => [code, status]));
    for (const [status, codes] of Object.entries(ERROR_CODES)) for (const code of codes) expect(statusOf.get(code), code).toBe(status);
    expect(rows('limits', 'Code').map(([status]) => status)).toEqual(Object.keys(ERROR_CODES));
    expect(refusedWith(() => registerItem({ number: SAMPLE_NUMBER, postcode: '?' }, 'live')).body()).toEqual(SAMPLE_REFUSAL);
  });

  it('shows the answer and the calls as the server makes them', () => {
    const fresh = shopParcel(parcelRow({ tracking_number: SAMPLE_NUMBER, reference: SAMPLE_REFERENCE, state: { ...NEW_STATE, carriers: possibleCarriers(SAMPLE_NUMBER) } }));
    const { id, ...shown } = answered('send', 'The answer');
    expect(id).toMatch(/^pcl_\w{22}$/);
    expect(fresh).toMatchObject(shown);

    expect(answered('ask', 'The answer, one parcel of it')).toEqual(contract.components.schemas.Parcel.example);
    const fields = Object.keys(sampleParcel(new Date()));
    for (const step of SHOP_JOURNEY) {
      const { type, data } = JSON.parse(calledWith(step).text) as (typeof step)['call'];
      expect(Object.keys(contract.webhooks)).toContain(type);
      expect(Object.keys(data)).toEqual(fields.filter((field) => field in data));
      expect(Object.keys(data.scan)).toEqual(Object.keys(contract.components.schemas.Scan.properties));
      expect(data.scan.status).toBe(data.status);
      expect(calledWith(step).marked.map((line) => calledWith(step).text.split('\n')[line]!.trim().split('"')[1])).toEqual(['status', 'at', 'place', 'status', 'text']);
    }
    const [postcode] = section('missing').flatMap((block) => (block.kind === 'card' && 'text' in block ? [block.text] : []));
    expect(postcode).toContain('"parcel.needs_input"');
  });

  it('has a sample number no carrier is asked for, whichever key a shop pastes it with', () => {
    expect(refusedWith(() => registerItem({ number: SAMPLE_NUMBER }, 'live')).message).toBe('This is not a real tracking number: enter the one from your order.');
    expect(refusedWith(() => registerItem({ number: SAMPLE_NUMBER }, 'test')).message).toContain(TEST_PARCELS[0][0]);
  });

  it('names test parcels the API plays', () => {
    const played = TEST_PARCELS.map(([number]) => testParcelOf(number));
    expect(new Set(played)).toEqual(new Set(['journey', 'pickup', 'postcode', 'nothing']));
  });

  it('states the limits the server holds to', () => {
    expect(CALLS_A_SECOND).toBe(10);
    expect(words('limits')).toMatch(/^Ten calls a second, and 100 parcels in each\./);
    expect(words('limits')).toContain(`${MOST_PARCELS_A_SHOP.toLocaleString('en-GB')} parcels in 30 days`);
    const tests = registered({ outcome: 'test_limit', parcel: null });
    expect('refusal' in tests && tests.refusal.message).toContain('200 test parcels');
    expect(words('test')).toContain('200 times a day');
    expect(ANSWER_WITHIN_MS).toBe(10_000);
    expect(Math.floor(RETRY_AFTER_SECONDS.reduce((all, wait) => all + wait, 0) / 86_400)).toBe(3);
    expect(words('hear')).toMatch(/within ten seconds.+for three days/);
    for (const [carrier, { aDay }] of Object.entries(CARRIER_PACE)) {
      if (aDay === undefined) continue;
      const { name } = carrierInfo(carrier as CarrierId);
      expect(words('limits'), name).toContain(name);
      expect(QUESTIONS.find(({ question }) => question.includes('can’t read'))!.answer, name).toContain(name);
    }
  });

  it('is written for an assistant too, whole, with addresses that lead somewhere from anywhere', () => {
    const markdown = docsMarkdown(sections, { api: API, home: new URL('https://peek.example'), contact: 'https://peek.example/support.html' });
    for (const { title } of sections) expect(markdown).toContain(`\n## ${title}\n`);
    for (const [, address] of markdown.matchAll(/\]\(([^)]+)\)/g)) expect(address).toMatch(/^https:\/\//);
    expect(markdown).not.toContain(`](${WRITE_TO_PEEK})`);
    for (const language of ['sh', 'js', 'php', 'python', 'json']) expect(markdown, language).toContain(`\n\`\`\`${language}\n`);
    for (const status of Object.keys(STAGE_META)) expect(markdown).toContain(`| \`${status}\` |`);
  });
});

describe('the pages on the tracking API', () => {
  const PAGES = [
    { name: 'landing', metadata: shopLandingMetadata, route: ShopLandingRoute, screen: 'developers' },
    { name: 'docs', metadata: shopDocsMetadata, route: ShopDocsRoute, screen: 'developers/docs' },
    { name: 'carriers', metadata: shopCarriersMetadata, route: ShopCarriersRoute, screen: 'developers/carriers' },
  ];
  beforeEach(() => {
    stubPeekEnv();
    vi.stubEnv('PEEK_SHOP_API', 'invited');
    vi.stubEnv('CANONICAL_ORIGIN', 'https://peek.example');
  });
  afterEach(() => { vi.unstubAllEnvs(); });

  it.each(PAGES)('the $name is a 404 while the API is off', async ({ metadata, route }) => {
    vi.stubEnv('PEEK_SHOP_API', '');
    await expect(route()).rejects.toMatchObject({ digest: expect.stringContaining('404') });
    expect(metadata()).toEqual({});
  });

  it.each(PAGES)('the $name has one title and keeps out of search engines', async ({ metadata, route }) => {
    expect(metadata()).toMatchObject({ title: expect.stringMatching(/ — Peek$/), robots: { index: false, follow: false } });
    expect(metadata()).not.toHaveProperty('alternates');
    const html = renderToStaticMarkup(await route());
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('<main id="content"');
    expect(html).not.toContain('hello@');
  });

  it('calls the API where this server has it', async () => {
    vi.stubEnv('PEEK_SHOP_API_URL', 'https://api.example.test/v1');
    for (const route of [ShopLandingRoute, ShopDocsRoute]) {
      const html = renderToStaticMarkup(await route());
      expect(html).toContain('https://api.example.test/v1/parcels');
      expect(html).not.toContain('https://peek.example/v1/parcels');
    }
  });

  it('counts the carriers the API reads, down to the hundred', async () => {
    const count = (Math.floor(shopCarriers().length / 100) * 100).toLocaleString('en-GB');
    expect(renderToStaticMarkup(await ShopLandingRoute())).toContain(`${count}+ carriers`);
    expect(renderToStaticMarkup(await ShopCarriersRoute())).toContain(`Search ${count} carriers`);
  });

  it('says how the iPhone app is rated only where that is known, and sells no pack yet', async () => {
    const html = renderToStaticMarkup(await ShopLandingRoute());
    expect(html).not.toContain('App Store');
    expect(html.match(/<a [^>]*href="\/developers\/account"[^>]*>Get a test key<\/a>/g)).toHaveLength(3);
    expect(html).not.toMatch(/<(?:a|button)[^>]*>Buy/);
    vi.stubEnv('APP_STORE_RATING', '4.9');
    expect(renderToStaticMarkup(await ShopLandingRoute())).toContain('4.9');
  });

  it('writes to the address of the help page', () => {
    expect(readFileSync('public/support.html', 'utf8')).toContain(`data-mail="${SUPPORT_MAIL}"`);
  });
});
