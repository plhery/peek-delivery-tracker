import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AddParcelSheet } from './AddParcelSheet';
import { lookupCarrier } from '../lib/carrierDetection';
import { carrierPicker, pickCarrier } from '../test/carrierPicker';
import { servingGuides } from '../test/guidePages';
import { PEEK_SITE } from '../test/site';
import { SiteProvider } from '../SiteContext';

vi.mock('../lib/carrierDetection', () => ({ lookupCarrier: vi.fn() }));
afterEach(() => { vi.resetAllMocks(); vi.unstubAllGlobals(); });
const apiAuth = { userId: 'test-user', getAccessToken: async () => 'test-token' };
/** The quiet line under the number that names the carrier and opens the picker. */
const carrierLine = (name: RegExp) => screen.getByRole('button', { name });

describe('automatic unknown-carrier lookup', () => {
  it.each([
    ['CE123436785FI', 'posti', 'Posti'],
    ['RA123436785IR', 'chronopost', 'Chronopost'],
  ] as const)('confirms postal fallback %s with the direct carrier before saving', async (trackingNumber, carrier, name) => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber, carrier, asked: [carrier] });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={trackingNumber} />, { wrapper: servingGuides });
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledWith(trackingNumber, apiAuth, expect.anything(), null));
    expect(await screen.findByRole('button', { name: new RegExp(`^${name} has this parcel`) })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber, carrier, carrierFrom: 'recognized' }));
  });

  it('preserves the postal fallback when no direct carrier recognizes it', async () => {
    const trackingNumber = 'CE123436785FI';
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber, carrier: 'intl-post', asked: ['posti', 'chronopost'] });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={trackingNumber} />, { wrapper: servingGuides });
    expect(await screen.findByText('not found yet · Peek keeps checking')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber, carrier: 'intl-post', carrierFrom: 'format' }));
  });

  it('files a printed PostLogistics reference under its carrier', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<AddParcelSheet onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="12347678-001" />, { wrapper: servingGuides });

    expect(screen.getByText('PostLogistics')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({
      trackingNumber: '12347678-001', carrier: 'postlogistics',
    }));
  });

  it.each(['12345677901234'])('saves %s without requiring a guessed carrier', async (number) => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    const button = screen.getByRole('button', { name: /^add parcel$/i });
    expect(button).toBeEnabled();
    // Without an account nothing is asked: automatic detection is simply the default.
    expect(carrierLine(/^Detect automatically Change$/)).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: '17TRACK' })).not.toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Ship24' })).not.toBeInTheDocument();
    await user.click(button);
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: number, carrier: 'unknown', carrierFrom: 'none' }));
  });

  it('detects the YunExpress YT family directly instead of leaving it unknown', async () => {
    // REPORTED REAL cross-border shipment; YunExpress is now a universal-fallback carrier.
    // Source: https://www.reddit.com/r/AirReps/comments/1vfhh53/please_help_yunexpress_alibaba_tracking_stuck_on/
    const number = 'YT2621200705470145';
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    const button = screen.getByRole('button', { name: /^add parcel$/i });
    expect(button).toBeEnabled();
    expect(screen.getByText('YunExpress')).toBeInTheDocument();
    await user.click(button);
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: number, carrier: 'yunexpress' }));
  });
});

