import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import './test/accountScreens';
import type { ApiParcelOrder, ApiShopWait } from './generated/apiContract';
import * as analytics from './lib/analytics';
import { lookupCarrier } from './lib/carrierDetection';
import { archiveOrder, changeOrder, listOrders, OrderRequestError, removeOrder, restoreOrder } from './lib/parcelOrdersApi';
import { getNotificationPreferences, inspectPushState } from './lib/pushNotifications';
import { listShopWaits, removeShopWait } from './lib/shopWaitsApi';
import { createDemoRepo } from './store/demoRepo';
import { ParcelsProvider } from './store/ParcelsContext';
import { ParcelAlreadyExistsError, type ParcelRepo } from './types';

vi.mock('./lib/pushNotifications', async (original) => ({
  ...await original<typeof import('./lib/pushNotifications')>(),
  inspectPushState: vi.fn(),
  getNotificationPreferences: vi.fn(),
}));
vi.mock('./lib/parcelOrdersApi', async (original) => ({
  ...await original<typeof import('./lib/parcelOrdersApi')>(),
  listOrders: vi.fn(),
  changeOrder: vi.fn(),
  removeOrder: vi.fn(),
  archiveOrder: vi.fn(),
  restoreOrder: vi.fn(),
}));
vi.mock('./lib/shopWaitsApi', async (original) => ({
  ...await original<typeof import('./lib/shopWaitsApi')>(),
  listShopWaits: vi.fn(),
  removeShopWait: vi.fn(),
}));
vi.mock('./lib/carrierDetection', () => ({ lookupCarrier: vi.fn() }));

const ORDER: ApiParcelOrder = { id: '57000000-0000-4000-a000-000000000001', label: 'Running shoes', note: 'Order 4471', created_at: '2026-12-04T10:00:00Z' };
const LAMP: ApiParcelOrder = { id: '57000000-0000-4000-a000-000000000002', label: 'Desk lamp', note: null, created_at: '2026-12-05T10:00:00Z' };
const MUG: ApiParcelOrder = { id: '57000000-0000-4000-a000-000000000003', label: 'Travel mug', note: null, created_at: '2026-12-01T10:00:00Z', archived_at: '2026-12-06T10:00:00Z' };
const WAIT: ApiShopWait = {
  id: '58000000-0000-4000-a000-000000000001', platform: 'parcellab', platform_name: 'parcelLab', shop_name: 'H&M', label: 'Wool coat',
  created_at: '2026-12-05T10:00:00Z', expires_at: '2026-12-19T10:00:00Z', expired_at: null,
};
// Made-up numbers in their carriers' shapes.
const SWISS_POST = '99.34.765432.10987654';
const S10 = 'RR123436785FI';

/** An account's deliveries: the demo's parcels behind the API's interface. */
function account() {
  const demo = createDemoRepo(localStorage);
  const add = vi.fn(demo.add);
  const repo: ParcelRepo = { ...demo, mode: 'api', add };
  const apiAuth = { userId: 'account', getAccessToken: vi.fn().mockResolvedValue('token') };
  const user = userEvent.setup();
  render(<ParcelsProvider repo={repo}><App apiAuth={apiAuth} accountEmail="alex@example.com" /></ParcelsProvider>);
  return { add, apiAuth, demo, user };
}

const card = (id: string) => document.querySelector<HTMLElement>(`[data-order="${id}"]`);
/** An order's card, once the account's orders are read. */
const shown = (id: string) => waitFor(() => {
  const found = card(id);
  if (!found) throw new Error('The order has no card yet');
  return found;
});

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  vi.mocked(inspectPushState).mockReset().mockResolvedValue({ kind: 'unsupported' });
  vi.mocked(getNotificationPreferences).mockReset().mockRejectedValue(new Error('No preferences in this test'));
  vi.mocked(listOrders).mockReset().mockResolvedValue([ORDER, LAMP]);
  vi.mocked(listShopWaits).mockReset().mockResolvedValue([WAIT]);
  // The account answers each change with the order as it now stands.
  const kept = new Map([ORDER, LAMP, MUG].map((order) => [order.id, order]));
  const keep = (order: ApiParcelOrder) => { kept.set(order.id, order); return order; };
  vi.mocked(changeOrder).mockReset().mockImplementation(async (id, changes) => keep({ ...kept.get(id)!, ...changes }));
  vi.mocked(removeOrder).mockReset().mockResolvedValue(undefined);
  vi.mocked(archiveOrder).mockReset().mockImplementation(async (id) => keep({ ...kept.get(id)!, archived_at: '2026-12-14T10:00:00Z' }));
  vi.mocked(restoreOrder).mockReset().mockImplementation(async (id) => keep({ ...kept.get(id)!, archived_at: undefined }));
  vi.mocked(removeShopWait).mockReset().mockResolvedValue(undefined);
  vi.mocked(lookupCarrier).mockReset();
});

