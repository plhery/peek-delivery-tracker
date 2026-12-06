import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AddParcelSheet } from '../AddParcelSheet';
import { lookupCarrier } from '../../lib/carrierDetection';
import { findOrderCard, OrderCard, OrderCards } from './OrderCards';

vi.mock('../../lib/carrierDetection', () => ({ lookupCarrier: vi.fn() }));
afterEach(() => { vi.resetAllMocks(); });

const apiAuth = { userId: 'test-user', getAccessToken: async () => 'test-token' };
const order = { id: '57000000-0000-4000-a000-000000000001', label: 'Shoes from the shop', note: 'Size 42', created_at: '2026-12-05T10:00:00Z' };
// A made-up number with a valid check digit.
const NUMBER = 'RR123436785FI';

describe('an order without a number in Add', () => {
  it('says both fields are optional and keeps an order by its name alone, once Add has something to add', async () => {
    const onKeepOrder = vi.fn().mockResolvedValue(undefined);
    const onAdd = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={onClose} onKeepOrder={onKeepOrder} />);
    // No sentence explains it: each label says so itself.
    expect(screen.getByText('Tracking number or link').closest('label')).toHaveTextContent('Tracking number or link Optional');
    expect(screen.getByText('Name').closest('label')).toHaveTextContent('Name Optional');
    expect(screen.queryByText(/No tracking number yet/)).not.toBeInTheDocument();
    const add = screen.getByRole('button', { name: /^add parcel$/i });
    expect(add).toBeDisabled();

    await user.type(screen.getByPlaceholderText('Coffee beans, new shoes…'), '   ');
    expect(add).toBeDisabled();
    await user.type(screen.getByPlaceholderText('Coffee beans, new shoes…'), 'Shoes from the shop ');
    expect(add).toBeEnabled();
    // The button reads the same with a name alone as with a number.
    expect(screen.queryByRole('button', { name: 'Add without a number' })).not.toBeInTheDocument();
    await user.click(add);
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
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t save this order. Try again.');
    await user.type(screen.getByRole('textbox', { name: /tracking number/i }), NUMBER);
    expect(screen.queryByText('Couldn’t save this order. Try again.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeInTheDocument();
    expect(onKeepOrder).toHaveBeenCalledOnce();
  });

  it('asks for the number without an account, where nothing keeps an order', async () => {
    const user = userEvent.setup();
    render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText('Tracking number or link').closest('label')).not.toHaveTextContent('Optional');
    await user.type(screen.getByPlaceholderText('Coffee beans, new shoes…'), 'Lamp');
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
    // The order waits for its number: here the number is what is asked.
    expect(screen.getByText('Tracking number or link').closest('label')).not.toHaveTextContent('Optional');
    expect(await screen.findByRole('button', { name: /^Posti has this parcel/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add tracking number' }));
    await waitFor(() => expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({
      trackingNumber: NUMBER, label: 'Shoes from the shop', carrier: 'posti', orderId: order.id,
    })));
    expect(onKeepOrder).not.toHaveBeenCalled();
  });
});

describe('an order in the list', () => {
  it('stands as a parcel\'s card: it opens its page, and "Add number" opens the page on its field', async () => {
    const onOpen = vi.fn();
    const user = userEvent.setup();
    render(<OrderCards orders={[order, { ...order, id: 'plain', label: 'Desk lamp', note: null }]} onOpen={onOpen} />);
    const card = document.querySelector<HTMLElement>(`[data-order="${order.id}"]`)!;
    expect(card).toHaveClass('parcel-card-swipe');
    expect(within(card).getByText('Order')).toBeInTheDocument();
    expect(within(card).getByText('Waiting for a tracking number')).toBeInTheDocument();
    expect(card.textContent).not.toMatch(/unknown|error|fail/i);
    // The note stays on the page: the card marks that there is one.
    expect(within(card).queryByText('Size 42')).not.toBeInTheDocument();
    const open = within(card).getByRole('button', { name: 'Shoes from the shop, has a note — Waiting for a tracking number' });
    expect(screen.getByRole('button', { name: 'Desk lamp — Waiting for a tracking number' })).toBeInTheDocument();

    await user.click(open);
    expect(onOpen).toHaveBeenLastCalledWith(order, open, false);
    const add = within(card).getByRole('button', { name: 'Add tracking number' });
    expect(add).toHaveTextContent('Add number');
    await user.click(add);
    expect(onOpen).toHaveBeenLastCalledWith(order, open, true);
    expect(onOpen).toHaveBeenCalledTimes(2);
    expect(findOrderCard(order.id)).toBe(open);
  });

  it('draws a visitor\'s order on the front door as its parcels\' cards are', () => {
    render(<OrderCard order={order} onOpen={vi.fn()} door />);
    const card = document.querySelector<HTMLElement>(`[data-order="${order.id}"]`)!;
    expect(card).toHaveClass('door-parcel');
    expect(within(card).getByRole('button', { name: 'Add tracking number' })).toBeInTheDocument();
  });
});