describe('GLS carrier lookup', () => {
  it('detects the carrier, requires a postcode, and saves a Swiss postcode unchanged', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: '123456589018', carrier: 'gls-de' });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="123456589018" />, { wrapper: servingGuides });
    const button = screen.getByRole('button', { name: /^add parcel$/i });
    const postcode = await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    expect(carrierLine(/^GLS has this parcel/)).toBeInTheDocument();
    expect(button).toBeDisabled();
    await user.type(postcode, '8000');
    expect(button).toBeEnabled();
    await user.click(button);
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'gls-de', dpdPostcode: '8000', carrierFrom: 'recognized' }));
  });

  it('starts from the postcode a pasted link holds, and keeps the one typed over it', async () => {
    // Made-up numbers and postcodes in the shape of GLS Netherlands' links.
    const link = 'https://www.gls-info.nl/tracking?parcelNo=40718253649&zipCode=1234AB';
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={link}
      postcodes={[{ carrier: 'gls-nl', postcode: '1011 CD' }]} />, { wrapper: servingGuides });
    const postcode = await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    expect(postcode).toHaveValue('1234AB');
    expect(screen.queryByRole('button', { name: /1011 CD/ })).not.toBeInTheDocument();
    await user.clear(postcode);
    expect(postcode).toHaveValue('');
    await user.type(postcode, '2000 EF');
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: '40718253649', carrier: 'gls-nl', dpdPostcode: '2000 EF' }));
  });

  it('keeps the manual selection when an earlier lookup finishes', async () => {
    let finish!: (value: { trackingNumber: string; carrier: 'gls-de' }) => void;
    vi.mocked(lookupCarrier).mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const user = userEvent.setup();
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="123456589018" />, { wrapper: servingGuides });
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledOnce());
    await pickCarrier(user, carrierLine(/^Detect automatically/), 'UPS');
    finish({ trackingNumber: '123456589018', carrier: 'gls-de' });
    expect(await screen.findByText('GLS knows this number.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'ups', carrierFrom: 'reader' }));
  });

  it('allows the usual unknown-carrier flow when the lookup is unavailable', async () => {
    vi.mocked(lookupCarrier).mockRejectedValue(new Error('Unavailable'));
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="123456589018" />, { wrapper: servingGuides });
    expect(await screen.findByText('couldn’t check · Peek will retry after you add it')).toBeInTheDocument();
    expect(carrierLine(/^Detect automatically/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeEnabled();
  });
});