describe('an account’s orders and shop waits in the deliveries', () => {
  it('stand as cards in the on-the-way parcels’ own grid, after them: the parcels a shop has yet to ship, then the orders without a number', async () => {
    const { demo } = account();
    const wait = await screen.findByRole('button', { name: 'Wool coat — Waiting for H&M to ship' });
    await shown(LAMP.id);
    const grid = wait.closest('.parcel-grid')!;
    // Each card is a cell of the grid itself, so an odd parcel leaves no empty cell before them.
    const cells = [...grid.children].map((cell) => cell.getAttribute('data-shop-wait') ?? cell.getAttribute('data-order') ?? cell.getAttribute('data-parcel-id'));
    const parcels = (await demo.list()).map((parcel) => parcel.id);
    expect(cells.slice(-3)).toEqual([WAIT.id, ORDER.id, LAMP.id]);
    expect(cells.slice(0, -3).length).toBeGreaterThan(0);
    expect(cells.slice(0, -3).every((id) => parcels.includes(id!))).toBe(true);
    expect(screen.queryByRole('heading', { name: 'Everything has arrived.' })).not.toBeInTheDocument();
  });

  it('keeps archived orders with the archived parcels, whose page brings them back or deletes them', async () => {
    vi.mocked(listOrders).mockResolvedValue([ORDER, LAMP, MUG]);
    const { user, apiAuth } = account();
    await shown(LAMP.id);
    const section = screen.getByRole('region', { name: 'Archived' });
    const mug = card(MUG.id)!;
    expect(section).toContainElement(mug);
    expect(mug.closest('.parcel-grid')).toBe(section.querySelector('.parcel-grid'));
    await user.click(within(mug).getByRole('button', { name: /^Travel mug — / }));
    const page = screen.getByRole('dialog', { name: 'Travel mug' });
    // A restore past the account's parcel limit is refused, and said as a parcel's is.
    vi.mocked(restoreOrder).mockRejectedValueOnce(new OrderRequestError('Your delivery box has reached its parcel limit', 409));
    await user.click(within(page).getByRole('button', { name: 'Restore order' }));
    expect(await within(page).findByRole('alert')).toHaveTextContent('Your deliveries are full. Archive or delete a few parcels, then try again.');
    await user.click(within(page).getByRole('button', { name: 'Restore order' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Travel mug' })).not.toBeInTheDocument());
    expect(restoreOrder).toHaveBeenLastCalledWith(MUG.id, apiAuth);
    expect(section).not.toContainElement(card(MUG.id));
    expect(card(MUG.id)!.closest('.parcel-grid')).toBe(card(LAMP.id)!.closest('.parcel-grid'));
  });

  it('opens an order’s page out of its card, and the browser’s Back closes it', async () => {
    const seen = vi.spyOn(analytics, 'trackScreen');
    const { user } = account();
    await user.click(await screen.findByRole('button', { name: 'Running shoes, has a note — Waiting for a tracking number' }));
    const page = screen.getByRole('dialog', { name: 'Running shoes' });
    expect(within(page).getByRole('region', { name: 'Your note' })).toHaveTextContent('Order 4471');
    expect(within(page).getByRole('textbox', { name: 'Tracking number' })).not.toHaveFocus();
    expect(window.location.search).toBe('');
    // The page counts as a screen of its own, and the deliveries again once it has closed.
    expect(seen).toHaveBeenLastCalledWith('order', 'account');
    act(() => { window.history.back(); });
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Running shoes' })).not.toBeInTheDocument());
    expect(seen).toHaveBeenLastCalledWith('deliveries', 'account');
    seen.mockRestore();

    await user.click(within(card(LAMP.id)!).getByRole('button', { name: 'Add tracking number' }));
    expect(within(screen.getByRole('dialog', { name: 'Desk lamp' })).getByRole('textbox', { name: 'Tracking number' })).toHaveFocus();
  });

  it('adds a number as it stands straight from the page: the order becomes its parcel, under its name', async () => {
    const { user, add } = account();
    await user.click(within(await shown(ORDER.id)).getByRole('button', { name: 'Add tracking number' }));
    const page = screen.getByRole('dialog', { name: 'Running shoes' });
    await user.type(within(page).getByRole('textbox', { name: 'Tracking number' }), SWISS_POST);
    await user.click(within(page).getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Running shoes' })).not.toBeInTheDocument());
    expect(add).toHaveBeenCalledExactlyOnceWith({
      trackingNumber: SWISS_POST, carrier: 'swiss-post', label: 'Running shoes', orderId: ORDER.id, carrierFrom: 'format',
    });
    // The card goes at once, ahead of the next read of the orders.
    expect(card(ORDER.id)).toBeNull();
    expect(card(LAMP.id)).not.toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Add tracking number' })).not.toBeInTheDocument();
    expect(await screen.findByText('Running shoes')).toBeInTheDocument();
  });

  it('says on the page why a number was refused, and keeps the order', async () => {
    const { user, add } = account();
    add.mockRejectedValueOnce(new Error('The server answered 500'));
    await user.click(within(await shown(ORDER.id)).getByRole('button', { name: 'Add tracking number' }));
    const page = screen.getByRole('dialog', { name: 'Running shoes' });
    await user.type(within(page).getByRole('textbox', { name: 'Tracking number' }), `${SWISS_POST}{Enter}`);
    expect(await within(page).findByRole('alert')).toHaveTextContent('Couldn’t add this parcel. Check the details and try again.');
    expect(card(ORDER.id)).not.toBeNull();
  });

  it('opens the parcel that already follows the number', async () => {
    const { user, add, demo } = account();
    const existing = (await demo.list()).find((parcel) => !parcel.archivedAt)!;
    add.mockRejectedValueOnce(new ParcelAlreadyExistsError('Already tracked', existing.id));
    await user.click(within(await shown(ORDER.id)).getByRole('button', { name: 'Add tracking number' }));
    const page = screen.getByRole('dialog', { name: 'Running shoes' });
    await user.type(within(page).getByRole('textbox', { name: 'Tracking number' }), `${SWISS_POST}{Enter}`);
    expect(await within(page).findByRole('alert')).toHaveTextContent('You’re already tracking this parcel.');
    await user.click(within(page).getByRole('button', { name: 'Open the existing parcel' }));
    expect(await screen.findByRole('dialog', { name: existing.label })).toBeInTheDocument();
    expect(window.location.search).toContain(`parcel=${existing.id}`);
    expect(card(ORDER.id)).not.toBeNull();
  });

  it('opens Add over the page for a message, which reads the number out of it and adds it for the order', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: S10, carrier: 'posti', asked: ['posti'] });
    const { user, add } = account();
    await user.click(await screen.findByRole('button', { name: 'Running shoes, has a note — Waiting for a tracking number' }));
    const page = screen.getByRole('dialog', { name: 'Running shoes' });
    await user.type(within(page).getByRole('textbox', { name: 'Tracking number' }), `Your parcel is on its way: ${S10}`);
    await user.click(within(page).getByRole('button', { name: 'Add' }));
    const sheet = await screen.findByRole('dialog', { name: 'Add tracking number' });
    expect(add).not.toHaveBeenCalled();
    expect(within(sheet).getByPlaceholderText('Coffee beans, new shoes…')).toHaveValue('Running shoes');
    expect(await within(sheet).findByRole('button', { name: /^Posti has this parcel/ })).toBeInTheDocument();
    await user.click(within(sheet).getByRole('button', { name: 'Add tracking number' }));
    await waitFor(() => expect(add).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: S10, label: 'Running shoes', orderId: ORDER.id })));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Running shoes' })).not.toBeInTheDocument());
    expect(screen.queryByRole('dialog', { name: 'Add tracking number' })).not.toBeInTheDocument();
    expect(card(ORDER.id)).toBeNull();
  });

  it('renames an order, archives it with an undo, and deletes it for good once asked, through the account', async () => {
    const { user, apiAuth } = account();
    await user.click(await screen.findByRole('button', { name: 'Desk lamp — Waiting for a tracking number' }));
    const page = screen.getByRole('dialog', { name: 'Desk lamp' });
    await user.click(within(page).getByRole('button', { name: 'Desk lamp' }));
    await user.clear(within(page).getByRole('textbox', { name: 'Name' }));
    await user.type(within(page).getByRole('textbox', { name: 'Name' }), 'Reading lamp');
    await user.click(within(page).getByRole('button', { name: 'Save name' }));
    await waitFor(() => expect(changeOrder).toHaveBeenCalledExactlyOnceWith(LAMP.id, { label: 'Reading lamp' }, apiAuth, false));
    const renamed = await screen.findByRole('dialog', { name: 'Reading lamp' });
    expect(within(card(LAMP.id)!).getByText('Reading lamp')).toBeInTheDocument();

    await user.click(within(renamed).getByLabelText('Order actions'));
    await user.click(within(renamed).getByRole('button', { name: 'Archive order' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Reading lamp' })).not.toBeInTheDocument());
    expect(archiveOrder).toHaveBeenCalledExactlyOnceWith(LAMP.id, apiAuth);
    expect(screen.getByRole('region', { name: 'Archived' })).toContainElement(card(LAMP.id));
    // The toast says it as a parcel's, and Undo brings it back on the list.
    const toast = screen.getByText('Reading lamp archived').closest<HTMLElement>('.undo-toast')!;
    await user.click(within(toast).getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(restoreOrder).toHaveBeenCalledExactlyOnceWith(LAMP.id, apiAuth));
    await waitFor(() => expect(card(LAMP.id)!.closest('.parcel-grid')).toBe(card(ORDER.id)!.closest('.parcel-grid')));
    expect(screen.getByRole('region', { name: 'Archived' })).not.toContainElement(card(LAMP.id));
    expect(screen.queryByText('Reading lamp archived')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reading lamp — Waiting for a tracking number' }));
    const back = screen.getByRole('dialog', { name: 'Reading lamp' });
    await user.click(within(back).getByLabelText('Order actions'));
    await user.click(within(back).getByRole('button', { name: 'Delete permanently' }));
    const question = screen.getByRole('dialog', { name: 'Permanently delete Reading lamp?' });
    expect(question).toHaveTextContent('Its name, note and shop will be erased. This can’t be undone.');
    await user.click(within(question).getByRole('button', { name: 'Delete permanently' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Reading lamp' })).not.toBeInTheDocument());
    expect(removeOrder).toHaveBeenCalledExactlyOnceWith(LAMP.id, apiAuth);
    expect(card(LAMP.id)).toBeNull();
    expect(screen.getByText('Reading lamp permanently deleted')).toBeInTheDocument();
  });

  it('opens a shop wait’s page out of its card and stops the wait from it', async () => {
    const seen = vi.spyOn(analytics, 'trackScreen');
    const { user, apiAuth } = account();
    await user.click(await screen.findByRole('button', { name: 'Wool coat — Waiting for H&M to ship' }));
    const page = screen.getByRole('dialog', { name: 'Wool coat' });
    expect(seen).toHaveBeenLastCalledWith('shop-wait', 'account');
    seen.mockRestore();
    expect(within(page).getByText(/^Peek checks every few hours until .*19 Dec/)).toBeInTheDocument();
    await user.click(within(page).getAllByRole('button', { name: 'Stop waiting' })[1]);
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Wool coat' })).not.toBeInTheDocument());
    expect(removeShopWait).toHaveBeenCalledExactlyOnceWith(WAIT.id, apiAuth);
    expect(document.querySelector('[data-shop-wait]')).toBeNull();
  });
});
