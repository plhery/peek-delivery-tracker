import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import * as analytics from '../lib/analytics';
import { testParcel } from '../test/parcelLinks';
import type { ParcelWithEvents } from '../types';
import { ParcelDetail } from './ParcelDetail';

const parcel = testParcel({ id: 'package-1', label: 'Kind of Blue' });

/** The page with the note's handlers, keeping the parcel as the account would. */
function open(values: Partial<ParcelWithEvents> = {}, withNote = true) {
  const saved = vi.fn<(note: string | null, keepalive?: boolean) => void>();
  const removed = vi.fn<(fileId: string, keepalive: boolean) => void>();
  function Page() {
    const [shown, setShown] = useState<ParcelWithEvents>({ ...parcel, ...values });
    return <ParcelDetail parcel={shown} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()}
      onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()}
      {...(withNote ? {
        onSaveNote: async (_parcel: ParcelWithEvents, note: string | null, keepalive?: boolean) => {
          saved(note, keepalive);
          setShown((current) => {
            const next = { ...current, note: note ?? undefined };
            if (!note) delete next.note;
            return next;
          });
        },
        onAddNoteFile: vi.fn(async () => undefined),
        onRemoveNoteFile: async (_parcel: ParcelWithEvents, fileId: string, keepalive: boolean) => { removed(fileId, keepalive); },
      } : {})} />;
  }
  render(<Page />);
  return { saved, removed };
}

const menuItems = () => within(document.querySelector<HTMLElement>('.detail__actions-menu > div')!).getAllByRole('button').map((button) => button.textContent);

afterEach(() => {
  vi.useRealTimers();
});