describe('DPD carrier lookup', () => {
  it('asks the server about a 14-digit number and keeps the DPD postcode optional', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: '06080000000002', carrier: 'dpd' });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="0608 0000 0000 02" />, { wrapper: servingGuides });
    // As typed: detection reads the spaces and dashes some carriers' numbers are told apart by.
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledWith('0608 0000 0000 02', apiAuth, expect.anything(), null));
    await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    expect(screen.getByText('DPD Switzerland')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: /^add parcel$/i });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'dpd', dpdPostcode: '' }));
  });

  it('asks once the number is settled, never on each keystroke', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: '06080000000002', carrier: 'dpd' });
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} />, { wrapper: servingGuides });
    const input = screen.getByRole('textbox', { name: /tracking number/i });
    await user.type(input, '06080000000002');
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(lookupCarrier).not.toHaveBeenCalled();
    // Leaving the field settles the number.
    await user.tab();
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledOnce());
    expect(lookupCarrier).toHaveBeenCalledWith('06080000000002', apiAuth, expect.anything(), null);
    expect(await screen.findByRole('button', { name: /^DPD Switzerland has this parcel/ })).toBeInTheDocument();
  });

  it('saves instead of asking when the field is left for the Add button', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} />, { wrapper: servingGuides });
    await user.type(screen.getByRole('textbox', { name: /tracking number/i }), '06080000000002');
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'unknown' }));
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(lookupCarrier).not.toHaveBeenCalled();
  });

  it('never holds the Add button while carriers are asked', async () => {
    vi.mocked(lookupCarrier).mockReturnValue(new Promise(() => undefined));
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="06080000000002" />, { wrapper: servingGuides });
    // The line names the carriers being asked while they answer.
    expect(await screen.findByText('Checking tracking services…')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: /^add parcel$/i });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'unknown' }));
  });

  it('asks the user to choose when several carriers know the number', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: '12345677601231', carrier: 'unknown', recognized: ['dpd', 'hermes-de'], asked: ['dpd', 'hermes-de'] });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="12345677601231" />, { wrapper: servingGuides });
    await user.click(await screen.findByRole('button', { name: 'Detect automatically DPD Switzerland and Hermes Germany know it Choose' }));
    const known = within(carrierPicker()).getByRole('group', { name: 'Know this number' });
    expect(within(known).getAllByRole('option').map((option) => option.textContent)).toEqual([
      expect.stringMatching(/^DPD Switzerland.*Knows this number$/),
      expect.stringMatching(/^Hermes Germany.*Knows this number$/),
    ]);
    // Automatic detection is still offered, but no longer recommended.
    expect(within(carrierPicker()).getByRole('option', { name: /^Detect automatically/ })).not.toHaveTextContent('Recommended');
    await user.click(within(known).getByRole('option', { name: 'Hermes Germany' }));
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'hermes-de', carrierFrom: 'reader' }));
  });

  it('points out the carrier that knows a number filed under a forwarder, without blocking it', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: '06080000000002', carrier: 'dpd' });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="06080000000002" />, { wrapper: servingGuides });
    await pickCarrier(user, carrierLine(/^(Detect automatically|DPD)/), 'Asendia');
    expect(await screen.findByText('DPD Switzerland knows this number.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Use DPD Switzerland' }));
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    // The check named it; the reader took it.
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'dpd', carrierFrom: 'recognized' }));
  });

  it('keeps a carrier picked while the check runs, and names the one that has the parcel', async () => {
    let finish!: (value: Awaited<ReturnType<typeof lookupCarrier>>) => void;
    vi.mocked(lookupCarrier).mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="06080000000002" />, { wrapper: servingGuides });
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledOnce());
    await pickCarrier(user, carrierLine(/^Detect automatically/), 'SEUR');
    finish({ trackingNumber: '06080000000002', carrier: 'dpd', asked: ['dpd', 'ciblex'] });
    expect(await screen.findByText('DPD Switzerland knows this number.')).toBeInTheDocument();
    expect(carrierLine(/^SEUR Chosen by you/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'seur', carrierFrom: 'reader' }));
  });

  it('says before adding that a carrier picked by hand issues no number like this one', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_path: string, init?: RequestInit) => Response.json({ refused: JSON.parse(String(init?.body)).carrier === 'nz-couriers' })));
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="12345677901234" />, { wrapper: servingGuides });
    await pickCarrier(user, carrierLine(/^Detect automatically/), 'New Zealand Couriers');
    expect(await screen.findByText('doesn’t issue numbers like this one')).toHaveClass('is-attention');
    await pickCarrier(user, carrierLine(/^New Zealand Couriers/), 'SEUR');
    expect(await screen.findByText('Chosen by you')).not.toHaveClass('is-attention');
    // A warning, not a refusal: the parcel can still be added.
    await pickCarrier(user, carrierLine(/^SEUR/), 'New Zealand Couriers');
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'nz-couriers' }));
  });

  it('keeps automatic detection when no carrier knows the number yet', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: '06080000000002', carrier: 'unknown', asked: ['dpd', 'ciblex'] });
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="06080000000002" />, { wrapper: servingGuides });
    expect(await screen.findByText('not found yet · Peek keeps checking')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeEnabled();
    await user.click(carrierLine(/^Detect automatically/));
    const auto = within(carrierPicker()).getByRole('option', { name: /^Detect automatically/ });
    expect(auto).toHaveAttribute('aria-selected', 'true');
    expect(auto).toHaveTextContent('Recommended Not found at DPD Switzerland and Ciblex yet. Peek will keep checking after you add it.');
  });

  it('tells a carrier that could not answer from one that said no', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: '06080000000002', carrier: 'unknown', asked: ['dpd', 'ciblex'], unanswered: ['dpd', 'ciblex'] });
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="06080000000002" />, { wrapper: servingGuides });
    expect(await screen.findByText('couldn’t check · Peek will retry after you add it')).toBeInTheDocument();
  });

  it.each([
    ['no_history', 'Not found by tracking services yet. Peek will keep checking after you add it.'],
    ['unavailable', 'No answer from tracking services. Peek will try again after you add it.'],
  ] as const)('names tracking services when they answered %s', async (outcome, description) => {
    vi.mocked(lookupCarrier).mockResolvedValue({
      trackingNumber: '06080000000002', carrier: 'unknown', asked: ['dpd', 'ciblex'], providers: [{ provider: 'Ship24', outcome }],
    });
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="06080000000002" />, { wrapper: servingGuides });
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledOnce());
    await user.click(await screen.findByRole('button', { name: /^Detect automatically (not found|couldn’t check)/ }));
    expect(within(carrierPicker()).getByRole('option', { name: /^Detect automatically/ })).toHaveTextContent(description);
  });

  it('keeps tracking history found to the number it was found for', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({
      trackingNumber: '06080000000002', carrier: 'unknown', asked: ['dpd'], providers: [{ provider: 'Ship24', outcome: 'history' }], trackingFound: true,
    });
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="06080000000002" />, { wrapper: servingGuides });
    const found = 'Tracking history found. Peek will confirm the carrier after saving.';
    expect(await screen.findByText(found)).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: /tracking number/i });
    await user.clear(input); await user.type(input, '1Z999AA10123456784');
    expect(screen.queryByText(found)).not.toBeInTheDocument();
  });

  it('checks tracking services even when no dedicated carrier fits', () => {
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="12347678" />, { wrapper: servingGuides });
    expect(carrierLine(/^Detect automatically Checking tracking services/)).toBeInTheDocument();
  });
});

