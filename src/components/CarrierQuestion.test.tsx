import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { settleCarrierPick } from '../lib/carrierAsk';
import type { CarrierQuestion as Question } from '../types';
import { CarrierQuestion } from './CarrierQuestion';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));

const several: Question = { kind: 'several', choices: [{ carriers: ['brt'] }, { name: 'DPD', carriers: ['dpd-de', 'dpd-pl'] }, { carriers: ['mondial-relay'] }] };

function ask(question: Question = several, values: Partial<Parameters<typeof CarrierQuestion>[0]> = {}) {
  const onAsk = vi.fn(async () => undefined);
  const onInput = vi.fn();
  const view = render(<CarrierQuestion question={question} parcelId="p1" trackingNumber="12345678" onAsk={onAsk} onInput={onInput} {...values} />);
  return { onAsk, onInput, ...view };
}
const button = (name: string) => screen.getByRole('button', { name });

beforeEach(() => { mocks.track.mockReset(); });
afterEach(() => { localStorage.clear(); });

describe('CarrierQuestion', () => {
  it('counts itself shown once, and asks the carrier tapped at once', async () => {
    let answer = () => {};
    const onAsk = vi.fn(() => new Promise<void>((resolve) => { answer = resolve; }));
    const { rerender } = ask(several, { onAsk });
    expect(screen.getByRole('region', { name: 'Do you know who delivers it?' })).toBeVisible();
    expect(screen.getAllByRole('button').map(({ textContent }) => textContent)).toEqual(['BRT', 'DPD', 'Mondial Relay', 'Another carrier']);
    await userEvent.click(button('BRT'));
    expect(onAsk).toHaveBeenCalledExactlyOnceWith('brt');
    // It says whom it asks, and takes no second tap meanwhile.
    expect(button('Asking BRT…')).toBeDisabled();
    expect(button('DPD')).toBeDisabled();
    answer();
    await waitFor(() => expect(button('BRT')).toBeEnabled());
    rerender(<CarrierQuestion question={{ ...several }} parcelId="p1" trackingNumber="12345678" onAsk={onAsk} onInput={vi.fn()} />);
    expect(mocks.track.mock.calls).toEqual([['parcel-carrier-ask-shown', undefined, undefined, 'several'], ['parcel-carrier-ask-pick', undefined, 'first', 'several']]);
    settleCarrierPick('p1', 'brt');
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-carrier-ask-answered', 'success', 'first', 'several');
  });

  it('counts apart what it asks while the first check still runs, and again once that found nobody', async () => {
    const { rerender } = ask(several, { early: true });
    await userEvent.click(button('BRT'));
    settleCarrierPick('p1', 'brt');
    rerender(<CarrierQuestion question={several} parcelId="p1" trackingNumber="12345678" onAsk={vi.fn()} onInput={vi.fn()} />);
    expect(mocks.track.mock.calls).toEqual([
      ['parcel-carrier-ask-shown', undefined, undefined, 'early-several'], ['parcel-carrier-ask-pick', undefined, 'first', 'early-several'],
      ['parcel-carrier-ask-answered', 'success', 'first', 'early-several'], ['parcel-carrier-ask-shown', undefined, undefined, 'several'],
    ]);
  });

  it('lists the companies of a name they share, and asks the one chosen', async () => {
    const { onAsk } = ask();
    await userEvent.click(button('DPD'));
    const sheet = await screen.findByRole('dialog');
    expect(onAsk).not.toHaveBeenCalled();
    await userEvent.click(within(sheet).getByRole('option', { name: /^DPD Poland/ }));
    expect(onAsk).toHaveBeenCalledExactlyOnceWith('dpd-pl');
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-carrier-ask-pick', undefined, 'second', 'several');
    settleCarrierPick('p1', 'dpd-de');
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-carrier-ask-answered', 'error', 'second', 'several');
  });

  it('takes any other carrier from the picker, the reader’s own first', async () => {
    const { onAsk } = ask(several, { used: ['swiss-post'] });
    await userEvent.click(button('Another carrier'));
    const sheet = await screen.findByRole('dialog');
    await userEvent.click(within(sheet).getAllByRole('option', { name: /^Swiss Post/ })[0]);
    expect(onAsk).toHaveBeenCalledExactlyOnceWith('swiss-post');
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-carrier-ask-pick', undefined, 'other', 'several');
  });

  it('opens the field of a carrier that needs one, or that finds the number only with its input', async () => {
    const { onAsk, onInput } = ask({ kind: 'several', choices: [{ carriers: ['mondial-relay'] }, { carriers: ['j-and-t-cn'] }] }, { inputFor: 'j-and-t-cn' });
    await userEvent.click(button('Mondial Relay'));
    expect(onInput).toHaveBeenLastCalledWith('mondial-relay');
    await userEvent.click(button('J&T Express China'));
    expect(onInput).toHaveBeenLastCalledWith('j-and-t-cn');
    expect(onAsk).not.toHaveBeenCalled();
  });

  it('opens the form of a carrier that shows a parcel only with its house number', async () => {
    const { onAsk, onInput } = ask({ kind: 'several', choices: [{ carriers: ['trans-o-flex'] }] }, { trackingNumber: '9000000001' });
    await userEvent.click(button('trans-o-flex'));
    expect(onInput).toHaveBeenCalledExactlyOnceWith('trans-o-flex');
    expect(onAsk).not.toHaveBeenCalled();
  });

  it('has one button when no carrier’s numbers look like it', async () => {
    const { onAsk } = ask({ kind: 'none', choices: [] }, { note: 'Check the number.' });
    expect(screen.getByText('Check the number.')).toBeVisible();
    expect(screen.getAllByRole('button').map(({ textContent }) => textContent)).toEqual(['Choose the carrier']);
    expect(button('Choose the carrier')).toHaveClass('button--primary');
    await userEvent.click(button('Choose the carrier'));
    const sheet = await screen.findByRole('dialog');
    await userEvent.type(within(sheet).getByRole('combobox'), 'swiss post');
    await userEvent.click(within(sheet).getAllByRole('option', { name: /^Swiss Post/ })[0]);
    expect(onAsk).toHaveBeenCalledExactlyOnceWith('swiss-post');
    expect(mocks.track).toHaveBeenLastCalledWith('parcel-carrier-ask-pick', undefined, 'other', 'none');
  });

  it('shows why a carrier could not be asked, until the next tap', async () => {
    const onAsk = vi.fn().mockRejectedValueOnce(new Error('No connection.')).mockResolvedValue(undefined);
    ask(several, { onAsk });
    await userEvent.click(button('BRT'));
    expect(await screen.findByRole('alert')).toHaveTextContent('No connection.');
    await userEvent.click(button('BRT'));
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });
});
