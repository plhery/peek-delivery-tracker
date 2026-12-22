import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AddParcelSheet } from '../AddParcelSheet';
import { keepShopWait, readShopLink } from '../../lib/shopWaitsApi';
import { NO_CARRIER_STYLE, shopPlatformBrand } from '../../lib/carrierBrand';
import { findShopWaitCard, ShopWaitCards } from './ShopWaitCards';
import { ShopWaitPage } from './ShopWaitPage';
import { demoShopWait } from './useShopWaits';
import fr from '../../../shared/locales/fr.json';
import { I18nProvider } from '../../i18n';

vi.mock('../../lib/carrierDetection', () => ({ lookupCarrier: vi.fn(async () => ({ trackingNumber: '', carrier: 'unknown', asked: [] })) }));
vi.mock('../../lib/shopWaitsApi', () => ({ readShopLink: vi.fn(), keepShopWait: vi.fn(), SHOP_WAITS_CHANGED: 'peek:shop-waits' }));
afterEach(() => { vi.resetAllMocks(); });

// A made-up order key.
const LINK = 'https://hm.delivery-status.com/pl/?orderNo=9900000000001&s=0000aaaa1111bbbb2222cccc3333dddd';
const auth = { userId: 'test-user', getAccessToken: async () => 'test-token' };
const notYet = { links: 1, parcels: [], unresolved: [{ platform: 'parcellab' as const, platform_name: 'parcelLab', shop_name: 'H&M', reason: 'not_found' as const, waitable: true }] };

describe('a shop link in Add', () => {
  it('says the shop hasn\'t shipped and waits for it, named as the reader wrote', async () => {
    vi.mocked(readShopLink).mockResolvedValue(notYet);
    vi.mocked(keepShopWait).mockResolvedValue({ shop_waits: [] });
    const onClose = vi.fn();
    const onWaitKept = vi.fn();
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={auth} onAdd={vi.fn()} onClose={onClose} onWaitKept={onWaitKept} initialTrackingInput={LINK} />);
    expect(await screen.findByText('H&M hasn’t named a parcel on this page yet: it hasn’t shipped.')).toBeInTheDocument();
    expect(screen.getByText(/Peek checks every few hours for 14 days/)).toBeInTheDocument();
    expect(screen.queryByText(/couldn’t find a tracking number/)).not.toBeInTheDocument();
    await user.type(screen.getByPlaceholderText('Coffee beans, new shoes…'), 'Coat');
    await user.click(screen.getByRole('button', { name: 'Wait for H&M' }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(keepShopWait).toHaveBeenCalledWith(LINK, 'Coat', auth);
    expect(onWaitKept).toHaveBeenCalledExactlyOnceWith({ shop_waits: [] });
    expect(readShopLink).toHaveBeenCalledTimes(1);
  });

  it('asks a visitor to sign in to wait', async () => {
    vi.mocked(readShopLink).mockResolvedValue(notYet);
    render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput={LINK} />);
    expect(await screen.findByText(/Sign in, and Peek waits for it/)).toBeInTheDocument();
    expect(readShopLink).toHaveBeenCalledWith(LINK, undefined, expect.anything());
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeDisabled();
  });

  it('fills in the number and carrier the shop\'s platform names', async () => {
    vi.mocked(readShopLink).mockResolvedValue({ links: 1, parcels: [{ tracking_number: '00340000000000000001', carrier: 'dhl', confidence: 'high' }], unresolved: [] });
    render(<AddParcelSheet apiAuth={auth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput={LINK} />);
    await waitFor(() => expect(screen.getByRole('textbox', { name: /tracking number/i })).toHaveValue('00340000000000000001'));
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeInTheDocument();
  });

  it('adds a number typed in place of the shop\'s to its own carrier', async () => {
    vi.mocked(readShopLink).mockResolvedValue({ links: 1, parcels: [{ tracking_number: '00340000000000000001', carrier: 'dhl', confidence: 'high' }], unresolved: [] });
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<AddParcelSheet apiAuth={auth} onAdd={onAdd} onClose={vi.fn()} initialTrackingInput={LINK} />);
    const field = screen.getByRole('textbox', { name: /tracking number/i });
    await waitFor(() => expect(field).toHaveValue('00340000000000000001'));
    await user.clear(field);
    await user.click(field);
    await user.paste('1Z999AA10123456784');
    await user.click(screen.getByRole('button', { name: /^add parcel$/i }));
    await waitFor(() => expect(onAdd).toHaveBeenCalled());
    expect(onAdd.mock.calls[0][0]).toMatchObject({ trackingNumber: '1Z999AA10123456784', carrier: 'ups' });
  });

  it('fills in the Share tracking link an Amazon short link leads to, which the carrier tracks by', async () => {
    // A made-up share token.
    const token = '0f1e2d3c-4b5a-4968-8776-a5b4c3d2e1f0';
    const shared = `https://www.amazon.com/progress-tracker/package/share/?unauthenticated=1&vt=SHARED_PACKAGE_TRACKING&shareToken=${token}`;
    vi.mocked(readShopLink).mockResolvedValue({ links: 1, parcels: [{ tracking_number: token, carrier: 'amazon-order', confidence: 'high', tracking_url: shared }], unresolved: [] });
    render(<AddParcelSheet apiAuth={auth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput="https://a.co/d/0aB1cD2e" />);
    await waitFor(() => expect(screen.getByRole('textbox', { name: /tracking number/i })).toHaveValue(shared));
    expect(readShopLink).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /^add parcel$/i })).toBeInTheDocument();
  });

  it('says plainly when the page can\'t be read', async () => {
    vi.mocked(readShopLink).mockResolvedValue({ links: 1, parcels: [], unresolved: [{ ...notYet.unresolved[0], reason: 'unsupported', waitable: false }] });
    render(<AddParcelSheet apiAuth={auth} onAdd={vi.fn()} onClose={vi.fn()} initialTrackingInput={LINK} />);
    expect(await screen.findByText(/can’t read this shop’s tracking page/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Wait for H&M' })).not.toBeInTheDocument();
  });
});