describe('Amazon Logistics account-only tracking', () => {
  it.each(['FR3000000001', 'fr 3000-000001', 'Your parcel: FR3000000001', 'https://track.amazon.fr/tracking/FR3000000001'])(
    'explains account tracking and refuses %s', async (number) => {
      const onAdd = vi.fn();
      const user = userEvent.setup();
      render(<AddParcelSheet onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
      expect(screen.getByText('Amazon Logistics')).toBeInTheDocument();
      expect(screen.getByText('Peek can’t follow this number: Amazon shows its tracking only in your Amazon account.')).toBeInTheDocument();
      // Amazon's app shares the parcel as a link Peek follows without the account.
      expect(screen.getByText('In Amazon’s app, open the parcel’s tracking, tap Share tracking and pick Peek, or paste the link into Peek.')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Open my Amazon orders' }))
        .toHaveAttribute('href', 'https://www.amazon.fr/gp/your-account/order-history');
      // The guide's ways are these: the note links none.
      expect(screen.queryByRole('link', { name: /Amazon parcels can be tracked/ })).not.toBeInTheDocument();
      const button = screen.getByRole('button', { name: /^add parcel$/i });
      expect(button).toBeDisabled();
      await user.click(button);
      expect(onAdd).not.toHaveBeenCalled();
      expect(lookupCarrier).not.toHaveBeenCalled();
      expect(screen.queryByRole('button', { name: /change carrier/i })).not.toBeInTheDocument();
      const input = screen.getByRole('textbox', { name: /tracking number/i });
      await user.clear(input);
      await user.type(input, '1Z999AA10123456784');
      expect(button).toBeEnabled();
      expect(screen.queryByRole('link', { name: 'Open my Amazon orders' })).not.toBeInTheDocument();
    },
  );

  it('offers the apps, which import Amazon orders, where the site’s apps import from Amazon', () => {
    const wrapper = ({ children }: { children: ReactNode }) => servingGuides({ children: <SiteProvider site={{ ...PEEK_SITE, shopImport: ['amazon'] }}>{children}</SiteProvider> });
    render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="FR3000000001" />, { wrapper });
    expect(screen.getByText('Import from Amazon in the Peek app')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'iPhone app' })).toHaveAttribute('href', expect.stringContaining('ct=web-shop-import'));
  });
});

