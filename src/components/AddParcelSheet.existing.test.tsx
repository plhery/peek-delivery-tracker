import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { parcelNumbers } from '../lib/carriers';
import { servingGuides } from '../test/guidePages';
import { ParcelAlreadyExistsError } from '../types';
import { AddParcelSheet } from './AddParcelSheet';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));
afterEach(() => vi.clearAllMocks());

// A parcel Import from shops added by Amazon's share link, with Amazon's own number listed beside it. Invented numbers.
const shared = { id: '61000000-0000-4000-a000-000000000001', trackingNumber: 'SYNTHSHARETOKEN0000000000000003',
  deliveryTrackingNumber: 'FR9999999980' };

describe('a number only Amazon’s account follows that a parcel holds already', () => {
  it('says the parcel is tracked already and opens it, in place of Amazon’s note', async () => {
    const onOpenParcel = vi.fn();
    const user = userEvent.setup();
    render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} onOpenParcel={onOpenParcel} initialTrackingInput="fr 9999-999980"
      heldNumbers={parcelNumbers([shared])} />, { wrapper: servingGuides });
    expect(screen.getByText('You’re already tracking this parcel.')).toBeInTheDocument();
    expect(screen.queryByText(/Amazon shows its tracking only in your Amazon account/)).not.toBeInTheDocument();
    expect(screen.queryByText(/tap Share tracking/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Open my Amazon orders' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeDisabled();
    await waitFor(() => expect(trackAction).toHaveBeenCalledWith('add-existing-shown'));
    await user.click(screen.getByRole('link', { name: 'Open the existing parcel' }));
    expect(trackAction).toHaveBeenCalledWith('add-existing-open');
    expect(onOpenParcel).toHaveBeenCalledWith(shared.id);
    expect(vi.mocked(trackAction).mock.calls.filter(([name]) => name === 'add-existing-shown')).toHaveLength(1);
  });

  it('keeps Amazon’s note for a number no parcel holds', () => {
    render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} onOpenParcel={vi.fn()} initialTrackingInput="FR9999999981"
      heldNumbers={parcelNumbers([shared])} />, { wrapper: servingGuides });
    expect(screen.getByText('Peek can’t follow this number: Amazon shows its tracking only in your Amazon account.')).toBeInTheDocument();
    expect(screen.queryByText('You’re already tracking this parcel.')).not.toBeInTheDocument();
    expect(trackAction).not.toHaveBeenCalledWith('add-existing-shown');
  });
});

describe('a number the server says is tracked already', () => {
  it('says so until another number is pasted over it', async () => {
    const user = userEvent.setup();
    render(<AddParcelSheet onAdd={vi.fn().mockRejectedValue(new ParcelAlreadyExistsError('Already tracked', 'parcel-1'))} onClose={vi.fn()} onOpenParcel={vi.fn()}
      initialTrackingInput="1Z999AA10123456784" />);
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await navigator.clipboard.writeText('1Z999AA10123456799');
    await user.click(screen.getByRole('button', { name: /^paste$/i }));
    await waitFor(() => expect(screen.getByRole('textbox', { name: /tracking number/i })).toHaveValue('1Z999AA10123456799'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('a number the server refuses', () => {
  it('takes what was said of it away with the next number typed', async () => {
    const user = userEvent.setup();
    render(<AddParcelSheet onAdd={vi.fn().mockRejectedValue(new Error('That is not a real tracking number'))} onClose={vi.fn()}
      initialTrackingInput="1Z999AA10123456784" />);
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: /tracking number/i }), '{Backspace}');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('parcelNumbers', () => {
  it('knows each parcel by all its numbers, the first parcel keeping a number two share', () => {
    const other = { id: '61000000-0000-4000-a000-000000000002', trackingNumber: '1Z999AA10123456784', activeTrackingNumber: 'fr9999999980' };
    expect(parcelNumbers([shared, other])).toEqual(new Map([
      ['SYNTHSHARETOKEN0000000000000003', shared.id], ['FR9999999980', shared.id], ['1Z999AA10123456784', other.id],
    ]));
  });
});
