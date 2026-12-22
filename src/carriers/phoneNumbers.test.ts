import { describe, expect, it } from 'vitest';
import { phoneNumbers } from './phoneNumbers';

const dials = (text: string, before = '') => phoneNumbers(text, before).map(({ dial }) => dial);

describe('the phone numbers in a page’s text', () => {
  it.each([
    ['+44 121 275 0500, Monday to Friday', '+441212750500'],
    ['+49 (0)228 90243514', '+4922890243514'],
    ['+61 (02) 87239755', '+61287239755'],
    ['+1 (787) 469-5811', '+17874695811'],
    ['+38 098 450 0609', '+380984500609'],
    ['+40742.55.22.33', '+40742552233'],
    ['+86 755 2350 8000.', '+8675523508000'],
    ['0121 275 0500 in the UK', '01212750500'],
    ['01 79 51 74 25', '0179517425'],
    ['070/222 222 (€0.30 a minute)', '070222222'],
    ['(03) 3180-700, extension 2431', '033180700'],
    ['0755-23508000', '075523508000'],
    ['1-800-387-9335', '18003879335'],
    ['1 416 979-3033', '14169793033'],
    ['(888) 899-1255', '8888991255'],
    ['1300 327 892', '1300327892'],
    ['400-021-5600', '4000215600'],
    ['800 278 708', '800278708'],
  ])('reads %s', (text, dial) => { expect(dials(text)).toEqual([dial]); });

  it('reads two beside each other, and says where each stands', () => {
    expect(phoneNumbers('Call 0121 275 0500 or +353 1 705 7600 (01 705 7600).')).toEqual([
      { index: 5, text: '0121 275 0500', dial: '01212750500' },
      { index: 22, text: '+353 1 705 7600', dial: '+35317057600' },
      { index: 39, text: '01 705 7600', dial: '017057600' },
    ]);
  });

  it.each([
    'Since 04.11.2024 and until 1/12/2026', 'from 09:00 to 18:00', 'up to 5 000 / 15 000 kg', '€1 300 200', '028145028145', 'number 00340434123456789012',
    'CEP 01427-002', 'KRS 0001008750', 'ABN 76 006 144 734', 'code 1Z 999 AA1 01 2345 6784', 'prefixes 050/093/044', 'the short code +20 15818',
  ])('leaves %s alone', (text) => { expect(dials(text)).toEqual([]); });

  it('leaves a number alone that nobody answers: a fax, or one for messages', () => {
    expect(dials(' 0121 275 0500', 'Fax:')).toEqual([]);
    expect(dials('传真：+372 640 4011')).toEqual([]);
    expect(dials('WhatsApp +55 11 4003-8210')).toEqual([]);
    expect(dials('Text "start" to 703-348-8441 or (703) 348-8441')).toEqual(['7033488441']);
    // The words belong to the number right after them.
    expect(dials('Fax 0121 275 0501, phone 0121 275 0500')).toEqual(['01212750500']);
  });
});