describe('public Amazon Shipping discovery', () => {
  it.each(['available', 'expired'] as const)('enables addition only after a matching %s result', async (amazonShippingStatus) => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: 'UK9999999980', carrier: 'amazon-shipping', amazonShippingStatus });
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput="uk 9999-999980" />, { wrapper: servingGuides });
    const button = screen.getByRole('button', { name: /^add parcel$/i });
    expect(button).toBeDisabled();
    // The account's note waits for Amazon's answer.
    expect(screen.queryByText(/Peek can’t follow this number/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Checking for public Amazon Shipping tracking/)).not.toBeInTheDocument();
    await waitFor(() => expect(button).toBeEnabled());
    expect(screen.getByText('Amazon Shipping')).toBeInTheDocument();
    expect(screen.queryByText(/Peek can’t follow this number/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Open my Amazon orders' })).not.toBeInTheDocument();
    expect(screen.getByText(amazonShippingStatus === 'available' ? /Public tracking is available/ : /Amazon no longer provides this parcel’s tracking history/)).toBeInTheDocument();
    await user.click(button);
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ carrier: 'amazon-shipping' }));
  });

  it('keeps retail parcels blocked after a negative response', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: 'DE9999999980', carrier: 'amazon-logistics', amazonShippingStatus: 'not-found' });
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="DE9999999980" />, { wrapper: servingGuides });
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.queryByText(/Checking for public/)).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Open my Amazon orders' })).toHaveAttribute('href', 'https://www.amazon.de/gp/your-account/order-history');
  });

  it('lets the user retry an unavailable check without enabling addition', async () => {
    vi.mocked(lookupCarrier).mockRejectedValueOnce(new Error('Network unavailable')).mockResolvedValueOnce({
      trackingNumber: 'TBA999999999980', carrier: 'amazon-shipping', amazonShippingStatus: 'available',
    });
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="TBA999999999980" />, { wrapper: servingGuides });
    await user.click(await screen.findByRole('button', { name: 'Check again' }));
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeDisabled();
    await waitFor(() => expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeEnabled());
  });

  it("asks Amazon's tracker nothing about a placeholder in Amazon's shape", async () => {
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="UK1234567890" />, { wrapper: servingGuides });
    expect(await screen.findByText(/doesn’t look like a real tracking number/)).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(lookupCarrier).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeDisabled();
  });

  it('ignores stale confirmation when the user changes the number', async () => {
    let finish!: (value: Awaited<ReturnType<typeof lookupCarrier>>) => void;
    vi.mocked(lookupCarrier).mockReturnValueOnce(new Promise((resolve) => { finish = resolve; })).mockResolvedValue({
      trackingNumber: 'BE9999999980', carrier: 'amazon-logistics', amazonShippingStatus: 'not-found',
    });
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="FR9999999980" />, { wrapper: servingGuides });
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledOnce());
    const input = screen.getByRole('textbox', { name: /tracking number/i });
    await user.clear(input); await user.type(input, 'BE9999999980');
    finish({ trackingNumber: 'FR9999999980', carrier: 'amazon-shipping', amazonShippingStatus: 'available' });
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeDisabled();
    expect(screen.getByText('Amazon Logistics')).toBeInTheDocument();
  });
});

