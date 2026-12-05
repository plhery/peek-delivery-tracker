import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AddParcelSheet } from '../AddParcelSheet';
import { lookupCarrier } from '../../lib/carrierDetection';
import { OrderCards } from './OrderCards';

vi.mock('../../lib/carrierDetection', () => ({ lookupCarrier: vi.fn() }));
afterEach(() => { vi.resetAllMocks(); });

const apiAuth = { userId: 'test-user', getAccessToken: async () => 'test-token' };
const order = { id: '57000000-0000-4000-a000-000000000001', label: 'Shoes from the shop', note: 'Size 42', created_at: '2026-12-05T10:00:00Z' };
// A made-up number with a valid check digit.
const NUMBER = 'RR123436785FI';

describe('an order without a number in Add', () => {
  it('keeps an order by its name alone, and asks for a number or a name when neither is given', async () => {
    const onKeepOrder = vi.fn().mockResolvedValue(undefined);
    const onAdd = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={onClose} onKeepOrder={onKeepOrder} />);
    expect(screen.getByText(/No tracking number yet\? Give it a name/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a tracking number, or a name to add it without one.');
    expect(onKeepOrder).not.toHaveBeenCalled();

    await user.type(screen.getByPlaceholderText('Coffee beans, new shoes…'), '  Shoes from the shop ');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add without a number' }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onKeepOrder).toHaveBeenCalledExactlyOnceWith('Shoes from the shop');
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('adds a parcel as before once a number is typed, and says why an order was not kept', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: NUMBER, carrier: 'posti', asked: ['posti'] });
    const onKeepOrder = vi.fn().mockRejectedValue(new Error('Orders answered 500'));
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} onKeepOrder={onKeepOrder} />);
    await user.type(screen.getByPlaceholderText('Coffee beans, new shoes…'), 'Lamp');
    await user.click(screen.getByRole('button', { name: 'Add without a number' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t save this order. Try again.');
    await user.type(screen.getByRole('textbox', { name: /tracking number/i }), NUMBER);
    expect(screen.queryByText(/No tracking number yet/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add without a number' })).not.toBeInTheDocument();
  });

  it('offers nothing of the kind without an account', () => {
    render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} />);
    expect(screen.queryByText(/No tracking number yet/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeDisabled();
  });

  it('gives an order its number: the parcel keeps the order\'s name and takes its place', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: NUMBER, carrier: 'posti', asked: ['posti'] });
    const onAdd = vi.fn().mockResolvedValue({ id: 'parcel' });
    const onKeepOrder = vi.fn();
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} order={order} onKeepOrder={onKeepOrder} initialTrackingInput={NUMBER} />);
    expect(screen.getByRole('heading', { name: 'Add tracking number' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Coffee beans, new shoes…')).toHaveValue('Shoes from the shop');
    expect(screen.queryByText(/No tracking number yet/)).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /^Posti has this parcel/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add tracking number' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({
      trackingNumber: NUMBER, label: 'Shoes from the shop', carrier: 'posti', orderId: order.id,
    })));
    expect(onKeepOrder).not.toHaveBeenCalled();
  });
});

describe('an order in the list', () => {
  it('waits calmly for its number and offers to add it', async () => {
    const onAddNumber = vi.fn();
    const user = userEvent.setup();
    render(<OrderCards orders={[order]} onAddNumber={onAddNumber} onChange={vi.fn()} onRemove={vi.fn()} />);
    const card = screen.getByRole('article', { name: 'Shoes from the shop' });
    expect(within(card).getByText('Size 42')).toBeInTheDocument();
    expect(within(card).getByText('Waiting for a tracking number')).toBeInTheDocument();
    expect(card.textContent).not.toMatch(/unknown|error|fail/i);
    await user.click(within(card).getByRole('button', { name: 'Add tracking number' }));
    expect(onAddNumber).toHaveBeenCalledExactlyOnceWith(order);
  });

  it('renames an order, changes its note or removes it', async () => {
    const onChange = vi.fn().mockResolvedValue(undefined);
    const onRemove = vi.fn();
    const user = userEvent.setup();
    render(<OrderCards orders={[order]} onAddNumber={vi.fn()} onChange={onChange} onRemove={onRemove} />);
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const name = screen.getByRole('textbox', { name: 'Name' });
    await user.clear(name);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    await user.type(name, 'Boots');
    await user.clear(screen.getByRole('textbox', { name: /Note/ }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(order.id, { label: 'Boots', note: null });
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledExactlyOnceWith(order.id);
  });
});