describe("a parcel's note on its page", () => {
  it('is offered in the menu right under the name, and reads “Edit note” once there is one', async () => {
    const user = userEvent.setup();
    const { saved } = open();
    expect(menuItems().slice(0, 2)).toEqual(['Edit parcel name', 'Add a note']);
    await user.click(screen.getByLabelText('Parcel actions'));
    await user.click(screen.getByRole('button', { name: 'Add a note' }));
    const sheet = screen.getByRole('dialog', { name: 'Your note' });
    expect(within(sheet).getByText('Kind of Blue')).toBeVisible();
    await user.type(within(sheet).getByRole('textbox', { name: 'Note for Kind of Blue' }), 'Door code 4812');
    await user.click(within(sheet).getByRole('button', { name: 'Save note' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Your note' })).toBeNull());
    expect(saved).toHaveBeenCalledWith('Door code 4812', undefined);
    expect(menuItems().slice(0, 2)).toEqual(['Edit parcel name', 'Edit note']);
    const card = screen.getByRole('region', { name: 'Your note' });
    expect(card).toHaveTextContent('Door code 4812');
    expect(within(card).getByRole('button', { name: 'Edit note' })).toHaveFocus();
    // Before the tracking number and the facts.
    const information = document.querySelector('.detail__information')!;
    expect(card.compareDocumentPosition(information) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('gives the keyboard to Undo after a delete, then to the menu', async () => {
    const { saved } = open({ note: 'Door code 4812' });
    const user = userEvent.setup();
    await user.click(within(screen.getByRole('region', { name: 'Your note' })).getByRole('button', { name: 'Edit note' }));
    vi.useFakeTimers();
    act(() => { within(screen.getByRole('dialog', { name: 'Your note' })).getByRole('button', { name: 'Delete note' }).click(); });
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
    await act(async () => { vi.advanceTimersByTime(6_000); });
    await act(async () => { await vi.runOnlyPendingTimersAsync(); });
    expect(saved).toHaveBeenCalledWith(null, false);
    expect(screen.getByLabelText('Parcel actions')).toHaveFocus();
    expect(screen.queryByRole('region', { name: 'Your note' })).toBeNull();
  });

  it('is not offered where the page has nowhere to keep it', () => {
    open({}, false);
    expect(menuItems()).not.toContain('Add a note');
  });
});

describe('a parcel an email added from a code no carrier has confirmed', () => {
  const line = 'Peek isn’t sure this code from your email is a tracking number: if no carrier knows it within a week, Peek archives it.';
  const counted = (name: string) => tracked.mock.calls.filter(([event]) => event === name).length;
  let tracked: MockInstance<typeof analytics.trackAction>;
  beforeEach(() => { tracked = vi.spyOn(analytics, 'trackAction'); });
  afterEach(() => { tracked.mockRestore(); });

  function page(values: Partial<ParcelWithEvents>, actions: { onArchive?: () => Promise<unknown>; onRestore?: () => Promise<unknown>; onDelete?: () => Promise<unknown> } = {}) {
    return <ParcelDetail parcel={{ ...parcel, ...values }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()}
      onRefresh={vi.fn()} onRestore={actions.onRestore ?? vi.fn()} onArchive={actions.onArchive ?? vi.fn()} onDelete={actions.onDelete ?? vi.fn()}
      onSaveNote={vi.fn()} onAddNoteFile={vi.fn()} onRemoveNoteFile={vi.fn()} />;
  }

  it('says so in one line at the top of the note’s card, even with no note, and the line goes with the mark', () => {
    const view = render(page({ toVerify: true }));
    const card = screen.getByRole('region', { name: 'Your note' });
    expect(within(card).getByText(line)).toHaveClass('note-verify');
    // Above the reader's own words.
    view.rerender(page({ toVerify: true, note: 'Door code 4812' }));
    const words = within(screen.getByRole('region', { name: 'Your note' })).getByText('Door code 4812');
    expect(screen.getByText(line).compareDocumentPosition(words) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Confirmed or kept: the line goes, and the card with it where it held nothing else.
    view.rerender(page({}));
    expect(screen.queryByText(line)).toBeNull();
    expect(screen.queryByRole('region', { name: 'Your note' })).toBeNull();
  });

  it('shows nothing where the page has nowhere to keep a note', () => {
    render(<ParcelDetail parcel={{ ...parcel, toVerify: true }} onBack={vi.fn()} onRename={vi.fn()} onChangeCarrier={vi.fn()}
      onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()} onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.queryByText(line)).toBeNull();
    expect(counted('parcel-to-verify-shown')).toBe(0);
  });

  it('is counted once as it shows for the parcel, and not without the mark', () => {
    const view = render(page({ toVerify: true }));
    expect(counted('parcel-to-verify-shown')).toBe(1);
    view.rerender(page({ toVerify: true, label: 'Kind of Blue, again' }));
    expect(counted('parcel-to-verify-shown')).toBe(1);
    view.rerender(page({ id: 'package-2', toVerify: true }));
    expect(counted('parcel-to-verify-shown')).toBe(2);
    view.unmount();
    render(page({ id: 'package-3' }));
    expect(counted('parcel-to-verify-shown')).toBe(2);
  });

  it('counts its reader archiving it from its page, and archiving one without the mark not', async () => {
    const user = userEvent.setup();
    const onArchive = vi.fn(async () => undefined);
    const view = render(page({ toVerify: true }, { onArchive }));
    await user.click(screen.getByLabelText('Parcel actions'));
    await user.click(screen.getByRole('button', { name: 'Archive parcel' }));
    await waitFor(() => expect(onArchive).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(counted('parcel-to-verify-acted')).toBe(1));
    view.unmount();
    render(page({}, { onArchive }));
    await user.click(screen.getByLabelText('Parcel actions'));
    await user.click(screen.getByRole('button', { name: 'Archive parcel' }));
    await waitFor(() => expect(onArchive).toHaveBeenCalledTimes(2));
    expect(counted('parcel-to-verify-acted')).toBe(1);
  });

  it('counts its reader restoring or deleting it, and not a change that failed', async () => {
    const user = userEvent.setup();
    const onRestore = vi.fn(async () => undefined);
    const view = render(page({ toVerify: true, archivedAt: '2026-12-01T10:00:00Z' }, { onRestore }));
    await user.click(screen.getByRole('button', { name: 'Restore parcel' }));
    await waitFor(() => expect(counted('parcel-to-verify-acted')).toBe(1));
    view.unmount();
    const onDelete = vi.fn<() => Promise<void>>(async () => { throw new Error('offline'); });
    render(page({ toVerify: true, archivedAt: '2026-12-01T10:00:00Z' }, { onDelete }));
    await user.click(screen.getByRole('button', { name: 'Delete permanently' }));
    await user.click(within(screen.getByRole('dialog', { name: 'Permanently delete Kind of Blue?' })).getByRole('button', { name: 'Delete permanently' }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
    expect(counted('parcel-to-verify-acted')).toBe(1);
    onDelete.mockImplementation(async () => undefined);
    await user.click(within(screen.getByRole('dialog', { name: 'Permanently delete Kind of Blue?' })).getByRole('button', { name: 'Delete permanently' }));
    await waitFor(() => expect(counted('parcel-to-verify-acted')).toBe(2));
  });
});