describe('a carrier that may have the number', () => {
  // Eight digits are a Mondial Relay shipment number among others: Mondial Relay answers only with the delivery postcode.
  const number = '30517294';
  const suggesting: Awaited<ReturnType<typeof lookupCarrier>> = {
    trackingNumber: number, carrier: 'unknown', asked: [], inputSuggested: { carrier: 'mondial-relay', field: 'dpdPostcode' },
  };

  it('asks for its postcode, optional, and names the carrier only with it', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue(suggesting);
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    const postcode = await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    expect(postcode).not.toBeRequired();
    expect(screen.getByText('Mondial Relay may have this parcel. Add the delivery postcode to track it.')).toBeInTheDocument();
    // With its country, as for a carrier picked by hand.
    await user.selectOptions(screen.getByRole('combobox', { name: 'Delivery country' }), 'BE');
    await user.type(postcode, '1000');
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({
      trackingNumber: number, carrier: 'mondial-relay', dpdPostcode: '1000', dpdPostcodeCountry: 'BE',
    }));
  });

  it('adds the number as before without the postcode, and only offers one given before', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue(suggesting);
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={number}
      postcodes={[{ carrier: 'mondial-relay', postcode: '75001', country: 'FR' }]} />, { wrapper: servingGuides });
    expect(await screen.findByRole('textbox', { name: /^Delivery postcode/ })).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Use 75001' })).toBeInTheDocument();
    const add = screen.getByRole('button', { name: /^add parcel$/i });
    expect(add).toBeEnabled();
    await user.click(add);
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: number, carrier: 'unknown', dpdPostcode: undefined }));
    // A key press on the offer, which goes once used, stays with the field it filled.
    act(() => screen.getByRole('button', { name: 'Use 75001' }).focus());
    await user.keyboard('{Enter}');
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toHaveValue('75001');
    expect(screen.getByRole('textbox', { name: /^Delivery postcode/ })).toHaveFocus();
  });

  it('gives way to a carrier chosen by hand, and asks nothing without a suggestion', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue(suggesting);
    const user = userEvent.setup();
    const { unmount } = render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    await pickCarrier(user, carrierLine(/^Detect automatically/), 'UPS');
    expect(screen.queryByRole('textbox', { name: /^Delivery postcode/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/may have this parcel/)).not.toBeInTheDocument();
    unmount();

    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: number, carrier: 'unknown', asked: [] });
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    await waitFor(() => expect(lookupCarrier).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Peek looks it up after you add it')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /^Delivery postcode/ })).not.toBeInTheDocument();
  });

  it('is offered instead of a carrier chosen by hand that issues no number like this one', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue(suggesting);
    vi.stubGlobal('fetch', vi.fn(async (_path: string, init?: RequestInit) =>
      Response.json({ refused: JSON.parse(String(init?.body)).carrier === 'inpost' })));
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    await pickCarrier(user, carrierLine(/^Detect automatically/), 'InPost');
    expect(await screen.findByText('doesn’t issue numbers like this one')).toBeInTheDocument();
    expect(screen.getByText('Mondial Relay may have this parcel. Add the delivery postcode to track it.')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /^Delivery postcode/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Use Mondial Relay' }));
    // Mondial Relay picked: its postcode is required for this number.
    const postcode = await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    expect(postcode).toBeRequired();
    expect(screen.queryByText(/may have this parcel/)).not.toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Delivery country' }), 'PT');
    await user.type(postcode, '1000-001');
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({
      trackingNumber: number, carrier: 'mondial-relay', dpdPostcode: '1000-001', dpdPostcodeCountry: 'PT',
    }));
  });

  it('is not offered beside a carrier chosen by hand that may issue the number', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue(suggesting);
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ refused: false })));
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    await pickCarrier(user, carrierLine(/^Detect automatically/), 'Colisweb');
    expect(await screen.findByText('Chosen by you')).toBeInTheDocument();
    expect(screen.queryByText(/may have this parcel/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Use Mondial Relay' })).not.toBeInTheDocument();
  });
});

describe('a carrier that shows the number with the phone’s digits', () => {
  // JT and 13 digits fit J&T and J&T China; J&T China's tracker cannot confirm a number without the phone's digits.
  const number = 'JT0805136742918';

  it('offers its field, optional, when nobody knew the number, and names the carrier only with the digits', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: number, carrier: 'unknown', asked: ['j-and-t'] });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    const phone = await screen.findByRole('textbox', { name: /^Last 4 digits of the phone number/ });
    expect(phone).not.toBeRequired();
    expect(screen.getByText(/^J&T Express China shows its scans only with the last 4 digits/)).toBeInTheDocument();
    await user.type(phone, '0123');
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: number, carrier: 'j-and-t-cn', phoneDigits: '0123' }));
  });

  it('adds the number as before without the digits, and asks nothing once a carrier knows it', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: number, carrier: 'unknown', asked: ['j-and-t'] });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { unmount } = render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    await screen.findByRole('textbox', { name: /^Last 4 digits of the phone number/ });
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: number, carrier: 'unknown', phoneDigits: undefined }));
    unmount();

    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: number, carrier: 'j-and-t', asked: ['j-and-t'] });
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput={number} />, { wrapper: servingGuides });
    expect(await screen.findByRole('button', { name: /^J&T Express has this parcel/ })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /^Last 4 digits of the phone number/ })).not.toBeInTheDocument();
  });
});

