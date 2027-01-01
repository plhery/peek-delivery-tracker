import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import de from '../../shared/locales/de.json';
import en from '../../shared/locales/en.json';
import { CARRIER_LINKS, type CarrierLink } from '../generated/carriers';
import { parseCarrierText, type CarrierText } from '../guides/markdown';
import { CARRIER_HANDOFF_STORAGE_KEY } from '../lib/carrierHandoffConfig';
import type { Locale } from '../lib/locale';
import { translateMessage, type Messages, type Translate } from '../lib/messages';
import type { Opening } from '../lib/openingTimesConfig';
import { CarrierIndex } from './CarrierIndex';
import { CarrierPage } from './CarrierPage';
import { CarrierTracker } from './CarrierTracker';
import { pickCandidate, pressEnter } from '../test/inputMethod';

const mocks = vi.hoisted(() => ({ track: vi.fn(), ahead: vi.fn(), open: vi.fn() }));
/** The way to the landing, told the page's language: what a page asks of it, and that Track takes it. */
vi.mock('../lib/landingAhead', async () => {
  const { useMemo, useState } = await import('react');
  return { useLanding: (locale: string) => {
    const [opening, setOpening] = useState(false);
    return { opening, ...useMemo(() => ({ ahead: () => mocks.ahead(locale), open: () => { mocks.open(locale); setOpening(true); } }), [locale]) };
  } };
});
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));

const t = (locale: Locale, messages: Messages): Translate => (key, variables) => translateMessage(locale, key, variables, messages);
const [carrier, neighbour] = CARRIER_LINKS.en;
const guides = [{ id: 'tracking-statuses', slug: 'tracking-statuses-explained', title: 'Tracking statuses, explained' }];
const text = parseCarrierText([
  '---', `title: ${carrier.title}`, 'description: What its numbers look like.', `slug: ${carrier.slug}`,
  'published: 2026-10-04', 'updated: 2026-11-09', '---', '',
  `The lead, with [the statuses](guide:tracking-statuses), [${neighbour.name}](carrier:${neighbour.id}) and [Peek](/).`, '',
  '## Numbers', '', 'A paragraph.', '',
  '## Statuses', '', 'Another.', '',
  '## Questions', '', '### Where is it?', '', 'On its way.', '',
  ':::sources', '- [The carrier](https://carrier.example/)', ':::', '',
].join('\n'));
const others = [{ link: neighbour, description: 'About the other carrier.' }];