describe('a wait in the list', () => {
  it('stands as a parcel\'s card in its platform\'s colours, and opens its page', async () => {
    const onOpen = vi.fn();
    const wait = demoShopWait(new Date(2026, 10, 26, 12).getTime());
    render(<ShopWaitCards waits={[wait]} onOpen={onOpen} />);
    const card = screen.getByRole('button', { name: 'Wool coat — Waiting for H&M to ship' });
    expect(card).toHaveClass('parcel-card');
    expect(within(card).getByText('parcelLab')).toBeInTheDocument();
    const colours = shopPlatformBrand('parcellab').style as Record<string, string>;
    expect(colours['--carrier-brand-light']).toBeTruthy();
    expect(colours['--carrier-brand-light']).not.toBe((NO_CARRIER_STYLE as Record<string, string>)['--carrier-brand-light']);
    expect(card.closest<HTMLElement>('[data-shop-wait]')!.style.getPropertyValue('--carrier-brand-light')).toBe(colours['--carrier-brand-light']);
    // Until when Peek asks, and stopping, are the page's.
    expect(screen.queryByText(/^Peek checks every few hours until /)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Stop waiting' })).not.toBeInTheDocument();
    await userEvent.click(card);
    expect(onOpen).toHaveBeenCalledExactlyOnceWith(wait, card);
    expect(findShopWaitCard(wait.id)).toBe(card);
  });

  it('names the demo’s wait in the reader’s language, as the demo’s parcels, and an account’s as kept', () => {
    const { unmount } = render(<I18nProvider initialLocale="fr" initialMessages={fr}>
      <ShopWaitCards waits={[demoShopWait()]} onOpen={vi.fn()} />
    </I18nProvider>);
    expect(screen.getByText('Manteau en laine')).toBeInTheDocument();
    unmount();
    render(<ShopWaitCards waits={[{ ...demoShopWait(), id: 'kept' }]} onOpen={vi.fn()} />);
    expect(screen.getByText('Wool coat')).toBeInTheDocument();
  });

  it('is named after its shop, then its platform, where the reader gave it no name', () => {
    const wait = { ...demoShopWait(), id: 'kept', label: '' };
    const { unmount } = render(<ShopWaitCards waits={[wait]} onOpen={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'H&M — Waiting for H&M to ship' })).toBeInTheDocument();
    unmount();
    render(<ShopWaitCards waits={[{ ...wait, shop_name: null }]} onOpen={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'parcelLab — Waiting for the shop to ship' })).toBeInTheDocument();
  });

  it('says plainly when 14 days passed without a parcel', () => {
    const wait = { ...demoShopWait(), expired_at: new Date().toISOString(), shop_name: null };
    render(<ShopWaitCards waits={[wait]} onOpen={vi.fn()} />);
    expect(screen.getByText('The shop named no parcel in 14 days')).toBeInTheDocument();
  });
});

describe('a wait\'s page', () => {
  it('says who is waited for and until when Peek asks, and stops the wait', async () => {
    const onRemove = vi.fn();
    const onClose = vi.fn();
    const wait = demoShopWait(new Date(2026, 10, 26, 12).getTime());
    const user = userEvent.setup();
    render(<ShopWaitPage wait={wait} origin={null} onClose={onClose} onRemove={onRemove} />);
    const page = screen.getByRole('dialog', { name: 'Wool coat' });
    expect(within(page).getByRole('heading', { level: 1, name: 'Wool coat' })).toBeInTheDocument();
    expect(within(page).getByText('parcelLab')).toBeInTheDocument();
    expect(within(page).getByText('From H&M')).toBeInTheDocument();
    expect(within(page).getByText('Waiting for H&M to ship')).toBeInTheDocument();
    expect(within(page).getByText(/^Peek checks every few hours until .*9 Dec/)).toBeInTheDocument();
    // The shop's link stays on the server: the page shows none.
    expect(within(page).queryByRole('link')).not.toBeInTheDocument();
    await user.click(within(page).getAllByRole('button', { name: 'Stop waiting' })[0]);
    await user.click(within(page).getAllByRole('button', { name: 'Stop waiting' })[1]);
    expect(onRemove).toHaveBeenCalledTimes(2);
    await user.click(within(page).getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });

  it('says Peek stopped checking once 14 days passed, and offers to remove it', () => {
    const wait = { ...demoShopWait(), id: 'kept', expired_at: new Date().toISOString(), shop_name: null };
    render(<ShopWaitPage wait={wait} origin={null} onClose={vi.fn()} onRemove={vi.fn()} />);
    const page = screen.getByRole('dialog', { name: 'Wool coat' });
    expect(within(page).getByText('The shop named no parcel in 14 days')).toBeInTheDocument();
    expect(within(page).getByText('Peek stopped checking. Add the tracking number when the shop sends it.')).toBeInTheDocument();
    expect(within(page).queryByText(/^From /)).not.toBeInTheDocument();
    expect(within(page).getAllByRole('button', { name: 'Remove' })).toHaveLength(2);
    expect(within(page).queryByRole('button', { name: 'Stop waiting' })).not.toBeInTheDocument();
  });
});