describe('a carrier that shows the parcel only with its delivery postcode and house number', () => {
  // Made-up numbers: a barcode that ends in 49 and the postcode it is for, and a reference.
  const barcode = '123456789012345674910115';
  const link = (query: string) => `https://www.trans-o-flex.com/sendungsverfolgung/tracking?${query}`;

  it('offers the house number of a barcode nobody knew, and names the carrier only with it', async () => {
    vi.mocked(lookupCarrier).mockResolvedValue({ trackingNumber: barcode, carrier: 'unknown', asked: ['inpost'] });
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { unmount } = render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={barcode} />, { wrapper: servingGuides });
    const houseNumber = await screen.findByRole('textbox', { name: /^House number/ });
    expect(houseNumber).not.toBeRequired();
    // The barcode carries its postcode.
    expect(screen.queryByRole('textbox', { name: /^Delivery postcode/ })).not.toBeInTheDocument();
    await user.type(houseNumber, '12a');
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ trackingNumber: barcode, carrier: 'trans-o-flex', carrierFrom: 'format',
      deliveryAddress: { houseNumber: '12a' }, trackingUrl: undefined, dpdPostcode: undefined }));
    unmount();

    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={barcode} />, { wrapper: servingGuides });
    await screen.findByRole('textbox', { name: /^House number/ });
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenLastCalledWith(expect.objectContaining({ trackingNumber: barcode, carrier: 'unknown', trackingUrl: undefined, deliveryAddress: undefined }));
  });

  it('wants both or neither beside a shipper’s link that lacks them, and asks nothing beside one that carries both', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { unmount } = render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={link(`ref=${barcode}&type=barcode`)} />, { wrapper: servingGuides });
    expect(await screen.findByRole('textbox', { name: /^House number/ })).toBeInTheDocument();
    unmount();

    const reference = render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={link('ref=9000000001&type=ref&zip=1010')} />, { wrapper: servingGuides });
    const postcode = await screen.findByRole('textbox', { name: /^Delivery postcode/ });
    expect(postcode).toHaveValue('1010');
    const add = screen.getByRole('button', { name: /^add parcel$/i });
    await user.clear(postcode);
    await user.type(postcode, '1020');
    expect(add).toBeDisabled();
    await user.type(screen.getByRole('textbox', { name: /^House number/ }), '7/1');
    await user.click(add);
    expect(onAdd).toHaveBeenLastCalledWith(expect.objectContaining({ carrier: 'trans-o-flex', trackingUrl: undefined, deliveryAddress: { postcode: '1020', houseNumber: '7/1' } }));
    reference.unmount();

    const complete = link(`ref=${barcode}&type=barcode&zip=10115&streetno=12a`);
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={complete} />, { wrapper: servingGuides });
    expect(screen.queryByRole('textbox', { name: /^House number/ })).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenLastCalledWith(expect.objectContaining({ carrier: 'trans-o-flex', trackingUrl: complete, deliveryAddress: undefined }));
  });

  it('adds a link pasted later as it came, whatever address was typed before it', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={link('ref=9000000001&type=ref&zip=1010')} />, { wrapper: servingGuides });
    await user.type(await screen.findByRole('textbox', { name: /^House number/ }), '12');
    const complete = link('ref=9000000002&type=ref&zip=80331&streetno=5');
    fireEvent.change(screen.getByRole('textbox', { name: /^Tracking number/ }), { target: { value: complete } });
    expect(screen.queryByRole('textbox', { name: /^House number/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    expect(onAdd).toHaveBeenLastCalledWith(expect.objectContaining({ carrier: 'trans-o-flex', trackingUrl: complete, deliveryAddress: undefined }));
  });

  it('says what a house number looks like once a wrong one is left, and takes one emptied again for none', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    const lacking = link('ref=9000000001&type=ref&zip=1010');
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={lacking} />, { wrapper: servingGuides });
    const houseNumber = await screen.findByRole('textbox', { name: /^House number/ });
    await user.type(houseNumber, '12/2/14');
    expect(houseNumber).not.toHaveAttribute('aria-invalid');
    await user.tab();
    expect(houseNumber).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter the house number of the delivery address, such as 12 or 12a.');
    const add = screen.getByRole('button', { name: /^add parcel$/i });
    expect(add).toBeDisabled();
    // Nothing is said while it is typed again.
    await user.type(houseNumber, '-');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.clear(houseNumber);
    await user.click(add);
    expect(onAdd).toHaveBeenLastCalledWith(expect.objectContaining({ trackingUrl: lacking }));
  });
});
