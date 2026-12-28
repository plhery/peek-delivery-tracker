import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { testParcel } from '../test/parcelLinks';
import { renderOnPeek } from '../test/site';
import { ParcelDetail } from './ParcelDetail';

function open() {
  const onBack = vi.fn();
  const onRename = vi.fn<(name: string) => void>();
  function Page() {
    const [parcel, setParcel] = useState(() => testParcel({ id: 'package-1', label: 'New sneakers' }));
    return <ParcelDetail parcel={parcel} onBack={onBack} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()}
      onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()}
      onRename={async (_parcel, label) => { onRename(label); setParcel((current) => ({ ...current, label })); }} />;
  }
  renderOnPeek(<Page />);
  return { onBack, onRename, user: userEvent.setup() };
}
const name = (label: string) => screen.getByRole('button', { name: label });

it('closes the ••• menu alone on Escape, then the parcel', async () => {
  const { user, onBack } = open();
  const menu = screen.getByLabelText('Parcel actions');
  await user.click(menu);
  await user.keyboard('{Escape}');
  expect(menu.closest('details')).not.toHaveAttribute('open');
  expect(menu).toHaveFocus();
  expect(onBack).not.toHaveBeenCalled();
  await user.keyboard('{Escape}');
  expect(onBack).toHaveBeenCalled();
});

it('gives up a name being typed on Escape, not the parcel’s page', async () => {
  const { user, onBack, onRename } = open();
  await user.click(name('New sneakers'));
  await user.keyboard(' for Ann{Escape}');
  expect(name('New sneakers')).toHaveFocus();
  expect(onRename).not.toHaveBeenCalled();
  expect(onBack).not.toHaveBeenCalled();
});

it('puts the keyboard back on the name once it is saved or left as it was', async () => {
  const { user, onRename } = open();
  await user.click(name('New sneakers'));
  await user.click(name('Cancel'));
  expect(name('New sneakers')).toHaveFocus();
  await user.click(name('New sneakers'));
  await user.keyboard(' for Ann{Enter}');
  expect(await screen.findByRole('button', { name: 'New sneakers for Ann' })).toHaveFocus();
  expect(onRename).toHaveBeenCalledWith('New sneakers for Ann');
});

it('leaves a name given elsewhere when the field is saved as it opened, and stays with what was typed while it was saved', async () => {
  const user = userEvent.setup();
  const onRename = vi.fn<(name: string) => void>();
  let saved!: () => void;
  let elsewhere!: (label: string) => void;
  function Page() {
    const [parcel, setParcel] = useState(() => testParcel({ id: 'package-1', label: 'New sneakers' }));
    elsewhere = (label) => setParcel((current) => ({ ...current, label }));
    return <ParcelDetail parcel={parcel} onBack={vi.fn()} onChangeCarrier={vi.fn()} onSetNotificationsMuted={vi.fn()} onRefresh={vi.fn()}
      onRestore={vi.fn()} onArchive={vi.fn()} onDelete={vi.fn()}
      onRename={(_parcel, label) => { onRename(label); return new Promise<void>((resolve) => { saved = () => { setParcel((current) => ({ ...current, label })); resolve(); }; }); }} />;
  }
  renderOnPeek(<Page />);
  await user.click(name('New sneakers'));
  act(() => elsewhere('Shoes for Ann'));
  await user.keyboard('{Enter}');
  expect(onRename).not.toHaveBeenCalled();
  await user.click(name('Shoes for Ann'));
  await user.keyboard(' and Ben{Enter}');
  await user.keyboard(', blue');
  await act(async () => { saved(); });
  const field = screen.getByRole('textbox', { name: 'Parcel name' });
  expect(field).toHaveValue('Shoes for Ann and Ben, blue');
  await user.keyboard('{Enter}');
  await act(async () => { saved(); });
  expect(onRename.mock.calls.map(([label]) => label)).toEqual(['Shoes for Ann and Ben', 'Shoes for Ann and Ben, blue']);
  expect(await screen.findByRole('button', { name: 'Shoes for Ann and Ben, blue' })).toHaveFocus();
});

it.each([false, true])('saves the opening name again after a save that failed: its answer alone may have been lost (field closed meanwhile: %s)', async (closed) => {
  const { user, onRename } = open();
  onRename.mockImplementationOnce(() => { throw new Error('lost'); });
  await user.click(name('New sneakers'));
  await user.keyboard(' for Ann{Enter}');
  expect(await screen.findByRole('alert')).toBeInTheDocument();
  if (closed) {
    await user.keyboard('{Escape}');
    await user.click(name('New sneakers'));
  }
  const field = screen.getByRole('textbox', { name: 'Parcel name' });
  await user.clear(field);
  await user.type(field, 'New sneakers{Enter}');
  expect(await screen.findByRole('button', { name: 'New sneakers' })).toHaveFocus();
  expect(onRename.mock.calls.map(([label]) => label)).toEqual(['New sneakers for Ann', 'New sneakers']);
});
