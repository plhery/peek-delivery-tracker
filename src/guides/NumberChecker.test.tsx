import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import de from '../../shared/locales/de.json';
import en from '../../shared/locales/en.json';
import es from '../../shared/locales/es.json';
import fr from '../../shared/locales/fr.json';
import { CARRIER_LINKS } from '../generated/carriers';
import { CARRIER_HANDOFF_STORAGE_KEY } from '../lib/carrierHandoffConfig';
import type { GuideLanguage, Locale } from '../lib/locale';
import { translateMessage, type Messages, type Translate } from '../lib/messages';
import { GuidePage } from './GuidePage';
import { parseGuide } from './markdown';
import { pickCandidate, pressEnter } from '../test/inputMethod';

const analytics = vi.hoisted(() => ({ trackScreen: vi.fn(), trackAction: vi.fn(), startAnalytics: vi.fn(async () => undefined) }));
vi.mock('../lib/analytics', () => analytics);
const landing = vi.hoisted(() => ({ ahead: vi.fn(), open: vi.fn() }));
/** The way to the landing, told the page's language: what a page asks of it, and that Track takes it. */
vi.mock('../lib/landingAhead', async () => {
  const { useMemo, useState } = await import('react');
  return { useLanding: (locale: string) => {
    const [opening, setOpening] = useState(false);
    return { opening, ...useMemo(() => ({ ahead: () => landing.ahead(locale), open: () => { landing.open(locale); setOpening(true); } }), [locale]) };
  } };
});

const t = (locale: Locale, messages: Messages): Translate => (key, variables) => translateMessage(locale, key, variables, messages);
const guideSource = [
  '---', 'title: Tracking number formats', 'description: Which carrier a number belongs to.', 'slug: tracking-number-formats',
  'picture: Pip reads a label.', 'published: 2026-10-04', 'updated: 2026-10-10', '---', '',
  'The lead: letters and length tell the carrier.', '',
  ':::checker', ':::', '',
  '## Formats', '', 'A paragraph.', '',
  ':::sources', '- [UPU](https://www.upu.int/) – the standard', ':::', '',
].join('\n');
const guide = parseGuide(guideSource);
const page = (locale: GuideLanguage, messages: Messages) => render(<GuidePage guide={guide} id="tracking-number-formats" locale={locale} t={t(locale, messages)} links={[]} others={[]} />);
const carrier = (locale: Locale, id: string) => CARRIER_LINKS[locale].find((link) => link.id === id)!;
const yunexpress = (locale: Locale) => carrier(locale, 'yunexpress');

beforeEach(() => {
  analytics.trackAction.mockClear();
  landing.ahead.mockClear();
  landing.open.mockClear();
});
afterEach(() => {
  sessionStorage.clear();
});

