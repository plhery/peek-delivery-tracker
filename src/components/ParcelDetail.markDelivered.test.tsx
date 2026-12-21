import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackAction } from '../lib/analytics';
import { withDeliveryMark } from '../lib/markedDelivery';
import { FEEDBACK_STORAGE_KEY } from '../peek/parcel/feedbackNotes';
import { testParcel } from '../test/parcelLinks';
import { renderOnPeek } from '../test/site';
import type { ParcelWithEvents } from '../types';
import { ParcelDetail } from './ParcelDetail';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));

const auth = { userId: 'user-1', getAccessToken: async () => 'token' };
const MARK = '2026-10-02T09:00:00.000Z';
const parcel = testParcel({ id: 'package-1', label: 'New sneakers', lastSyncedAt: '2026-10-01T12:00:00.000Z' });

/** The page of an account's parcel whose mark its owner sets, as the account answers it: `mark` may refuse it. */
function Page({ start, mark }: { start: ParcelWithEvents; mark: (delivered: boolean) => Promise<void> }) {
  const [shown, setShown] = useState(start);
  return <ParcelDetail parcel={shown} apiAuth={auth} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
    onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()}
    onMarkDelivered={async (_parcel, delivered) => {
      await mark(delivered);
      setShown((current) => withDeliveryMark(current, delivered ? MARK : null));
    }} />;
}
const bubble = () => document.querySelector<HTMLElement>('.peekfb-bubble');

beforeEach(() => vi.mocked(trackAction).mockClear());
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.removeItem(FEEDBACK_STORAGE_KEY);
});

describe('marking an account’s parcel as delivered', () => {
  it('is in the ••• menu, shows the reader’s step in the timeline, and is taken back there', async () => {
    const mark = vi.fn(async () => undefined);
    const user = userEvent.setup();
    renderOnPeek(<Page start={parcel} mark={mark} />);
    await user.click(screen.getByLabelText('Parcel actions'));
    expect(trackAction).toHaveBeenCalledWith('parcel-mark-delivered-menu-shown');
    await user.click(screen.getByRole('button', { name: 'Mark as delivered' }));
    expect(mark).toHaveBeenCalledWith(true);
    await waitFor(() => expect(trackAction).toHaveBeenCalledWith('parcel-mark-delivered-menu', 'success'));
    expect(await screen.findByText('Marked as delivered by you')).toBeVisible();

    vi.mocked(trackAction).mockClear();
    await user.click(screen.getByLabelText('Parcel actions'));
    expect(trackAction).not.toHaveBeenCalledWith('parcel-mark-delivered-menu-shown');
    await user.click(screen.getByRole('button', { name: 'Mark as not delivered' }));
    expect(mark).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(trackAction).toHaveBeenCalledWith('parcel-mark-delivered-undo', 'success'));
    await waitFor(() => expect(screen.queryByText('Marked as delivered by you')).toBeNull());
  });

  it('leaves the keyboard on the menu’s button', async () => {
    const user = userEvent.setup();
    renderOnPeek(<Page start={parcel} mark={async () => undefined} />);
    await user.click(screen.getByLabelText('Parcel actions'));
    await user.click(screen.getByRole('button', { name: 'Mark as delivered' }));
    expect(await screen.findByText('Marked as delivered by you')).toBeVisible();
    expect(screen.getByLabelText('Parcel actions')).toHaveFocus();
  });

  it('says so when the mark could not be saved', async () => {
    const user = userEvent.setup();
    renderOnPeek(<Page start={parcel} mark={async () => { throw new Error('offline'); }} />);
    await user.click(screen.getByLabelText('Parcel actions'));
    await user.click(screen.getByRole('button', { name: 'Mark as delivered' }));
    await waitFor(() => expect(trackAction).toHaveBeenCalledWith('parcel-mark-delivered-menu', 'error'));
    expect(screen.queryByText('Marked as delivered by you')).toBeNull();
  });

  it('is not offered once the carrier delivered the parcel, nor on an archived one', async () => {
    const user = userEvent.setup();
    const delivered = renderOnPeek(<Page start={testParcel({ id: 'package-1', lastSyncedAt: parcel.lastSyncedAt }, ['in_transit', 'delivered'])} mark={vi.fn()} />);
    await user.click(screen.getByLabelText('Parcel actions'));
    expect(screen.queryByRole('button', { name: 'Mark as delivered' })).toBeNull();
    delivered.unmount();
    renderOnPeek(<Page start={{ ...parcel, archivedAt: MARK }} mark={vi.fn()} />);
    await user.click(screen.getByLabelText('Parcel actions'));
    expect(screen.queryByRole('button', { name: 'Mark as delivered' })).toBeNull();
  });

  it('follows Pip’s “It has arrived”, with a way to undo it', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>(async () => new Response(null, { status: 204 })));
    const mark = vi.fn(async () => undefined);
    const user = userEvent.setup();
    renderOnPeek(<Page start={parcel} mark={mark} />);
    await user.click(within(bubble()!).getByRole('button', { name: 'Not quite' }));
    expect(trackAction).toHaveBeenCalledWith('parcel-mark-delivered-answer-shown');
    await user.click(within(bubble()!).getByRole('button', { name: 'It has arrived' }));
    await waitFor(() => expect(mark).toHaveBeenCalledWith(true));
    expect(await within(bubble()!).findByText('Thanks! I’ve marked it as delivered.')).toBeVisible();
    expect(trackAction).toHaveBeenCalledWith('parcel-mark-delivered-answer', 'success');
    await user.click(within(bubble()!).getByRole('button', { name: 'Undo' }));
    expect(mark).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(trackAction).toHaveBeenCalledWith('parcel-mark-delivered-undo', 'success'));
    await waitFor(() => expect(within(bubble()!).queryByText('Thanks! I’ve marked it as delivered.')).toBeNull());
  });
});
