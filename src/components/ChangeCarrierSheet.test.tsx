import { act, cleanup, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { ChangeCarrierSheet } from './ChangeCarrierSheet';
import * as analytics from '../lib/analytics';
import { pickCarrier } from '../test/carrierPicker';
import type { ParcelWithEvents } from '../types';

afterEach(() => vi.unstubAllGlobals());
const parcel: ParcelWithEvents = { id: 'parcel', carrier: 'seur', trackingNumber: '12345678901235', label: 'Books', createdAt: '2026-09-10T12:00:00Z', syncStatus: 'ok', events: [] };

describe('ChangeCarrierSheet', () => {
  it('says before saving that the chosen carrier issues no number like this one', async () => {
    const refusal = vi.fn(async (_path: string, init?: RequestInit) => Response.json({ refused: JSON.parse(String(init?.body)).carrier === 'nz-couriers' }));
    vi.stubGlobal('fetch', refusal);
    const onChange = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={parcel} onChange={onChange} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    const carrier = within(sheet).getByRole('button', { name: /^Carrier / });

    await pickCarrier(user, carrier, 'New Zealand Couriers');
    expect(await within(sheet).findByText('New Zealand Couriers doesn’t issue numbers like this one')).toHaveClass('is-attention');
    expect(carrier).toHaveAccessibleDescription('New Zealand Couriers doesn’t issue numbers like this one');
    expect(refusal).toHaveBeenCalledWith('/api/public/refusal', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ carrier: 'nz-couriers', trackingNumber: '12345678901235' }) }));

    await pickCarrier(user, carrier, 'DPD Switzerland');
    expect(within(sheet).queryByText(/doesn’t issue numbers/)).not.toBeInTheDocument();
    // A warning, not a refusal: the change can still be saved.
    await pickCarrier(user, carrier, 'New Zealand Couriers');
    await within(sheet).findByText(/doesn’t issue numbers/);
    await user.click(within(sheet).getByRole('button', { name: 'Save carrier' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'nz-couriers' }));
  });

  it('shows the postcode and house number the parcel’s link carries, and sends a change of them', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const counted = vi.spyOn(analytics, 'trackAction');
    const link = (streetno: string) => `https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001&type=ref&zip=10115&streetno=${streetno}`;
    const onChange = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'trans-o-flex', trackingNumber: '9000000001', trackingUrl: link('12a') }} onChange={onChange} onClose={vi.fn()} />);
    const postcode = screen.getByRole('textbox', { name: /^Delivery postcode/ });
    const houseNumber = screen.getByRole('textbox', { name: /^House number/ });
    expect(postcode).toHaveValue('10115');
    expect(houseNumber).toHaveValue('12a');
    expect(screen.queryByRole('textbox', { name: /tracking link/ })).not.toBeInTheDocument();
    const save = screen.getByRole('button', { name: 'Save carrier' });
    expect(save).toBeDisabled();
    await user.clear(houseNumber);
    // The postcode alone finds nothing.
    expect(save).toBeDisabled();
    await user.type(houseNumber, '14');
    await user.click(save);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'trans-o-flex', deliveryAddress: { postcode: '10115', houseNumber: '14' }, trackingUrl: undefined, dpdPostcode: undefined }));
    // The link had them: nothing was asked for.
    expect(counted.mock.calls.filter(([name]) => name.startsWith('house-number'))).toEqual([]);
    counted.mockRestore();
  });

  describe('a provider’s postcode request on a parcel whose carrier needs the whole address', () => {
    // Made-up numbers: a reference, and a barcode that ends in 49 and the postcode it is for.
    const REF = '9000000001';
    const BARCODE = '123456789012345674910115';
    const open = (trackingNumber: string) => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const onChange = vi.fn().mockResolvedValue(undefined);
      render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'trans-o-flex', trackingNumber, providerInputNeeded: { provider: 'Ship24', field: 'dpdPostcode' } }}
        onChange={onChange} onClose={vi.fn()} />);
      return { onChange, save: screen.getByRole('button', { name: 'Save carrier' }),
        postcode: screen.getByRole('textbox', { name: /^Delivery postcode/ }), houseNumber: screen.getByRole('textbox', { name: /^House number/ }) };
    };
    const provider = expect.objectContaining({ carrier: 'trans-o-flex', providerPostcode: '10115' });

    it('sends the provider the postcode alone, and the carrier’s address first when a house number goes with it', async () => {
      const counted = vi.spyOn(analytics, 'trackAction');
      const user = userEvent.setup();
      const alone = open(REF);
      expect(alone.postcode).toBeRequired();
      expect(alone.houseNumber).not.toBeRequired();
      expect(screen.getByText('Ship24 needs the delivery postcode to look up this parcel.')).toBeInTheDocument();
      await user.type(alone.postcode, '10115');
      expect(alone.houseNumber).not.toBeRequired();
      await user.click(alone.save);
      expect(alone.onChange.mock.calls).toEqual([[provider]]);
      expect(alone.onChange.mock.calls[0][0]).toMatchObject({ trackingUrl: undefined, deliveryAddress: undefined });
      cleanup();

      const both = open(REF);
      await user.type(both.postcode, '10115');
      await user.type(both.houseNumber, '12a');
      await user.click(both.save);
      const deliveryAddress = { postcode: '10115', houseNumber: '12a' };
      expect(both.onChange.mock.calls).toEqual([
        [expect.objectContaining({ deliveryAddress, providerPostcode: undefined })],
        [expect.objectContaining({ deliveryAddress, providerPostcode: '10115' })],
      ]);
      expect(counted.mock.calls.filter(([name]) => name.startsWith('house-number'))).toEqual([
        ['house-number-shown', undefined, 'change'], ['house-number-shown', undefined, 'change'], ['house-number-given', undefined, 'change']]);
      counted.mockRestore();
    });

    it('takes a barcode’s house number without the provider’s postcode, or either, or both', async () => {
      const user = userEvent.setup();
      const deliveryAddress = { houseNumber: '12a' };
      const house = open(BARCODE);
      expect(house.postcode).toBeRequired();
      expect(house.save).toBeDisabled();
      await user.type(house.houseNumber, '12a');
      expect(house.postcode).not.toBeRequired();
      await user.click(house.save);
      expect(house.onChange.mock.calls).toEqual([[expect.objectContaining({ deliveryAddress, providerPostcode: undefined })]]);
      cleanup();

      const postcode = open(BARCODE);
      await user.type(postcode.postcode, '10115');
      await user.click(postcode.save);
      expect(postcode.onChange.mock.calls).toEqual([[provider]]);
      cleanup();

      const both = open(BARCODE);
      await user.type(both.houseNumber, '12a');
      await user.type(both.postcode, '10115');
      await user.click(both.save);
      expect(both.onChange.mock.calls).toEqual([
        [expect.objectContaining({ deliveryAddress, providerPostcode: undefined })],
        [expect.objectContaining({ deliveryAddress, providerPostcode: '10115' })],
      ]);
    });

    it('has nothing to try again once the provider stops asking for the postcode it missed', async () => {
      const user = userEvent.setup();
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const link = `https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=${REF}&type=ref&zip=10115&streetno=12a`;
      const save = async () => {
        const onChange = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('no answer'));
        const onClose = vi.fn();
        const sheet = (values: Partial<ParcelWithEvents>) => <ChangeCarrierSheet onChange={onChange} onClose={onClose}
          parcel={{ ...parcel, carrier: 'trans-o-flex', trackingNumber: REF, providerInputNeeded: { provider: 'Ship24', field: 'dpdPostcode' }, ...values }} />;
        const { rerender } = render(sheet({}));
        await user.type(screen.getByRole('textbox', { name: /^Delivery postcode/ }), '10115');
        await user.type(screen.getByRole('textbox', { name: /^House number/ }), '12a');
        await user.click(screen.getByRole('button', { name: 'Save carrier' }));
        // The carrier's address is saved, the provider's postcode is not: trying again sends it.
        rerender(sheet({ trackingUrl: link }));
        expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t change the carrier. Try again.');
        expect(screen.getByRole('button', { name: 'Save carrier' })).toBeEnabled();
        expect(onClose).not.toHaveBeenCalled();
        return { onChange, onClose, found: () => rerender(sheet({ trackingUrl: link, providerInputNeeded: undefined })) };
      };
      // The check with the saved address finds the parcel, and the provider asks for nothing more: all is saved.
      const done = await save();
      done.found();
      expect(done.onClose).toHaveBeenCalled();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      cleanup();
      // A reader correcting the house number meanwhile keeps the sheet, without the message, also back at the saved one.
      const typing = await save();
      const houseNumber = screen.getByRole('textbox', { name: /^House number/ });
      await user.clear(houseNumber);
      typing.found();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      await user.type(houseNumber, '12a');
      expect(typing.onClose).not.toHaveBeenCalled();
      cleanup();
      // Trying again while the provider still asks sends its postcode alone.
      const again = await save();
      await user.click(screen.getByRole('button', { name: 'Save carrier' }));
      expect(again.onChange).toHaveBeenCalledTimes(3);
      expect(again.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ trackingUrl: link, deliveryAddress: undefined, providerPostcode: '10115' }));
      expect(again.onClose).toHaveBeenCalled();
    });

    it('drops the message too when only the provider’s postcode failed, for a carrier that needs nothing itself', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      const sheet = (providerInputNeeded?: ParcelWithEvents['providerInputNeeded']) => <ChangeCarrierSheet onClose={onClose}
        parcel={{ ...parcel, carrier: 'dhl-express', providerInputNeeded }} onChange={vi.fn().mockRejectedValue(new Error('no answer'))} />;
      const { rerender } = render(sheet({ provider: 'Ship24', field: 'dpdPostcode' }));
      await user.type(screen.getByRole('textbox', { name: /postcode/i }), '10115');
      await user.click(screen.getByRole('button', { name: 'Save carrier' }));
      expect(screen.getByRole('alert')).toBeInTheDocument();
      rerender(sheet());
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(onClose).toHaveBeenCalled();
    });

    it('says what a house number looks like once a wrong one is left', async () => {
      const user = userEvent.setup();
      const { houseNumber, save } = open(BARCODE);
      await user.type(houseNumber, '12/2/14');
      await user.tab();
      expect(houseNumber).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('alert')).toHaveTextContent('Enter the house number of the delivery address, such as 12 or 12a.');
      expect(save).toBeDisabled();
    });
  });

  /** Opens the picker with `opener` and picks automatic detection. */
  async function chooseAutomatic(user: ReturnType<typeof userEvent.setup>, opener: HTMLElement) {
    await user.click(opener);
    await user.click(within(await screen.findByRole('dialog', { name: 'Carrier' })).getByRole('option', { name: /^Detect automatically/ }));
  }

  it('goes back to automatic detection, filed under no carrier for a number no shape settles', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const onChange = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={parcel} onChange={onChange} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    await chooseAutomatic(user, within(sheet).getByRole('button', { name: /^Carrier / }));
    expect(within(sheet).getByRole('button', { name: 'Carrier Detect automatically' })).toHaveAccessibleDescription('Peek finds the carrier for you.');
    await user.click(within(sheet).getByRole('button', { name: 'Save carrier' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'unknown' }));
  });

  it('goes back to automatic detection, filed under the carrier the number’s shape names', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const onChange = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'dpd', trackingNumber: '1Z999AA10123456784' }} onChange={onChange} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    await chooseAutomatic(user, within(sheet).getByRole('button', { name: /^Carrier / }));
    expect(within(sheet).getByRole('button', { name: 'Carrier Detect automatically' })).toHaveAccessibleDescription('UPS, from the number');
    await user.click(within(sheet).getByRole('button', { name: 'Save carrier' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'ups' }));
  });

  it('offers no automatic detection for an Amazon number, tracked through Amazon Shipping alone', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'amazon-shipping', trackingNumber: 'TBA123456789012' }} onChange={vi.fn()} onClose={vi.fn()} />);
    await user.click(within(screen.getByRole('dialog', { name: 'Change carrier' })).getByRole('button', { name: /^Carrier / }));
    expect(within(await screen.findByRole('dialog', { name: 'Carrier' })).queryByRole('option', { name: /^Detect automatically/ })).not.toBeInTheDocument();
  });

  it('heads the picker with the parcel’s own carrier unless the number’s carriers show it already', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const user = userEvent.setup();
    const carriers = (group: HTMLElement) => within(group).getAllByRole('option').map((option) => option.id.split('-').at(-1));
    const open = async (carrier: ParcelWithEvents['carrier']) => {
      const view = render(<ChangeCarrierSheet parcel={{ ...parcel, carrier, trackingNumber: '1Z999AA10123456784' }}
        usedCarriers={['chronopost', 'dpd']} onChange={vi.fn()} onClose={vi.fn()} />);
      await user.click(within(screen.getByRole('dialog', { name: 'Change carrier' })).getByRole('button', { name: /^Carrier / }));
      return { view, picker: await screen.findByRole('dialog', { name: 'Carrier' }) };
    };

    // A carrier that doesn't fit the number, still offered: on top, and not again among the ones used before.
    const chronopost = await open('chronopost');
    const [current, detected, used] = within(chronopost.picker).getAllByRole('group');
    expect(current).toHaveAccessibleName('Current');
    expect(carriers(current)).toEqual(['chronopost']);
    expect(within(current).getByRole('option')).toHaveAttribute('aria-selected', 'true');
    expect(detected).toHaveAccessibleName('Detected');
    expect(carriers(detected)).toEqual(['ups']);
    expect(used).toHaveAccessibleName('You’ve used');
    expect(carriers(used)).toEqual(['dpd']);
    chronopost.view.unmount();

    // The carrier the number names is shown once, where it fits.
    const ups = await open('ups');
    expect(within(ups.picker).queryByRole('group', { name: 'Current' })).not.toBeInTheDocument();
    expect(within(within(ups.picker).getByRole('group', { name: 'Detected' })).getByRole('option')).toHaveAttribute('aria-selected', 'true');
  });

  it('opens on automatic detection for a parcel filed under no carrier', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'unknown' }} onChange={vi.fn()} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    expect(within(sheet).getByRole('button', { name: 'Save carrier' })).toBeDisabled();
    // Automatic detection stands for the parcel's own entry.
    await user.click(within(sheet).getByRole('button', { name: 'Carrier Detect automatically' }));
    const picker = await screen.findByRole('dialog', { name: 'Carrier' });
    expect(within(picker).getByRole('option', { name: /^Detect automatically/ })).toHaveAttribute('aria-selected', 'true');
    expect(within(picker).queryByText('Current')).not.toBeInTheDocument();
  });

  it('takes a provider’s postcode request in the carrier’s own postcode field', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const onChange = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    const asked = { ...parcel, providerInputNeeded: { provider: 'Ship24', field: 'dpdPostcode' as const } };
    const { unmount } = render(<ChangeCarrierSheet parcel={{ ...asked, carrier: 'spring-gds', trackingNumber: '3SABCD826405193' }}
      onChange={onChange} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    // PostNL's optional postcode is the one asked for: every provider receives it.
    const [field] = within(sheet).getAllByRole('textbox');
    expect(within(sheet).getAllByRole('textbox')).toHaveLength(1);
    expect(field).toBeRequired();
    expect(within(sheet).getByText('Ship24 needs the delivery postcode to look up this parcel.')).toBeInTheDocument();
    await user.type(field, '1234 AB');
    await user.click(within(sheet).getByRole('button', { name: 'Save carrier' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'spring-gds', dpdPostcode: '1234 AB', providerPostcode: undefined }));
    unmount();
    // A carrier taking no postcode leaves the request a field of its own.
    onChange.mockClear();
    render(<ChangeCarrierSheet parcel={asked} onChange={onChange} onClose={vi.fn()} />);
    const own = screen.getByRole('dialog', { name: 'Change carrier' });
    await user.type(within(own).getByRole('textbox', { name: /^Delivery postcode/ }), '28001');
    await user.click(within(own).getByRole('button', { name: 'Save carrier' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'seur', providerPostcode: '28001', dpdPostcode: undefined }));
  });

  it('offers the parcel’s postcode a provider asked for one with all the same, to correct', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const onChange = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'spring-gds', trackingNumber: '3SABCD826405193', dpdPostcode: '1234 AB',
      providerInputNeeded: { provider: 'Ship24', field: 'dpdPostcode', refusedPostcode: '1234 AB' } }} onChange={onChange} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    const field = within(sheet).getByRole('textbox', { name: /^Delivery postcode/ });
    expect(field).toHaveValue('1234 AB');
    expect(field).toBeRequired();
    expect(within(sheet).getByText('Ship24 didn’t find this parcel with postcode 1234 AB.')).toBeInTheDocument();
    // The same postcode again changes nothing.
    expect(within(sheet).getByRole('button', { name: 'Save carrier' })).toBeDisabled();
    await user.clear(field);
    await user.type(field, '1234 AC');
    await user.click(within(sheet).getByRole('button', { name: 'Save carrier' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'spring-gds', dpdPostcode: '1234 AC', providerPostcode: undefined }));
  });

  it('counts other phone digits saved for those the parcel’s carrier refused, never the digits', async () => {
    const counted = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const onChange = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'j-and-t-cn', trackingNumber: 'JT0805136742918', phoneDigits: '0123', phoneDigitsRefused: true }}
      onChange={onChange} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    const field = within(sheet).getByRole('textbox', { name: /^Last 4 digits/ });
    const save = within(sheet).getByRole('button', { name: 'Save carrier' });
    expect(save).toBeDisabled();
    await user.clear(field);
    await user.type(field, '4567');
    await user.click(save);
    await waitFor(() => expect(counted).toHaveBeenCalledWith('phone-digits-refused-given', 'error'));
    await user.click(save);
    await waitFor(() => expect(counted).toHaveBeenCalledWith('phone-digits-refused-given', 'success'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ carrier: 'j-and-t-cn', phoneDigits: '4567' }));
    expect(JSON.stringify(counted.mock.calls)).not.toMatch(/0123|4567/);
  });

  it('counts the postcode given for the place where a DHL parcel waits, never the postcode', async () => {
    const counted = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const onChange = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'dhl', trackingNumber: '00340434161094000001', pickupPostcodeAsked: true }}
      onChange={onChange} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    await user.type(within(sheet).getByRole('textbox', { name: /^Delivery postcode/ }), '10115');
    const save = within(sheet).getByRole('button', { name: 'Save carrier' });
    await user.click(save);
    await waitFor(() => expect(counted).toHaveBeenCalledWith('pickup-postcode-given', 'error'));
    await user.click(save);
    await waitFor(() => expect(counted).toHaveBeenCalledWith('pickup-postcode-given', 'success'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ carrier: 'dhl', dpdPostcode: '10115' }));
    expect(JSON.stringify(counted.mock.calls)).not.toMatch(/10115/);
  });

  it.each([
    ['once a check has run', { lastSyncedAt: '2026-09-12T10:00:00Z' }, [['phone-digits-more-given', 'success']]],
    ['but not for a check that asked for them itself', { lastSyncedAt: '2026-09-12T10:00:00Z', syncError: 'carrier:input_required' }, []],
  ])('counts the phone digits the parcel’s carrier shows more with, %s', async (_, checked, counts) => {
    const counted = vi.spyOn(analytics, 'trackAction');
    onTestFinished(() => counted.mockRestore());
    const user = userEvent.setup();
    render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'jd-logistics', trackingNumber: 'JD0123456789012', phoneDigits: undefined, ...checked }}
      onChange={vi.fn().mockResolvedValue(undefined)} onClose={vi.fn()} />);
    const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
    await user.type(within(sheet).getByRole('textbox', { name: /^Last 4 digits/ }), '4567');
    await user.click(within(sheet).getByRole('button', { name: 'Save carrier' }));
    await waitFor(() => expect(counted.mock.calls.filter(([action]) => action.startsWith('phone-digits'))).toEqual(counts));
  });

  describe('postcodes given before', () => {
    const postcodeField = (sheet: HTMLElement) => within(sheet).getByRole('textbox', { name: /^Delivery postcode/ });
    const save = (sheet: HTMLElement) => within(sheet).getByRole('button', { name: 'Save carrier' });

    it('starts a required postcode from the last one given, and keeps what the reader types instead', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const onChange = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();
      const open = async () => {
        const view = render(<ChangeCarrierSheet parcel={parcel} postcodes={[{ carrier: 'dpd', postcode: '8000' }]}
          onChange={onChange} onClose={vi.fn()} />);
        const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
        await pickCarrier(user, within(sheet).getByRole('button', { name: /^Carrier / }), 'GLS Switzerland');
        return { view, sheet };
      };

      const filled = await open();
      expect(postcodeField(filled.sheet)).toBeRequired();
      expect(postcodeField(filled.sheet)).toHaveValue('8000');
      expect(within(filled.sheet).queryByRole('button', { name: 'Use 8000' })).not.toBeInTheDocument();
      // Leaving the field keeps it.
      await user.click(postcodeField(filled.sheet));
      await user.tab();
      expect(postcodeField(filled.sheet)).toHaveValue('8000');
      await user.click(save(filled.sheet));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'gls-ch', dpdPostcode: '8000' }));
      filled.view.unmount();

      onChange.mockClear();
      const typed = await open();
      await user.clear(postcodeField(typed.sheet));
      expect(postcodeField(typed.sheet)).toHaveValue('');
      expect(save(typed.sheet)).toBeDisabled();
      await user.type(postcodeField(typed.sheet), '3000');
      await user.click(save(typed.sheet));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'gls-ch', dpdPostcode: '3000' }));
    });

    it('offers an optional postcode given before, and fills it in only when it is used', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const onChange = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();
      // The parcel's own carrier, PostNL, without a postcode yet: nothing to save until the postcode is used.
      const { unmount } = render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'spring-gds', trackingNumber: '3SABCD826405193' }}
        postcodes={[{ carrier: 'spring-gds', postcode: '1234 AB', country: 'NL' }]} onChange={onChange} onClose={vi.fn()} />);
      const postnl = screen.getByRole('dialog', { name: 'Change carrier' });
      expect(postcodeField(postnl)).not.toBeRequired();
      expect(postcodeField(postnl)).toHaveValue('');
      expect(save(postnl)).toBeDisabled();
      await user.click(within(postnl).getByRole('button', { name: 'Use 1234 AB' }));
      expect(postcodeField(postnl)).toHaveValue('1234 AB');
      expect(within(postnl).queryByRole('button', { name: 'Use 1234 AB' })).not.toBeInTheDocument();
      await user.click(save(postnl));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'spring-gds', dpdPostcode: '1234 AB' }));
      unmount();

      // Another carrier's optional field: offered, and not sent unless used.
      onChange.mockClear();
      render(<ChangeCarrierSheet parcel={parcel} postcodes={[{ carrier: 'gls-ch', postcode: '8000' }]} onChange={onChange} onClose={vi.fn()} />);
      const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
      await pickCarrier(user, within(sheet).getByRole('button', { name: /^Carrier / }), 'DPD Switzerland');
      expect(postcodeField(sheet)).toHaveValue('');
      expect(within(sheet).getByRole('button', { name: 'Use 8000' })).toBeInTheDocument();
      await user.click(save(sheet));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'dpd', dpdPostcode: '' }));
    });

    it('gives a postcode given before with the country it was given from', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const onChange = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();
      const postcodes = [{ carrier: 'spring-gds', postcode: '1000', country: 'BE' }] as const;
      // PostNL's optional field offers it, and using it names its country.
      const { unmount } = render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'spring-gds', trackingNumber: '3SABCD826405193' }}
        postcodes={postcodes} onChange={onChange} onClose={vi.fn()} />);
      const postnl = screen.getByRole('dialog', { name: 'Change carrier' });
      act(() => within(postnl).getByRole('button', { name: 'Use 1000' }).focus());
      await user.keyboard('{Enter}');
      expect(within(postnl).getByRole('textbox', { name: /postcode/i })).toHaveFocus();
      expect(within(postnl).getByRole('combobox', { name: 'Delivery country' })).toHaveValue('BE');
      await user.click(save(postnl));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'spring-gds', dpdPostcode: '1000', dpdPostcodeCountry: 'BE' }));
      unmount();

      // Mondial Relay's required field starts from it, on its country.
      onChange.mockClear();
      render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'mondial-relay', trackingNumber: '40283715' }} initialCarrier="mondial-relay"
        postcodes={postcodes} onChange={onChange} onClose={vi.fn()} />);
      const mondial = screen.getByRole('dialog', { name: 'Change carrier' });
      expect(postcodeField(mondial)).toHaveValue('1000');
      expect(within(mondial).getByRole('combobox', { name: 'Delivery country' })).toHaveValue('BE');
      await user.click(save(mondial));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'mondial-relay', dpdPostcode: '1000', dpdPostcodeCountry: 'BE' }));
    });

    it('neither fills nor offers a postcode whose country is not known to a field that reads it', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      // Given to DPD Switzerland, which takes any country's postcode: this French one is not Swiss.
      const postcodes = [{ carrier: 'dpd', postcode: '75001' }] as const;
      const { unmount } = render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'spring-gds', trackingNumber: '3SABCD826405193' }}
        postcodes={postcodes} onChange={vi.fn()} onClose={vi.fn()} />);
      const postnl = screen.getByRole('dialog', { name: 'Change carrier' });
      expect(postcodeField(postnl)).toHaveValue('');
      expect(within(postnl).queryByRole('button', { name: 'Use 75001' })).not.toBeInTheDocument();
      unmount();

      const mondial = render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'mondial-relay', trackingNumber: '40283715' }}
        initialCarrier="mondial-relay" postcodes={postcodes} onChange={vi.fn()} onClose={vi.fn()} />);
      expect(postcodeField(screen.getByRole('dialog', { name: 'Change carrier' }))).toHaveValue('');
      mondial.unmount();

      // Given to DPD Germany, which takes German postcodes only, it is German.
      render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'mondial-relay', trackingNumber: '40283715' }} initialCarrier="mondial-relay"
        postcodes={[{ carrier: 'dpd-de', postcode: '10115' }]} onChange={vi.fn()} onClose={vi.fn()} />);
      const german = screen.getByRole('dialog', { name: 'Change carrier' });
      expect(postcodeField(german)).toHaveValue('10115');
      expect(within(german).getByRole('combobox', { name: 'Delivery country' })).toHaveValue('DE');
    });

    it('keeps the parcel’s own postcode for its own carrier', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const user = userEvent.setup();
      render(<ChangeCarrierSheet parcel={{ ...parcel, carrier: 'gls-ch', dpdPostcode: '3000' }}
        postcodes={[{ carrier: 'gls-ch', postcode: '8000' }, { carrier: 'gls-ch', postcode: '3000' }]}
        onChange={vi.fn()} onClose={vi.fn()} />);
      const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
      expect(postcodeField(sheet)).toHaveValue('3000');
      expect(save(sheet)).toBeDisabled();
      // Another carrier's field starts from the last postcode given; the parcel's comes back with its carrier.
      const carrier = within(sheet).getByRole('button', { name: /^Carrier / });
      await pickCarrier(user, carrier, 'GLS');
      expect(postcodeField(sheet)).toHaveValue('8000');
      await pickCarrier(user, carrier, 'GLS Switzerland');
      expect(postcodeField(sheet)).toHaveValue('3000');
      expect(save(sheet)).toBeDisabled();
    });

    it('keeps the postcode a DHL parcel was given for its pickup point, under DHL alone', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const onChange = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();
      const dhl = { ...parcel, carrier: 'dhl', trackingNumber: '00340434161094000001' } as const;
      const view = render(<ChangeCarrierSheet parcel={{ ...dhl, dpdPostcode: '10115', pickupPoint: 'Packstation 101' }} onChange={onChange} onClose={vi.fn()} />);
      const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
      expect(postcodeField(sheet)).toHaveValue('10115');
      expect(save(sheet)).toBeDisabled();
      await user.clear(postcodeField(sheet));
      await user.type(postcodeField(sheet), '20095');
      await user.click(save(sheet));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'dhl', dpdPostcode: '20095' }));
      view.unmount();
      // Nothing to ask before the parcel waits, and none for a parcel filed under another carrier.
      render(<ChangeCarrierSheet parcel={dhl} onChange={onChange} onClose={vi.fn()} />);
      expect(screen.queryByRole('textbox', { name: /^Delivery postcode/ })).not.toBeInTheDocument();
    });

    it.each([
      ['its own', { carrier: 'dhl', syncError: 'carrier:input_required' }],
      ["another's", { carrier: 'unknown', inputNeeded: { carrier: 'dhl', field: 'dpdPostcode' } }],
    ] as const)('takes any country\'s postcode once DHL asked for one to show the parcel, %s', async (_, asked) => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const onChange = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();
      const dhl = { ...parcel, trackingNumber: '00340434161094000001', ...asked } as const;
      const view = render(<ChangeCarrierSheet parcel={dhl} initialCarrier="dhl" onChange={onChange} onClose={vi.fn()} />);
      const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
      await user.type(postcodeField(sheet), '1011 AB');
      await user.click(save(sheet));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'dhl', dpdPostcode: '1011 AB' }));
      view.unmount();
      // Once saved, it stays, though the place where a parcel waits is named with a German one alone.
      render(<ChangeCarrierSheet parcel={{ ...parcel, trackingNumber: dhl.trackingNumber, carrier: 'dhl', dpdPostcode: '1011 AB' }} onChange={onChange} onClose={vi.fn()} />);
      expect(postcodeField(screen.getByRole('dialog', { name: 'Change carrier' }))).toBeValid();
    });

    it('passes over a postcode given before that the field doesn’t take', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const user = userEvent.setup();
      render(<ChangeCarrierSheet parcel={parcel} postcodes={[{ carrier: 'packs', postcode: '1234 AB' }, { carrier: 'dpd', postcode: '8000' }]}
        onChange={vi.fn()} onClose={vi.fn()} />);
      const sheet = screen.getByRole('dialog', { name: 'Change carrier' });
      const carrier = within(sheet).getByRole('button', { name: /^Carrier / });
      // GLS Switzerland takes four digits: the Dutch postcode, given last, is left out.
      await pickCarrier(user, carrier, 'GLS Switzerland');
      expect(postcodeField(sheet)).toHaveValue('8000');
      // DPD Germany takes five: neither is offered.
      await pickCarrier(user, carrier, 'DPD Germany');
      expect(postcodeField(sheet)).toHaveValue('');
      expect(within(sheet).queryByRole('button', { name: /^Use / })).not.toBeInTheDocument();
    });

    it('starts a provider’s postcode request from one given before only in the carrier’s own field', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
      const onChange = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();
      const asked = { ...parcel, providerInputNeeded: { provider: 'Ship24', field: 'dpdPostcode' as const } };
      const postcodes = [{ carrier: 'spring-gds' as const, postcode: '1234 AB', country: 'NL' }];
      // PostNL's field, required while the provider asks, starts from it.
      const { unmount } = render(<ChangeCarrierSheet parcel={{ ...asked, carrier: 'spring-gds', trackingNumber: '3SABCD826405193' }}
        postcodes={postcodes} onChange={onChange} onClose={vi.fn()} />);
      const postnl = screen.getByRole('dialog', { name: 'Change carrier' });
      expect(postcodeField(postnl)).toHaveValue('1234 AB');
      await user.click(save(postnl));
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'spring-gds', dpdPostcode: '1234 AB', providerPostcode: undefined }));
      unmount();
      // The provider's own field is left to the reader.
      render(<ChangeCarrierSheet parcel={asked} postcodes={postcodes} onChange={vi.fn()} onClose={vi.fn()} />);
      const own = screen.getByRole('dialog', { name: 'Change carrier' });
      expect(postcodeField(own)).toHaveValue('');
      expect(save(own)).toBeDisabled();
    });
  });
});