describe('the number checker in a guide', () => {
  it('stands where the guide places it, and says what it does until something is typed', () => {
    page('en', en);
    const field = screen.getByRole('textbox', { name: 'Which carrier is this number?' });
    expect(field).toHaveAttribute('placeholder', en['add.trackingPlaceholder']);
    expect(field).toHaveAccessibleDescription(en['guides.checker.hint']);
    // Below the lead, above the first section.
    expect(document.querySelector('.guide-lead')!.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(field.compareDocumentPosition(screen.getByRole('heading', { level: 2, name: 'Formats' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('fetches the landing ahead once someone is in the field, not before', async () => {
    const user = userEvent.setup();
    page('en', en);
    expect(landing.ahead).not.toHaveBeenCalled();
    await user.click(screen.getByRole('textbox', { name: 'Which carrier is this number?' }));
    await waitFor(() => expect(landing.ahead).toHaveBeenCalledExactlyOnceWith('en'));
  });

  it('names the one carrier a number’s shape proves, leading to its page where the guide’s language has one', async () => {
    const user = userEvent.setup();
    page('en', en);
    const field = screen.getByRole('textbox', { name: 'Which carrier is this number?' });
    await user.type(field, '1Z999AA10123456784');
    const result = document.getElementById('number-checker-result')!;
    expect(await within(result).findByText('UPS')).toBeVisible();
    expect(result).toHaveTextContent(`1Z999AA10123456784${en['add.detectedCarrier']}UPS`);
    expect(within(result).getByRole('link', { name: 'UPS' })).toHaveAttribute('href', `/carriers/${carrier('en', 'ups').slug}`);
    await user.clear(field);
    await user.type(field, 'YT1234567890123456');
    expect(await within(result).findByRole('link', { name: 'YunExpress' })).toHaveAttribute('href', `/carriers/${yunexpress('en').slug}`);
    expect(result).not.toHaveTextContent(en['guides.checker.maybeNote']);
    // Emptied, it says what it does again.
    await user.clear(field);
    expect(result).toHaveTextContent(en['guides.checker.hint']);
  });

  it('names a carrier without a link where the guide’s language has no page for it', async () => {
    const user = userEvent.setup();
    page('de', de);
    // Pos Malaysia, which has no page in any language (Deppon gained one in G543).
    expect(Object.values(CARRIER_LINKS).flat().some(({ catalog }) => catalog === 'pos-malaysia')).toBe(false);
    await user.type(screen.getByRole('textbox', { name: de['guides.checker.label'] }), 'MYPM12345678901');
    const result = document.getElementById('number-checker-result')!;
    expect(await within(result).findByText('Pos Malaysia')).toBeVisible();
    expect(within(result).queryByRole('link')).toBeNull();
  });

  it('lists the carriers a shape fits without proving one, by the name of their page in the guide’s language', async () => {
    const user = userEvent.setup();
    page('de', de);
    await user.type(screen.getByRole('textbox', { name: de['guides.checker.label'] }), 'LP12345678901234');
    const result = document.getElementById('number-checker-result')!;
    const cainiao = CARRIER_LINKS.de.find(({ id }) => id === 'cainiao')!;
    expect(await within(result).findByRole('link', { name: 'Cainiao' })).toHaveAttribute('href', `/de/carriers/${cainiao.slug}`);
    expect(result).toHaveTextContent(de['guides.checker.maybe']);
    expect(result).toHaveTextContent(de['guides.checker.maybeNote']);
  });

  it('says when no carrier writes numbers so, when a postal number’s check digit fails, and whose order number it is', async () => {
    const user = userEvent.setup();
    page('en', en);
    const field = screen.getByRole('textbox', { name: 'Which carrier is this number?' });
    const result = document.getElementById('number-checker-result')!;
    await user.type(field, '12345');
    expect(await within(result).findByText(en['guides.checker.none'])).toBeVisible();
    await user.clear(field);
    // A letter where the check digit stands: read as the digit it looks like, the number adds up.
    await user.type(field, 'RR12345678SCH');
    expect(await within(result).findByText('RR123456785CH')).toBeVisible();
    expect(result).toHaveTextContent(`${en['door.typo.check']} Did you mean RR123456785CH?`);
    await user.clear(field);
    await user.type(field, '123-1234567-1234567');
    expect(await within(result).findByText(en['door.order.amazon.title'])).toBeVisible();
    await user.clear(field);
    await user.type(field, 'po00000000000000000000');
    expect(await within(result).findByText(en['door.order.temu.title'])).toBeVisible();
    expect(result).toHaveTextContent(en['door.order.temu.body']);
    await user.clear(field);
    await user.type(field, 'GSH0A1B2C3D4E5F');
    expect(await within(result).findByText(en['door.order.shein.title'])).toBeVisible();
    expect(result).toHaveTextContent(en['door.order.shein.body']);
  });

  it('names Temu’s order number in the guide’s language', async () => {
    const user = userEvent.setup();
    page('fr', fr);
    await user.type(screen.getByRole('textbox', { name: fr['guides.checker.label'] }), 'PO-000-00000000000000000');
    const result = document.getElementById('number-checker-result')!;
    expect(await within(result).findByText(fr['door.order.temu.title'])).toBeVisible();
    // The body's colon keeps its no-break space, which the text matcher would fold.
    expect(result.textContent).toContain(fr['door.order.temu.body']);
  });

  it('reads every number of a pasted message, each with its carrier', async () => {
    const user = userEvent.setup();
    page('fr', fr);
    const field = screen.getByRole('textbox', { name: fr['guides.checker.label'] });
    await user.click(field);
    await user.paste('Ton colis UPS 1Z999AA10123456784\nEt YunExpress YT1234567890123456');
    const result = document.getElementById('number-checker-result')!;
    expect(await within(result).findByRole('link', { name: 'YunExpress' })).toHaveAttribute('href', `/fr/carriers/${yunexpress('fr').slug}`);
    expect(within(result).getAllByRole('listitem').map((item) => item.querySelector('code')!.textContent)).toEqual(['1Z999AA10123456784', 'YT1234567890123456']);
  });

  it('hands what was typed to the landing of the guide’s language, never through its address, and goes nowhere empty', async () => {
    const user = userEvent.setup();
    page('de', de);
    const field = screen.getByRole('textbox', { name: de['guides.checker.label'] });
    await user.click(screen.getByRole('button', { name: de['sample.yours.action'] }));
    expect(landing.open).not.toHaveBeenCalled();
    expect(field).toHaveFocus();
    await user.type(field, '1Z999AA10123456784');
    expect(analytics.trackAction).not.toHaveBeenCalled();
    const track = screen.getByRole('button', { name: de['sample.yours.action'] });
    expect(track).not.toHaveAttribute('aria-busy');
    await user.type(field, '{Enter}');
    expect(landing.open).toHaveBeenCalledExactlyOnceWith('de');
    expect(track).toHaveAttribute('aria-busy', 'true');
    // Counted once as it is sent, with nothing typed in it.
    expect(analytics.trackAction).toHaveBeenCalledExactlyOnceWith('guide-lookup');
    expect(JSON.parse(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)!)).toMatchObject({ text: '1Z999AA10123456784' });
    expect(JSON.parse(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)!)).not.toHaveProperty('carrier');
    // Without a script, the form opens the landing alone: the field has no name to send.
    expect(field.closest('form')).toHaveAttribute('action', '/de');
    expect(field).not.toHaveAttribute('name');
  });

  it('hands on the carrier the guide names as the landing’s hint', async () => {
    const user = userEvent.setup();
    const named = parseGuide(guideSource.replace(':::checker\n', ':::checker celeritas\n'));
    render(<GuidePage guide={named} id="el-corte-ingles-orders" locale="es" t={t('es', es)} links={[]} others={[]} />);
    await user.type(screen.getByRole('textbox', { name: es['guides.checker.label'] }), '1234567890123{Enter}');
    expect(landing.open).toHaveBeenCalledExactlyOnceWith('es');
    expect(JSON.parse(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)!)).toMatchObject({ text: '1234567890123', carrier: 'celeritas' });
    // An El Corte Inglés order number goes on alone: no carrier tracks it.
    const field = screen.getByRole('textbox', { name: es['guides.checker.label'] });
    for (const order of ['2690000000001', 'Pedido nº 2590000000001']) {
      await user.clear(field);
      await user.type(field, `${order}{Enter}`);
      expect(JSON.parse(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)!)).toEqual(expect.objectContaining({ text: order }));
      expect(JSON.parse(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)!)).not.toHaveProperty('carrier');
    }
    // A longer number that starts the same way is no order number.
    await user.clear(field);
    await user.type(field, '26900000000012{Enter}');
    expect(JSON.parse(sessionStorage.getItem(CARRIER_HANDOFF_STORAGE_KEY)!)).toMatchObject({ text: '26900000000012', carrier: 'celeritas' });
  });

  it('leaves the Enter that picks an input method’s candidate to the input method', async () => {
    const user = userEvent.setup();
    page('en', en);
    const field = screen.getByRole('textbox', { name: 'Which carrier is this number?' });
    await user.type(field, 'RR123456785CH');
    pickCandidate(field);
    expect(landing.open).not.toHaveBeenCalled();
    pressEnter(field);
    expect(landing.open).toHaveBeenCalledExactlyOnceWith('en');
  });

  it('opens the landing at its own address from an English guide', async () => {
    const user = userEvent.setup();
    page('en', en);
    await user.type(screen.getByRole('textbox', { name: 'Which carrier is this number?' }), 'RR123456785CH');
    await user.click(screen.getByRole('button', { name: en['sample.yours.action'] }));
    expect(landing.open).toHaveBeenCalledExactlyOnceWith('en');
  });
});
