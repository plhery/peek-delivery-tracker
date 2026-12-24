import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ApiParcelOrder } from '../../generated/apiContract';
import { trackAction } from '../../lib/analytics';
import { OrderRequestError } from '../../lib/parcelOrdersApi';
import { ParcelAlreadyExistsError } from '../../types';
import { OrderPage } from './OrderPage';

vi.mock('../../lib/analytics', async (original) => ({ ...await original<typeof import('../../lib/analytics')>(), trackAction: vi.fn() }));

const order: ApiParcelOrder = { id: '57000000-0000-4000-a000-000000000001', label: 'Shoes from the shop', note: null, created_at: '2026-12-05T10:00:00Z' };
// A made-up number with a valid check digit.
const NUMBER = 'RR123436785FI';

/** The page over an order kept as its owner would keep it. */
function open(values: Partial<ApiParcelOrder> = {}, props: Partial<Parameters<typeof OrderPage>[0]> = {}) {
  const handlers = {
    onClose: vi.fn(),
    onRename: vi.fn<(label: string) => Promise<void>>(async () => {}),
    onSaveNote: vi.fn<(note: string | null, keepalive?: boolean) => Promise<void>>(async () => {}),
    onArchive: vi.fn<() => Promise<void>>(async () => {}),
    onRestore: vi.fn<() => Promise<void>>(async () => {}),
    onDelete: vi.fn<() => Promise<void>>(async () => {}),
    onAddNumber: vi.fn<(text: string) => Promise<void>>(async () => {}),
    onOpenParcel: vi.fn(),
  };
  function Page() {
    const [shown, setShown] = useState<ApiParcelOrder>({ ...order, ...values });
    return <OrderPage order={shown} origin={null} {...handlers} {...props}
      onRename={async (label) => { await handlers.onRename(label); setShown((current) => ({ ...current, label })); }}
      onSaveNote={async (note, keepalive) => { await handlers.onSaveNote(note, keepalive); setShown((current) => ({ ...current, note })); }} />;
  }
  const user = userEvent.setup();
  render(<Page />);
  const page = screen.getByRole('dialog', { name: values.label ?? order.label });
  return { ...handlers, user, page, field: within(page).getByRole('textbox', { name: 'Tracking number' }) };
}

const menuItems = () => within(document.querySelector<HTMLElement>('.detail__actions-menu > div')!).getAllByRole('button').map((button) => button.textContent);

afterEach(() => { vi.restoreAllMocks(); });