beforeEach(() => {
  mocks.track.mockClear();
  mocks.ahead.mockClear();
  mocks.open.mockClear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('a carrier’s page', () => {
  it('shows its title, when it was updated, the tracker, then its text with the list of its sections', () => {
    const opening = window.peekOpening = { page: 'carrier', sent: true, end: vi.fn() } as Opening;
    render(<CarrierPage text={text} carrier={carrier} locale="en" t={t('en', en)} guides={guides} others={[]} />);
    // A measured opening ends as the page comes alive.
    expect(opening.works).toEqual(expect.any(Number));
    expect(window.peekOpening).toBeUndefined();
    expect(screen.getByRole('heading', { level: 1, name: carrier.title })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Carriers' })).toHaveAttribute('href', '/carriers');
    expect(screen.getByText('Updated 9 November 2026')).toHaveAttribute('datetime', '2026-11-09');
    // The tracker stands where a guide has its picture: before the answer.
    const field = screen.getByRole('textbox', { name: `Track a ${carrier.name} parcel` });
    expect(field.compareDocumentPosition(document.querySelector('.guide-lead')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(field).toHaveAccessibleDescription(`Peek is an independent tracker, not ${carrier.name}. It shows what ${carrier.name}’s own tracking publishes.`);
    expect(document.querySelector('figure')).toBeNull();
    // A guide, another carrier's page and the tracker, in the page's language.
    expect(screen.getByRole('link', { name: 'the statuses' })).toHaveAttribute('href', '/guides/tracking-statuses-explained');
    expect(screen.getByRole('link', { name: neighbour.name })).toHaveAttribute('href', `/carriers/${neighbour.slug}`);
    expect(screen.getByRole('link', { name: 'Peek' })).toHaveAttribute('href', '/');
    const contents = screen.getByRole('navigation', { name: 'In this guide' });
    expect(within(contents).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['#numbers', '#statuses', '#questions']);
    expect(screen.getByRole('heading', { level: 3, name: 'Where is it?' })).toBeVisible();
    expect(screen.getAllByRole('link', { name: 'Track your parcel' }).at(-1)).toHaveAttribute('href', '/');
    expect(screen.queryByRole('navigation', { name: 'Other carriers' })).toBeNull();
  });

  it('says only that Peek is not the carrier where Peek links to its tracking and reads none', () => {
    const amazon = CARRIER_LINKS.en.find(({ id }) => id === 'amazon-logistics')!;
    render(<CarrierPage text={text} carrier={amazon} locale="en" t={t('en', en)} guides={guides} others={[]} />);
    expect(screen.getByRole('textbox', { name: `Track a ${amazon.name} parcel` })).toHaveAccessibleDescription(`Peek is an independent tracker, not ${amazon.name}.`);
  });

  it('gives its status section the address a parcel’s link leads to, beside the heading’s own', () => {
    const { container } = render(<CarrierPage text={text} carrier={carrier} locale="en" t={t('en', en)} guides={guides} others={[]} statuses="numbers" />);
    expect(container.querySelector('h2#numbers > span#statuses')).not.toBeNull();
    // A heading that already has the address keeps it alone.
    const statuses = render(<CarrierPage text={text} carrier={carrier} locale="en" t={t('en', en)} guides={guides} others={[]} statuses="statuses" />);
    expect(statuses.container.querySelectorAll('#statuses')).toHaveLength(1);
  });

  describe('phone numbers in its text', () => {
    const called: CarrierText = { ...text, blocks: [
      { type: 'heading', level: 2, id: 'contact', text: [{ type: 'text', text: 'Call 0121 275 0500' }], plain: 'Call 0121 275 0500' },
      { type: 'list', ordered: false, items: [
        [{ type: 'strong', children: [{ type: 'text', text: 'Phone:' }] }, { type: 'text', text: ' 0121 275 0500 or +44 (0)333 888 0016, or help@post.example.' }],
        [{ type: 'strong', children: [{ type: 'text', text: 'Fax:' }] }, { type: 'text', text: ' 0121 275 0501' }],
      ] },
      { type: 'sources', items: [[{ type: 'text', text: 'The number 0121 275 0502' }]] },
    ] };
    const page = (id: CarrierLink['id'] = 'dpd-uk') => <CarrierPage text={called} carrier={{ ...carrier, id }} locale="en" t={t('en', en)} guides={guides} others={[]} />;
    const calls = (container: HTMLElement) => [...container.querySelectorAll('a[href^="tel:"]')].map((link) => [link.textContent, link.getAttribute('href')]);
    const agent = (value: string) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(value);
    afterEach(() => { vi.restoreAllMocks(); });

    it.each([
      ['an iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Mobile/15E148 Safari/604.1'],
      ['an Android phone', 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36'],
    ])('call on a tap on %s, and count as shown once and at each call', (phone, value) => {
      agent(value);
      vi.stubGlobal('location', { ...window.location, pathname: `/carriers/${phone}` });
      const { container } = render(page());
      // Not the heading's, the fax or the source's.
      expect(calls(container)).toEqual([['0121 275 0500', 'tel:01212750500'], ['+44 (0)333 888 0016', 'tel:+443338880016']]);
      expect(container.querySelector('li')).toHaveTextContent('Phone: 0121 275 0500 or +44 (0)333 888 0016, or help@post.example.');
      expect(mocks.track.mock.calls).toEqual([['carrier-phone-shown']]);
      const link = container.querySelector<HTMLAnchorElement>('a[href^="tel:"]')!;
      link.addEventListener('click', (event) => event.preventDefault());
      fireEvent.click(link);
      expect(mocks.track.mock.calls).toEqual([['carrier-phone-shown'], ['carrier-phone-call']]);
    });

    it.each([
      ['a computer', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15'],
      ['a tablet', 'Mozilla/5.0 (Linux; Android 15; SM-X710) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36'],
    ])('stay text on %s', (_name, value) => {
      agent(value);
      const { container } = render(page());
      expect(calls(container)).toEqual([]);
      expect(mocks.track).not.toHaveBeenCalled();
    });

    it('stay text in what the server sends, and on the English pages held back', () => {
      agent('Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Mobile/15E148');
      expect(renderToStaticMarkup(page())).not.toContain('tel:');
      expect(calls(render(page('speedy')).container)).toEqual([]);
    });
  });

  it('leads to the other carriers of its language, each by a dot of its colour that only decorates', () => {
    render(<CarrierPage text={text} carrier={carrier} locale="de" t={t('de', de)} guides={guides} others={others} />);
    expect(screen.getByRole('link', { name: 'Paketdienste' })).toHaveAttribute('href', '/de/carriers');
    const more = screen.getByRole('navigation', { name: 'Weitere Paketdienste' });
    const [card] = within(more).getAllByRole('link');
    expect(card).toHaveAttribute('href', `/de/carriers/${neighbour.slug}`);
    expect(card).toHaveTextContent(`${neighbour.name}${neighbour.title}About the other carrier.`);
    const swatch = card.querySelector<HTMLElement>('.carrier-swatch')!;
    expect(swatch).toHaveAttribute('aria-hidden', 'true');
    expect(swatch.style.background).not.toBe('');
    expect(swatch.textContent).toBe('');
    expect(screen.getByRole('textbox', { name: `Sendung von ${carrier.name} verfolgen` })).toBeVisible();
  });
});

describe('the carriers’ own page', () => {
  it('lists the carriers of its language, each with its name, its page’s title and what it answers', () => {
    render(<CarrierIndex locale="en" t={t('en', en)} carriers={CARRIER_LINKS.en.map((link) => ({ link, description: `About ${link.id}.` }))} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Tracking by carrier' })).toBeVisible();
    expect(screen.getByText(/Peek tracks more than 5,500 carriers/)).toBeVisible();
    const cards = screen.getAllByRole('link');
    expect(cards.map((card) => card.getAttribute('href'))).toEqual(CARRIER_LINKS.en.map(({ slug }) => `/carriers/${slug}`));
    expect(within(cards[0]).getByText(carrier.title)).toBeVisible();
    expect(within(cards[0]).getByText(`About ${carrier.id}.`)).toBeVisible();
  });

  it('keeps an address a card names out of Cloudflare\'s email obfuscation, which would show "[email protected]" for it', () => {
    const markup = renderToStaticMarkup(<CarrierIndex locale="en" t={t('en', en)} carriers={[{ link: carrier, description: 'Write to help@post.example.' }]} />);
    expect(markup).toContain('Write to <span><!--email_off-->help@post.example<!--/email_off--></span>.');
  });

  it('has no list where its language has no carrier yet', () => {
    render(<CarrierIndex locale="en" t={t('en', en)} carriers={[]} />);
    expect(screen.queryByRole('list')).toBeNull();
  });
});

describe('the tracker on a carrier’s page', () => {
  const tracker = (locale: Locale = 'en') => render(<CarrierTracker locale={locale} carrier="brt" color="#dc0032" label="Track a BRT parcel"
    placeholder="Paste a number, link, or message" action="Track your parcel" note="Peek is an independent tracker, not BRT." />);

  it('without a script, opens the landing of its language and sends nothing typed, since its field has no name', () => {
    tracker('it');
    const field = screen.getByRole('textbox', { name: 'Track a BRT parcel' });
    expect(field).not.toHaveAttribute('name');
    expect(field.closest('form')).toHaveAttribute('action', '/it');
    expect(field.closest('form')).toHaveAttribute('method', 'get');
    expect(field.closest('form')!.querySelectorAll('[name]')).toHaveLength(0);
  });

  it('hands what was typed to the landing, never through its address', async () => {
    const user = userEvent.setup();
    tracker('it');
    await user.type(screen.getByRole('textbox'), '  0123456789012  ');
    const track = screen.getByRole('button', { name: 'Track your parcel' });
    expect(track).not.toHaveAttribute('aria-busy');
    await user.click(track);
    expect(mocks.open).toHaveBeenCalledExactlyOnceWith('it');
    // Greyed while the landing opens.
    expect(track).toHaveAttribute('aria-busy', 'true');
    expect(JSON.parse(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)!)).toMatchObject({ text: '0123456789012', at: expect.any(Number), carrier: 'brt' });
    // Counted as the carrier page's own lookup, with nothing typed in it.
    expect(mocks.track).toHaveBeenCalledExactlyOnceWith('carrier-page-lookup');
  });

  it('fetches the landing ahead once someone is in the field, not before', async () => {
    const user = userEvent.setup();
    tracker('it');
    expect(mocks.ahead).not.toHaveBeenCalled();
    await user.click(screen.getByRole('textbox'));
    expect(mocks.ahead).toHaveBeenCalledExactlyOnceWith('it');
  });

  it('fetches it for someone who was in the field before the page came alive', () => {
    const container = document.body.appendChild(document.createElement('div'));
    const page = <CarrierTracker locale="en" carrier="brt" color="#dc0032" label="Track" placeholder="" action="Track" note="" />;
    container.innerHTML = renderToString(page);
    container.querySelector('textarea')!.focus();
    render(page, { container, hydrate: true });
    expect(mocks.ahead).toHaveBeenCalledExactlyOnceWith('en');
  });

  it('tracks on Enter, and keeps Shift+Enter for a new line in a pasted message', async () => {
    const user = userEvent.setup();
    tracker();
    const field = screen.getByRole('textbox');
    await user.type(field, 'Your parcel{Shift>}{Enter}{/Shift}0123456789012');
    expect(mocks.open).not.toHaveBeenCalled();
    expect(field).toHaveValue('Your parcel\n0123456789012');
    await user.type(field, '{Enter}');
    // The landing's own address: at `/`, someone signed in sees their deliveries.
    expect(mocks.open).toHaveBeenCalledExactlyOnceWith('en');
    expect(JSON.parse(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)!).text).toBe('Your parcel\n0123456789012');
  });

  it('leaves the Enter that picks an input method’s candidate to the input method', async () => {
    const user = userEvent.setup();
    tracker();
    const field = screen.getByRole('textbox');
    await user.type(field, '0123456789012');
    pickCandidate(field);
    expect(mocks.open).not.toHaveBeenCalled();
    pressEnter(field);
    expect(mocks.open).toHaveBeenCalledExactlyOnceWith('en');
  });

  it('goes nowhere with an empty field, and puts the cursor in it', async () => {
    const user = userEvent.setup();
    tracker();
    await user.type(screen.getByRole('textbox'), '   ');
    await user.click(screen.getByRole('button', { name: 'Track your parcel' }));
    expect(mocks.open).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)).toBeNull();
    expect(mocks.track).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});
