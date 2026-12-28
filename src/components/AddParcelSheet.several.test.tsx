import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { lookupCarrier } from '../lib/carrierDetection';
import { carrierInfo, formatTrackingNumber } from '../lib/carriers';
import { severalNumbers, oneOfSeveral } from '../lib/severalNumbers';
import { pickCarrier } from '../test/carrierPicker';
import { ParcelAlreadyExistsError } from '../types';
import { AddParcelSheet } from './AddParcelSheet';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));
vi.mock('../lib/carrierDetection', () => ({ lookupCarrier: vi.fn(async (trackingNumber: string) => ({ trackingNumber, carrier: 'unknown' })) }));
afterEach(() => vi.clearAllMocks());

// Every number here is fictional.
const UPS = '1ZDEMO202600000001';
const POST = 'LF123436785DE';
const PLAIN = '00000000000001';
const MESSAGE = `Two parcels are on their way: ${UPS} and ${POST}.`;
const read = (text: string) => severalNumbers(text, 'CH').map(({ normalized }) => normalized);

describe('the numbers of a pasted text', () => {
  it('reads those a message names, and a list of numbers whatever their carriers', () => {
    expect(read(MESSAGE)).toEqual([UPS, POST]);
    for (const list of [`${UPS}\n${PLAIN}`, `${UPS}, ${PLAIN}`, ` ${UPS} ; ${PLAIN};\n`, `${UPS} ${PLAIN}`, `${UPS}\n${PLAIN}\n${UPS}`]) expect(read(list), list).toEqual([UPS, PLAIN]);
  });

  it('reads those one tracking label lists, though their shapes prove no carrier', () => {
    for (const list of ['Tracking number(s): 384756102938, 384756102949', 'Hello,\nTracking numbers: 384756102938 and 384756102949\nThank you']) {
      expect(read(list), list).toEqual(['384756102938', '384756102949']);
    }
    // One label, one number: what follows is another kind's.
    for (const text of ['Tracking number: 384756102938, order 384756102949', 'Tracking number: 384756102938 from DHL']) expect(read(text), text).toEqual([]);
  });

  it('leaves one number, its groups, an order’s number and what Add holds back as they were', () => {
    for (const text of ['', UPS, `${UPS}\n${UPS}`, '1Z DEMO 2026 0000 0001', '0000 0000 0000 01', '0000000 0000001',
      `Order 304-1234567-1234567, parcel ${UPS}`, `${UPS}\nTBA123456789012`, `${UPS}\n123456`, `Hello\n${UPS}`]) expect(read(text), text).toEqual([]);
  });

  it('reads one number broken over two lines as the one it is', () => {
    expect(read('0034 0434 1610\n9400 0007')).toEqual([]);
    expect(read('003404341610\r\n94000007')).toEqual([]);
    // Parted by a comma they are two, and so are two whole numbers, one per line.
    expect(read('003404341610, 94000007')).toEqual(['003404341610', '94000007']);
    expect(read(`00340434161094000007\n${PLAIN}`)).toEqual(['00340434161094000007', PLAIN]);
  });

  it('offers at most ten', () => {
    expect(read(Array.from({ length: 14 }, (_, index) => `000000000000${10 + index}`).join('\n'))).toHaveLength(10);
  });

  it('names a carrier only where it needs nothing more, and gives it the postcode given before', () => {
    const number = (trackingNumber: string, carrier: 'ups' | 'gls-de' | 'unknown', confidence: 'high' | 'low' = 'high') =>
      ({ normalized: trackingNumber, match: { trackingNumber, source: 'text' as const, carrier, confidence, candidates: [], preferred: [] } });
    // Each goes with the postcode its own link holds, ahead of one given before (made-up numbers and postcodes).
    const links = severalNumbers('https://parcel.trunkrs.nl/400000001/1234AB\nhttps://parcel.trunkrs.nl/400000002/5678CD', 'NL');
    expect(links.map((each) => oneOfSeveral(each, [{ carrier: 'trunkrs', postcode: '1011 EF' }], 'NL'))).toEqual([
      { trackingNumber: '400000001', carrier: 'trunkrs', carrierFrom: 'format', dpdPostcode: '1234AB' },
      { trackingNumber: '400000002', carrier: 'trunkrs', carrierFrom: 'format', dpdPostcode: '5678CD' },
    ]);
    expect(oneOfSeveral(number(UPS, 'ups'), [], 'CH')).toEqual({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' });
    expect(oneOfSeveral(number(UPS, 'ups', 'low'), [], 'CH')).toEqual({ trackingNumber: UPS, carrier: 'unknown', carrierFrom: 'none' });
    expect(oneOfSeveral(number(PLAIN, 'unknown'), [], 'CH')).toEqual({ trackingNumber: PLAIN, carrier: 'unknown', carrierFrom: 'none' });
    expect(oneOfSeveral(number('01234567890', 'gls-de'), [], 'DE')).toEqual({ trackingNumber: '01234567890', carrier: 'unknown', carrierFrom: 'none' });
    expect(oneOfSeveral(number('01234567890', 'gls-de'), [{ carrier: 'gls-de', postcode: '10115', country: 'DE' }], 'DE'))
      .toEqual({ trackingNumber: '01234567890', carrier: 'gls-de', carrierFrom: 'format', dpdPostcode: '10115' });
  });
});

describe('Add given several numbers', () => {
  const sheet = (props: Partial<Parameters<typeof AddParcelSheet>[0]> = {}) => {
    const onAdd = vi.fn<Parameters<typeof AddParcelSheet>[0]['onAdd']>(async ({ trackingNumber }) => ({ id: `id-${trackingNumber}` }));
    const onClose = vi.fn();
    const onAdded = vi.fn();
    render(<AddParcelSheet onAdd={onAdd} onClose={onClose} onAdded={onAdded} initialTrackingInput={MESSAGE} {...props} />);
    return { onAdd: (props.onAdd ?? onAdd) as typeof onAdd, onClose, onAdded, user: userEvent.setup() };
  };
  const list = () => screen.getByRole('group', { name: '2 tracking numbers in this text' });
  const counted = () => vi.mocked(trackAction).mock.calls.filter(([name]) => name.startsWith('add-several-'));

  it('offers them all and adds both under the name given', async () => {
    const { onAdd, onClose, onAdded, user } = sheet();
    expect(within(list()).getAllByRole('checkbox').every((box) => (box as HTMLInputElement).checked)).toBe(true);
    expect(screen.queryByRole('button', { name: /Change$/ })).not.toBeInTheDocument();
    expect(counted()).toEqual([['add-several-shown']]);
    // A screen reader hears how many there are as they are found.
    expect(document.querySelector('.add-parcel-notices')).toHaveTextContent('2 tracking numbers in this text');
    await user.type(screen.getByRole('textbox', { name: /What’s inside|Title|Name/i }), 'Shoes');
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(onAdd.mock.calls.map(([input]) => input)).toEqual([
      { trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format', label: 'Shoes' },
      expect.objectContaining({ trackingNumber: POST, label: 'Shoes' }),
    ]);
    expect(onAdded).toHaveBeenCalledExactlyOnceWith(`id-${UPS}`);
    expect(counted()).toEqual([['add-several-shown'], ['add-several-add', 'success', undefined, 'all']]);
    expect(JSON.stringify(vi.mocked(trackAction).mock.calls)).not.toContain('DEMO');
  });

  it('treats the one left as a number typed alone', async () => {
    const apiAuth = { userId: 'test-user', getAccessToken: async () => 'test-token' };
    const { onAdd, user } = sheet({ apiAuth, initialTrackingInput: `${UPS}\n${PLAIN}` });
    expect(lookupCarrier).not.toHaveBeenCalled();
    await user.click(screen.getByRole('checkbox', { name: /^1Z/ }));
    await waitFor(() => expect(vi.mocked(lookupCarrier).mock.calls.map(([number]) => number)).toEqual([PLAIN]));
    expect(screen.getByRole('button', { name: /Change$/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add parcel' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ trackingNumber: PLAIN, carrier: 'unknown' })));
    expect(counted().at(-1)).toEqual(['add-several-add', 'success', undefined, 'one']);
  });

  it('adds nothing with every number left out, and all again once picked', async () => {
    const { user } = sheet();
    for (const box of within(list()).getAllByRole('checkbox')) await user.click(box);
    expect(screen.getByRole('button', { name: 'Add parcel' })).toBeDisabled();
    expect(screen.queryByText('Peek couldn’t find a tracking number. Paste the number or a tracking link.')).not.toBeInTheDocument();
    for (const box of within(list()).getAllByRole('checkbox')) await user.click(box);
    expect(screen.getByRole('button', { name: 'Add 2 parcels' })).toBeEnabled();
  });

  it('asks which it is of a number printed in two halves, and adds the whole one or the halves, never both', async () => {
    const { onAdd, user } = sheet({ initialTrackingInput: 'Tracking number: 384756102938 384756102949' });
    const [whole, first, second] = within(screen.getByRole('group', { name: '3 tracking numbers in this text' })).getAllByRole('checkbox');
    for (const box of [whole, first, second]) expect(box).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Add parcel' })).toBeDisabled();
    await user.click(first!);
    await user.click(second!);
    expect(screen.getByRole('button', { name: 'Add 2 parcels' })).toBeEnabled();
    await user.click(whole!);
    expect(first).not.toBeChecked();
    expect(second).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Add parcel' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledOnce());
    expect(onAdd.mock.calls[0]![0].trackingNumber.replace(/\s/g, '')).toBe('384756102938384756102949');
  });

  it('says which one is followed already, and offers the other', () => {
    sheet({ heldNumbers: new Map([[UPS, 'held']]) });
    const row = screen.getByRole('checkbox', { name: /You’re already tracking this parcel\.$/ });
    expect(row).toBeDisabled();
    expect(row).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Add parcel' })).toBeEnabled();
  });

  it('passes over one the server says is followed', async () => {
    const onAdd = vi.fn(async ({ trackingNumber }: { trackingNumber: string }) => {
      if (trackingNumber === UPS) throw new ParcelAlreadyExistsError('held', 'held');
      return { id: 'second' };
    });
    const { onAdded, user } = sheet({ onAdd });
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(onAdded).toHaveBeenCalledExactlyOnceWith('second'));
  });

  it('tells a screen reader that they are all followed already', async () => {
    const onAdd = vi.fn(async () => { throw new ParcelAlreadyExistsError('held', 'held'); });
    const { onClose, user } = sheet({ onAdd });
    const told = () => screen.getAllByRole('status').some(({ textContent }) => textContent === 'You’re already tracking these parcels.');
    expect(told()).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(told()).toBe(true));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('names the one refused, and goes on with the others in a new try', async () => {
    const onAdd = vi.fn(async ({ trackingNumber }: { trackingNumber: string }) => {
      if (trackingNumber === UPS) throw Object.assign(new Error('This is a placeholder, not a real tracking number'), { status: 400 });
      return { id: trackingNumber };
    });
    const { user } = sheet({ onAdd, initialTrackingInput: [UPS, POST, PLAIN].join('\n') });
    const printed = formatTrackingNumber(UPS, 'ups');
    await user.click(screen.getByRole('button', { name: 'Add 3 parcels' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(new RegExp(`^${printed}: .`));
    await user.click(screen.getByRole('button', { name: 'Add 3 parcels' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(4));
    expect(onAdd.mock.calls.map(([{ trackingNumber }]) => trackingNumber)).toEqual([UPS, POST, PLAIN, UPS]);
    expect((await screen.findByRole('alert')).textContent).toMatch(new RegExp(`^Added 2 of 3\\. ${printed}: .`));
    expect(screen.getByRole('button', { name: 'Add parcel' })).toBeEnabled();
  });

  it('says how many were added once the day’s limit stops the rest, and which', async () => {
    const spent = { current: true };
    const onAdd = vi.fn(async ({ trackingNumber }: { trackingNumber: string }) => {
      if (trackingNumber !== UPS && spent.current) throw Object.assign(new Error('Today’s tracking allowance is used up'), { status: 429, scope: 'daily' });
      return { id: trackingNumber };
    });
    const props = { onAdd, onClose: vi.fn(), initialTrackingInput: [UPS, POST, PLAIN].join('\n') };
    const { rerender } = render(<AddParcelSheet {...props} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Add 3 parcels' }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toMatch(/^Added 1 of 3\. ./);
    expect(alert.textContent).not.toContain('DEMO');
    // The list holds the one just added by now, which is no parcel followed before.
    rerender(<AddParcelSheet {...props} heldNumbers={new Map([[UPS, UPS]])} />);
    expect(screen.getByRole('checkbox', { name: /Added$/ })).toBeDisabled();
    expect(screen.queryByText('You’re already tracking this parcel.')).not.toBeInTheDocument();
    // Tried again and stopped at once, it still counts the one added before.
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(3));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/^Added 1 of 3\. ./));
    spent.current = false;
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(props.onClose).toHaveBeenCalledOnce());
    expect(onAdd.mock.calls.map(([{ trackingNumber }]) => trackingNumber)).toEqual([UPS, POST, POST, POST, PLAIN]);
  });

  it('stays open while it saves, to say what was refused', async () => {
    let answer!: () => void;
    const held = new Promise<void>((done) => { answer = done; });
    const onAdd = vi.fn(async ({ trackingNumber }: { trackingNumber: string }) => {
      if (trackingNumber === UPS) return { id: trackingNumber };
      await held;
      throw Object.assign(new Error('Today’s tracking allowance is used up'), { status: 429, scope: 'daily' });
    });
    const { onClose, user } = sheet({ onAdd });
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('button', { name: 'Close' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await user.keyboard('{Escape}');
    await user.click(document.querySelector('.sheet-backdrop')!);
    expect(onClose).not.toHaveBeenCalled();
    answer();
    expect((await screen.findByRole('alert')).textContent).toMatch(/^Added 1 of 2\. ./);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('names no number for what would refuse them all', async () => {
    const onAdd = vi.fn(async () => { throw Object.assign(new Error('Today’s tracking allowance is used up'), { status: 429, scope: 'daily' }); });
    const { user } = sheet({ onAdd });
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    expect((await screen.findByRole('alert')).textContent).not.toContain('DEMO');
  });

  it('keeps what a failure left, and adds no parcel twice', async () => {
    let offline = true;
    const onAdd = vi.fn(async ({ trackingNumber }: { trackingNumber: string }) => {
      if (trackingNumber === POST && offline) throw new Error('offline');
      return { id: trackingNumber };
    });
    const { onAdded, user } = sheet({ onAdd });
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(counted().at(-1)).toEqual(['add-several-add', 'error', undefined, 'all']);
    offline = false;
    await user.click(screen.getByRole('button', { name: 'Add parcel' }));
    await waitFor(() => expect(onAdded).toHaveBeenCalledExactlyOnceWith(POST));
    expect(onAdd.mock.calls.map(([{ trackingNumber }]) => trackingNumber)).toEqual([UPS, POST, POST]);
  });

  describe('pressed before typing rested', () => {
    const type = (text: string) => fireEvent.change(screen.getByRole('textbox', { name: /tracking number or link/i }), { target: { value: text } });

    it('adds the number typed first too, each as offered', async () => {
      const { onAdd, onClose } = sheet({ initialTrackingInput: '' });
      type(UPS);
      type(`${UPS}\n${POST}`);
      fireEvent.click(screen.getByRole('button', { name: 'Add parcel' }));
      await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
      expect(onAdd.mock.calls.map(([{ trackingNumber, carrier }]) => [trackingNumber, carrier])).toEqual([[UPS, 'ups'], [POST, 'dhl']]);
      expect(counted()).toEqual([['add-several-shown'], ['add-several-add', 'success', undefined, 'all']]);
    });

    it('leaves the carrier picked for the first with it', async () => {
      const { onAdd, onClose, user } = sheet({ initialTrackingInput: PLAIN });
      await pickCarrier(user, screen.getByRole('button', { name: /(Change|Choose)$/ }), 'UPS');
      type(`${PLAIN}\n${POST}`);
      fireEvent.click(screen.getByRole('button', { name: 'Add parcel' }));
      await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
      expect(onAdd.mock.calls.map(([{ trackingNumber, carrier }]) => [trackingNumber, carrier])).toEqual([[PLAIN, 'ups'], [POST, 'dhl']]);
    });
  });

  it('brings what stopped it into view, and gives the keyboard back to Add', async () => {
    // A browser takes the focus from a button that goes off; jsdom leaves it there.
    const onAdd = vi.fn(async () => {
      (document.activeElement as HTMLElement).blur();
      throw Object.assign(new Error('refused'), { status: 422 });
    });
    const { user } = sheet({ onAdd });
    const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return (this.getAttribute('role') === 'alert' ? { top: 1040, bottom: 1145 } : { top: 60, bottom: 660 }) as DOMRect;
    });
    onTestFinished(() => rect.mockRestore());
    await user.click(screen.getByRole('button', { name: /^Add \d parcels$/ }));
    const list = (await screen.findByRole('alert')).parentElement!;
    expect(list.scrollTop).toBe(1145 + 4 - 660);
    await waitFor(() => expect(screen.getByRole('button', { name: /^Add \d parcels$/ })).toHaveFocus());
  });

  describe('more than it offers at once', () => {
    const MANY = Array.from({ length: 12 }, (_, index) => `0000000000${1040 + index}`);
    const field = () => screen.getByRole('textbox', { name: /tracking number or link/i });
    const numbers = (onAdd: ReturnType<typeof sheet>['onAdd']) => onAdd.mock.calls.map(([{ trackingNumber }]) => trackingNumber);

    it('leaves the rest in the field as typed, for another tap under the same name', async () => {
      const { onAdd, onClose, onAdded, user } = sheet({ initialTrackingInput: MANY.join('\n') });
      await user.type(screen.getByRole('textbox', { name: /What’s inside|Title|Name/i }), 'Shoes');
      await user.click(screen.getByRole('button', { name: 'Add 10 parcels' }));
      await user.click(await screen.findByRole('button', { name: 'Add 2 parcels' }));
      await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
      expect(numbers(onAdd)).toEqual(MANY);
      expect(new Set(onAdd.mock.calls.map(([{ label }]) => label))).toEqual(new Set(['Shoes']));
      expect(onAdded).toHaveBeenCalledExactlyOnceWith(`id-${MANY[10]}`);
      expect(counted()).toEqual([['add-several-shown'], ['add-several-add', 'success', undefined, 'more'], ['add-several-add', 'success', undefined, 'all']]);
    });

    it('closes for what it added when the rest is left there', async () => {
      const { onAdd, onAdded, onClose, user } = sheet({ initialTrackingInput: [...MANY.slice(0, 10), '0000 0000 0010 50'].join('\n') });
      await user.click(screen.getByRole('button', { name: 'Add 10 parcels' }));
      await waitFor(() => expect(field()).toHaveValue('0000 0000 0010 50'));
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Add parcel' })).toBeEnabled();
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onClose).toHaveBeenCalledOnce();
      expect(onAdded).toHaveBeenCalledExactlyOnceWith(`id-${MANY[0]}`);
      expect(numbers(onAdd)).toEqual(MANY.slice(0, 10));
    });

    it('leaves it too after the one picked of those offered, with none of what was given for that one', async () => {
      const order = { id: 'order-1', label: 'Lamp' } as Parameters<typeof AddParcelSheet>[0]['order'];
      const { onAdd, user } = sheet({ order, initialTrackingInput: MANY.slice(0, 11).join('\n') });
      for (const box of screen.getAllByRole('checkbox').slice(1)) await user.click(box);
      await pickCarrier(user, screen.getByRole('button', { name: /(Change|Choose)$/ }), 'UPS');
      await user.click(screen.getByRole('button', { name: 'Add tracking number' }));
      await waitFor(() => expect(field()).toHaveValue(MANY[10]));
      await user.click(screen.getByRole('button', { name: 'Add tracking number' }));
      await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(2));
      expect(onAdd.mock.calls.map(([{ trackingNumber, carrier, orderId }]) => [trackingNumber, carrier, orderId]))
        .toEqual([[MANY[0], 'ups', 'order-1'], [MANY[10], 'unknown', undefined]]);
      expect(counted().at(-1)).toEqual(['add-several-add', 'success', undefined, 'more']);
    });

    it('goes on to the rest where those it offers are followed already', async () => {
      const heldNumbers = new Map(MANY.slice(0, 10).map((number) => [number, `id-${number}`]));
      const { onAdd, onClose, user } = sheet({ heldNumbers, initialTrackingInput: MANY.join('\n') });
      await user.click(screen.getByRole('button', { name: 'Add parcel' }));
      expect(field()).toHaveValue(MANY.slice(10).join('\n'));
      expect(onAdd).not.toHaveBeenCalled();
      await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
      await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
      expect(numbers(onAdd)).toEqual(MANY.slice(10));
    });

    it('goes on to the rest once the one refused is left out', async () => {
      const onAdd = vi.fn(async ({ trackingNumber }: { trackingNumber: string }) => {
        if (trackingNumber === MANY[3]) throw Object.assign(new Error('Not a tracking number'), { status: 400, code: 'invalid_tracking_number' });
        return { id: trackingNumber };
      });
      const { onClose, user } = sheet({ onAdd, initialTrackingInput: MANY.join('\n') });
      await user.click(screen.getByRole('button', { name: 'Add 10 parcels' }));
      await screen.findByRole('alert');
      await user.click(screen.getByRole('button', { name: 'Add 7 parcels' }));
      await waitFor(() => expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(1));
      await user.click(screen.getByRole('checkbox', { checked: true }));
      await user.click(screen.getByRole('button', { name: 'Add parcel' }));
      expect(await screen.findByRole('button', { name: 'Add 2 parcels' })).toBeVisible();
      expect(screen.queryByRole('alert')).toBeNull();
      await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
      await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
      expect(numbers(onAdd as never).slice(-2)).toEqual(MANY.slice(10));
    });

    it('stays off where none is left to add and the text names no more', () => {
      const heldNumbers = new Map(MANY.slice(0, 10).map((number) => [number, `id-${number}`]));
      sheet({ heldNumbers, initialTrackingInput: MANY.slice(0, 10).join('\n') });
      expect(screen.getByRole('button', { name: 'Add parcel' })).toBeDisabled();
    });

    it('keeps the whole text where one fails, as at the day’s limit', async () => {
      let limit = true;
      const onAdd = vi.fn(async ({ trackingNumber }: { trackingNumber: string }) => {
        if (trackingNumber === MANY[3] && limit) throw Object.assign(new Error('Today’s tracking allowance is used up'), { status: 429, scope: 'daily' });
        return { id: trackingNumber };
      });
      const { user } = sheet({ onAdd, initialTrackingInput: MANY.join('\n') });
      await user.click(screen.getByRole('button', { name: 'Add 10 parcels' }));
      expect((await screen.findByRole('alert')).textContent).toMatch(/^Added 3 of 10\. ./);
      expect(field()).toHaveValue(MANY.join('\n'));
      limit = false;
      await user.click(screen.getByRole('button', { name: 'Add 7 parcels' }));
      await waitFor(() => expect(field()).toHaveValue(MANY.slice(10).join('\n')));
    });
  });

  it('gives an order its first number and adds the other beside it', async () => {
    const order = { id: 'order-1', label: 'Lamp' } as Parameters<typeof AddParcelSheet>[0]['order'];
    const { onAdd, user } = sheet({ order });
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(2));
    expect(onAdd.mock.calls.map(([{ orderId, label }]) => [orderId, label])).toEqual([['order-1', 'Lamp'], [undefined, 'Lamp']]);
  });

  it('gives an order one number alone when the next failed and is tried again', async () => {
    const order = { id: 'order-1', label: 'Lamp' } as Parameters<typeof AddParcelSheet>[0]['order'];
    let offline = true;
    const onAdd = vi.fn<Parameters<typeof AddParcelSheet>[0]['onAdd']>(async ({ trackingNumber }) => {
      if (trackingNumber === POST && offline) throw new Error('offline');
      return { id: trackingNumber };
    });
    const { onClose, user } = sheet({ order, onAdd });
    await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    offline = false;
    await user.click(screen.getByRole('button', { name: 'Add tracking number' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(onAdd.mock.calls.map(([{ trackingNumber, orderId }]) => [trackingNumber, orderId]))
      .toEqual([[UPS, 'order-1'], [POST, undefined], [POST, undefined]]);
  });

  it('counts its numbers as shown once, however the text is then edited', async () => {
    const { user } = sheet({ initialTrackingInput: '' });
    const field = screen.getByRole('textbox', { name: /Tracking/i });
    await user.click(field);
    await user.paste(MESSAGE);
    await screen.findByRole('group', { name: '2 tracking numbers in this text' });
    await user.paste(` ${PLAIN}`);
    await user.clear(field);
    await user.paste(`${UPS}\n${PLAIN}`);
    await screen.findByRole('group', { name: '2 tracking numbers in this text' });
    expect(counted()).toEqual([['add-several-shown']]);
  });

  describe('after a number stood alone', () => {
    const ALONE = '48291736542';
    const given = { trackingNumber: ALONE, carrier: 'gls-de', carrierFrom: 'reader', dpdPostcode: '10115' };
    const field = () => screen.getByRole('textbox', { name: /tracking number or link/i });
    const forGls = async () => {
      const rendered = sheet({ initialTrackingInput: ALONE });
      await pickCarrier(rendered.user, screen.getByRole('button', { name: /(Change|Choose)$/ }), carrierInfo('gls-de').name);
      await rendered.user.type(screen.getByRole('textbox', { name: /^Delivery postcode/ }), '10115');
      return rendered;
    };

    it.each(['pasted', 'typed'])('adds it with the carrier and postcode given for it once another is %s beside it', async (how) => {
      const { onAdd, user } = await forGls();
      await user.click(field());
      if (how === 'pasted') await user.paste(`\n${UPS}`); else await user.keyboard(`{Enter}${UPS}`);
      expect(within(await screen.findByRole('group', { name: '2 tracking numbers in this text' })).getByRole('checkbox', { name: /GLS/ })).toBeChecked();
      await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
      await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(2));
      expect(onAdd.mock.calls.map(([input]) => input)).toEqual([
        expect.objectContaining(given), { trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format', label: '' },
      ]);
    });

    it('never gives the carrier picked for it to the other', async () => {
      const { onAdd, user } = await forGls();
      await user.click(field());
      await user.paste(`\n${UPS}`);
      const first = await screen.findByRole('checkbox', { name: /GLS/ });
      // The other left alone, then both again.
      await user.click(first);
      expect(screen.getByRole('button', { name: /^UPS .*Change$/ })).toBeInTheDocument();
      await user.click(first);
      await user.click(screen.getByRole('button', { name: 'Add 2 parcels' }));
      await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(2));
      expect(onAdd.mock.calls.map(([input]) => input)).toEqual([
        expect.objectContaining(given), expect.objectContaining({ trackingNumber: UPS, carrier: 'ups', carrierFrom: 'format' }),
      ]);
    });

    it('gives its carrier to no number that takes its place after it was added', async () => {
      const { onAdd, user } = await forGls();
      onAdd.mockImplementation(async ({ trackingNumber }) => {
        if (trackingNumber === UPS) throw new Error('offline');
        return { id: trackingNumber };
      });
      await user.click(field());
      await user.paste(`\n${UPS}`);
      await user.click(await screen.findByRole('button', { name: 'Add 2 parcels' }));
      expect(await screen.findByRole('alert')).toBeInTheDocument();
      await user.clear(field());
      await user.paste(PLAIN);
      await user.click(await screen.findByRole('button', { name: 'Add parcel' }));
      await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(3));
      expect(onAdd.mock.calls.map(([{ trackingNumber, carrier }]) => [trackingNumber, carrier]))
        .toEqual([[ALONE, 'gls-de'], [UPS, 'ups'], [PLAIN, 'unknown']]);
    });
  });

  it('takes no other text while it saves, and takes it again after a failure', async () => {
    let fail!: (reason: Error) => void;
    const onAdd = vi.fn(() => new Promise<{ id: string }>((_, reject) => { fail = reject; }));
    const { user } = sheet({ onAdd, initialTrackingInput: UPS });
    const field = screen.getByRole('textbox', { name: /tracking number or link/i });
    await user.click(screen.getByRole('button', { name: 'Add parcel' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledOnce());
    await user.click(field);
    await user.paste(`\n${PLAIN}`);
    expect(field).toHaveValue(UPS);
    expect(screen.getByRole('button', { name: 'Paste' })).toBeDisabled();
    fail(new Error('offline'));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await user.click(field);
    await user.paste(`\n${PLAIN}`);
    expect(field).toHaveValue(`${UPS}\n${PLAIN}`);
    expect(screen.getByRole('button', { name: 'Paste' })).toBeEnabled();
  });
});