describe('an order’s page', () => {
  it('is a parcel’s page whose tracking number is still a field', () => {
    const { page, field } = open();
    expect(within(page).getByText('Order details')).toBeInTheDocument();
    expect(within(page).getByRole('heading', { level: 1, name: 'Shoes from the shop' })).toBeInTheDocument();
    expect(within(page).getByText('Waiting for a tracking number')).toBeInTheDocument();
    expect(page.querySelector('.detail__hero .carrier-mark__truck--awaited')).not.toBeNull();
    expect(field).toHaveAttribute('placeholder', 'Paste it when the shop sends it');
    expect(within(page).getByRole('button', { name: 'Paste' })).toBeInTheDocument();
    expect(within(page).queryByRole('button', { name: 'Add' })).not.toBeInTheDocument();
    expect(within(page).getByText(/^Added .*5 Dec/)).toBeInTheDocument();
    expect(menuItems()).toEqual(['Edit name', 'Add a note', 'Archive order', 'Delete permanently']);
    // Deleting is said as a parcel's page says it, in the same quiet colour.
    expect(within(page).getByRole('button', { name: 'Delete permanently' })).toHaveClass('detail__actions-menu-danger');
    expect(page.querySelector('.detail__footer')).toBeNull();
    expect(page.textContent).not.toMatch(/unknown|error|fail/i);
  });

  it('closes its menu, then a name being typed, before the page on Escape, and gives the keyboard back', async () => {
    const { user, page, onClose, onRename } = open();
    const menu = within(page).getByLabelText('Order actions');
    await user.click(menu);
    await user.keyboard('{Escape}');
    expect(menu.closest('details')).not.toHaveAttribute('open');
    expect(menu).toHaveFocus();

    const name = () => within(page).getByRole('button', { name: 'Shoes from the shop' });
    await user.click(name());
    await user.keyboard(' for Ann{Escape}');
    expect(name()).toHaveFocus();
    expect(onRename).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('gives its field the keyboard when the card’s "Add number" opened it, and not otherwise', () => {
    expect(open().field).not.toHaveFocus();
    cleanup();
    expect(open({}, { forNumber: true }).field).toHaveFocus();
  });

  it('pastes the clipboard into the field, then adds what it holds', async () => {
    const { user, page, field, onAddNumber } = open();
    let added!: () => void;
    onAddNumber.mockImplementation(() => new Promise<void>((resolve) => { added = resolve; }));
    vi.spyOn(navigator.clipboard, 'readText').mockResolvedValueOnce(`  Your parcel is on its way:\n${NUMBER}\n`);
    await user.click(within(page).getByRole('button', { name: 'Paste' }));
    // The field is one line: a pasted message keeps its words.
    await waitFor(() => expect(field).toHaveValue(`Your parcel is on its way: ${NUMBER}`));
    expect(within(page).queryByRole('button', { name: 'Paste' })).not.toBeInTheDocument();
    await user.click(within(page).getByRole('button', { name: 'Add' }));
    expect(onAddNumber).toHaveBeenCalledExactlyOnceWith(`Your parcel is on its way: ${NUMBER}`);
    const adding = within(page).getByRole('button', { name: 'Adding…' });
    expect(adding).toBeDisabled();
    expect(field).toHaveAttribute('readonly');
    added();
    await waitFor(() => expect(within(page).getByRole('button', { name: 'Add' })).toBeEnabled());
  });

  it('adds a typed number on Enter, and nothing while the field holds only spaces', async () => {
    const { user, field, onAddNumber } = open();
    await user.type(field, '   {Enter}');
    expect(onAddNumber).not.toHaveBeenCalled();
    await user.clear(field);
    await user.type(field, ` ${NUMBER} {Enter}`);
    expect(onAddNumber).toHaveBeenCalledExactlyOnceWith(NUMBER);
  });

  it('says under the field why a number was refused, until the field changes', async () => {
    const { user, page, field, onAddNumber } = open();
    onAddNumber.mockRejectedValueOnce(new Error('The server answered 500'));
    await user.type(field, `${NUMBER}{Enter}`);
    const alert = await within(page).findByRole('alert');
    expect(alert).toHaveTextContent('Couldn’t add this parcel. Check the details and try again.');
    expect(field).toHaveAccessibleDescription('Couldn’t add this parcel. Check the details and try again.');
    expect(field).toHaveValue(NUMBER);
    await user.type(field, '1');
    expect(within(page).queryByRole('alert')).not.toBeInTheDocument();
  });

  it('opens the parcel that already follows the number', async () => {
    const { user, page, field, onAddNumber, onOpenParcel } = open();
    onAddNumber.mockRejectedValueOnce(new ParcelAlreadyExistsError('Already tracked', 'parcel-7'));
    await user.type(field, `${NUMBER}{Enter}`);
    expect(await within(page).findByRole('alert')).toHaveTextContent('You’re already tracking this parcel.');
    await user.click(within(page).getByRole('button', { name: 'Open the existing parcel' }));
    expect(onOpenParcel).toHaveBeenCalledExactlyOnceWith('parcel-7');
  });

  it('says when the clipboard could not be read or was empty', async () => {
    const { user, page, field } = open();
    const read = vi.spyOn(navigator.clipboard, 'readText').mockRejectedValueOnce(new DOMException('denied', 'NotAllowedError'));
    await user.click(within(page).getByRole('button', { name: 'Paste' }));
    expect(await within(page).findByRole('alert')).toHaveTextContent('This browser didn’t let Peek read the clipboard. Click the field and paste there.');
    read.mockResolvedValueOnce('  ');
    await user.click(within(page).getByRole('button', { name: 'Paste' }));
    expect(await within(page).findByRole('alert')).toHaveTextContent('The clipboard is empty. Copy the tracking number or the shipping message first.');
    expect(field).toHaveValue('');
  });

  it('is renamed by pressing its name or from the menu, and says a refusal under the name', async () => {
    const { user, page, onRename } = open();
    await user.click(within(page).getByRole('button', { name: 'Shoes from the shop' }));
    const name = within(page).getByRole('textbox', { name: 'Name' });
    expect(name).toHaveValue('Shoes from the shop');
    await user.clear(name);
    expect(within(page).getByRole('button', { name: 'Save name' })).toBeDisabled();
    await user.type(name, ' Boots ');
    onRename.mockRejectedValueOnce(new Error('The server answered 500'));
    await user.click(within(page).getByRole('button', { name: 'Save name' }));
    expect(await within(page).findByRole('alert')).toHaveTextContent('Couldn’t save the name. Try again.');
    await user.click(within(page).getByRole('button', { name: 'Save name' }));
    await waitFor(() => expect(within(page).getByRole('heading', { level: 1, name: 'Boots' })).toBeInTheDocument());
    expect(onRename).toHaveBeenLastCalledWith('Boots');

    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Edit name' }));
    expect(within(page).getByRole('textbox', { name: 'Name' })).toHaveValue('Boots');
    // The same name saves nothing.
    await user.click(within(page).getByRole('button', { name: 'Save name' }));
    expect(onRename).toHaveBeenCalledTimes(2);
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Edit name' }));
    await user.click(within(page).getByRole('button', { name: 'Cancel' }));
    expect(within(page).queryByRole('textbox', { name: 'Name' })).not.toBeInTheDocument();
  });

  it('keeps a note of words alone, said to be kept in the browser where no account holds it', async () => {
    const { user, page, onSaveNote } = open({}, { lock: 'note.guestWeb' });
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Add a note' }));
    const sheet = screen.getByRole('dialog', { name: 'Your note' });
    expect(within(sheet).getByText(/Kept in this browser only/)).toBeInTheDocument();
    // An order keeps no files.
    expect(within(sheet).queryByRole('button', { name: 'Add a photo or file' })).not.toBeInTheDocument();
    await user.type(within(sheet).getByRole('textbox', { name: 'Note for Shoes from the shop' }), 'Order 4471');
    await user.click(within(sheet).getByRole('button', { name: 'Save note' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Your note' })).toBeNull());
    expect(onSaveNote).toHaveBeenCalledWith('Order 4471', undefined);
    expect(within(page).getByRole('region', { name: 'Your note' })).toHaveTextContent('Order 4471');
    expect(menuItems()).toEqual(['Edit name', 'Edit note', 'Archive order', 'Delete permanently']);
  });

  it('is archived from the menu, says a refusal on the page, and is closed by Back', async () => {
    const { user, page, onArchive, onClose } = open();
    onArchive.mockRejectedValueOnce(new Error('Orders answered 500'));
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Archive order' }));
    expect(onArchive).toHaveBeenCalledOnce();
    expect(await within(page).findByRole('alert')).toHaveTextContent('Couldn’t archive this order. Try again.');
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Archive order' }));
    expect(onArchive).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(within(page).queryByRole('alert')).toBeNull());
    await user.click(within(page).getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });

  it('asks before deleting for good, as a parcel’s page does, and says a refusal in the question', async () => {
    const { user, page, onDelete } = open();
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Delete permanently' }));
    let question = screen.getByRole('dialog', { name: 'Permanently delete Shoes from the shop?' });
    expect(question).toHaveTextContent('Order actions');
    expect(question).toHaveTextContent('Its name, note and shop will be erased. This can’t be undone.');
    expect(within(question).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.click(within(question).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog', { name: 'Permanently delete Shoes from the shop?' })).toBeNull();
    expect(onDelete).not.toHaveBeenCalled();

    onDelete.mockRejectedValueOnce(new Error('Orders answered 500'));
    await user.click(within(page).getByLabelText('Order actions'));
    await user.click(within(page).getByRole('button', { name: 'Delete permanently' }));
    question = screen.getByRole('dialog', { name: 'Permanently delete Shoes from the shop?' });
    await user.click(within(question).getByRole('button', { name: 'Delete permanently' }));
    expect(await within(question).findByRole('alert')).toHaveTextContent('Couldn’t delete this order. Try again.');
    await user.click(within(question).getByRole('button', { name: 'Delete permanently' }));
    expect(onDelete).toHaveBeenCalledTimes(2);
  });

  it('ends an archived order with Restore and Delete permanently, as an archived parcel’s page does', async () => {
    const { user, page, onRestore, onDelete } = open({ archived_at: '2026-12-10T09:00:00Z' });
    expect(menuItems()).toEqual(['Edit name', 'Add a note']);
    const foot = page.querySelector<HTMLElement>('.detail__footer--archived')!;
    expect(within(foot).getAllByRole('button').map((button) => button.textContent)).toEqual(['Restore order', 'Delete permanently']);
    // A restore past the account's parcel limit is said as a parcel's is.
    onRestore.mockRejectedValueOnce(new OrderRequestError('Your delivery box has reached its parcel limit', 409));
    await user.click(within(foot).getByRole('button', { name: 'Restore order' }));
    expect(await within(page).findByRole('alert')).toHaveTextContent('Your list is full. Archive or delete a few parcels, then try again.');
    await user.click(within(foot).getByRole('button', { name: 'Restore order' }));
    expect(onRestore).toHaveBeenCalledTimes(2);
    await user.click(within(foot).getByRole('button', { name: 'Delete permanently' }));
    await user.click(within(screen.getByRole('dialog', { name: 'Permanently delete Shoes from the shop?' })).getByRole('button', { name: 'Delete permanently' }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('opens the shop’s order page Peek keeps for it from the menu, in a new tab, counted by shop', async () => {
    const tab = { opener: {}, location: { href: '' }, close: vi.fn() };
    const popup = vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
    // A made-up order page: the real one opens the reader's order.
    const shopPage = vi.fn(async () => 'https://shop.example.test/orders/1?token=t');
    vi.mocked(trackAction).mockClear();
    const { user } = open({ shop_page: true, from_shop: { id: 'temu', name: 'Temu' } }, { shopPage });
    await user.click(screen.getByLabelText('Order actions'));
    expect(trackAction).toHaveBeenCalledWith('shop-page-shown', undefined, 'order', 'temu');
    expect(menuItems()).toEqual(['Edit name', 'Add a note', 'See the order at Temu', 'Archive order', 'Delete permanently']);
    await user.click(screen.getByRole('button', { name: 'See the order at Temu' }));
    await waitFor(() => expect(tab.location.href).toBe('https://shop.example.test/orders/1?token=t'));
    expect(trackAction).toHaveBeenCalledWith('shop-page-open', 'success', 'order', 'temu');

    // A page that answers no web page is not opened.
    shopPage.mockResolvedValueOnce('javascript:alert(1)');
    await user.click(screen.getByLabelText('Order actions'));
    await user.click(screen.getByRole('button', { name: 'See the order at Temu' }));
    expect(await screen.findByText('Couldn’t open the shop’s page. Try again.')).toBeInTheDocument();
    expect(tab.close).toHaveBeenCalled();
    popup.mockRestore();
  });
});
