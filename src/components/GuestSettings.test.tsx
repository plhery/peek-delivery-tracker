import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n';
import * as analytics from '../lib/analytics';
import { APPEARANCE_STORAGE_KEY } from '../lib/appearance';
import { DEVICE_POSTCODE_STORAGE_KEY } from '../lib/devicePostcode';
import { MARK_NEW_UPDATES_STORAGE_KEY } from '../lib/newUpdate';
import { SHOW_PEEK_AI_STORAGE_KEY } from '../lib/peekAi';
import { PLAIN_SITE } from '../lib/site';
import { SWIPE_ACTION_STORAGE_KEY } from '../lib/swipeAction';
import { SiteProvider } from '../SiteContext';
import { GuestSettings } from './GuestSettings';

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('GuestSettings', () => {
  it('keeps a visitor’s appearance, units, new-update mark and Peek AI in this browser, without asking the server', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    render(<SiteProvider site={{ ...PLAIN_SITE, peekAi: true }}><I18nProvider initialLocale="en"><GuestSettings /></I18nProvider></SiteProvider>);
    const trigger = screen.getByRole('button', { name: 'Settings' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await user.click(trigger);
    const sheet = screen.getByRole('dialog', { name: 'Settings' });
    expect(within(sheet).getByText('Kept in this browser only.')).toBeInTheDocument();
    // No language here: the page's own footer holds it.
    expect(within(sheet).queryByRole('combobox', { name: 'Language' })).not.toBeInTheDocument();

    await user.click(within(sheet).getByRole('button', { name: /Dark/ }));
    expect(window.localStorage.getItem(APPEARANCE_STORAGE_KEY)).toBe('dark');
    await user.selectOptions(within(sheet).getByRole('combobox', { name: 'Time format' }), '24');
    expect(window.localStorage.getItem('deliveryTrackerClock')).toBe('24');
    await user.selectOptions(within(sheet).getByRole('combobox', { name: 'Distance' }), 'mi');
    expect(window.localStorage.getItem('deliveryTrackerDistanceUnit')).toBe('mi');
    const weight = within(sheet).getByRole('combobox', { name: 'Weight' });
    // Miles leave weights as they were, which the browser decides here.
    expect(weight).toHaveValue('auto');
    await user.selectOptions(weight, 'lb');
    expect(window.localStorage.getItem('deliveryTrackerWeightUnit')).toBe('lb');
    const mark = within(sheet).getByRole('switch', { name: 'Dot on updated parcels' });
    expect(mark).not.toBeChecked();
    await user.click(mark);
    expect(mark).toBeChecked();
    expect(window.localStorage.getItem(MARK_NEW_UPDATES_STORAGE_KEY)).toBe('on');
    const peekAi = within(sheet).getByRole('switch', { name: 'Peek AI' });
    expect(peekAi).toBeChecked();
    expect(peekAi).toHaveAccessibleDescription('When Peek has a strong hint, it says when it thinks a parcel will come.');
    await user.click(peekAi);
    expect(peekAi).not.toBeChecked();
    expect(window.localStorage.getItem(SHOW_PEEK_AI_STORAGE_KEY)).toBe('off');
    // Usage statistics have no switch: the dot and Peek AI are the only ones.
    expect(within(sheet).getAllByRole('switch')).toEqual([mark, peekAi]);
    expect(within(sheet).queryByText(/usage statistics/i)).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();

    await user.click(within(sheet).getByRole('button', { name: 'Close' }));
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('chooses what a card swiped left does, as an account’s Settings do, and counts it', async () => {
    const counted = vi.spyOn(analytics, 'trackAction');
    const user = userEvent.setup();
    render(<I18nProvider initialLocale="en"><GuestSettings /></I18nProvider>);
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    const swipe = within(screen.getByRole('dialog', { name: 'Settings' })).getByRole('combobox', { name: 'Swipe left on a card' });
    expect(swipe).toHaveValue('archive');
    const swipeCounts = () => counted.mock.calls.map(([action]) => action).filter((action) => action.startsWith('swipe-action'));
    expect(swipeCounts()).toEqual(['swipe-action-shown']);
    await user.selectOptions(swipe, 'delete');
    expect(swipe).toHaveValue('delete');
    expect(window.localStorage.getItem(SWIPE_ACTION_STORAGE_KEY)).toBe('delete');
    expect(swipeCounts()).toEqual(['swipe-action-shown', 'swipe-action-delete']);
  });

  it('shows no Peek AI switch on a server with no model', async () => {
    const user = userEvent.setup();
    render(<I18nProvider initialLocale="en"><GuestSettings /></I18nProvider>);
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    const sheet = screen.getByRole('dialog', { name: 'Settings' });
    expect(within(sheet).queryByRole('switch', { name: 'Peek AI' })).not.toBeInTheDocument();
    expect(within(sheet).getAllByRole('switch')).toEqual([within(sheet).getByRole('switch', { name: 'Dot on updated parcels' })]);
  });

  it('offers Import from shops, which the apps do, above the preferences where they import from a shop', async () => {
    const user = userEvent.setup();
    const site = { ...PLAIN_SITE, appStore: { id: '6761234567', providerToken: null }, shopImport: ['amazon'] } as const;
    render(<SiteProvider site={site}><I18nProvider initialLocale="en"><GuestSettings /></I18nProvider></SiteProvider>);
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    const sheet = screen.getByRole('dialog', { name: 'Settings' });
    const deliveries = within(sheet).getByRole('region', { name: 'Deliveries' });
    await user.click(within(deliveries).getByRole('button', { name: /Import from shops/ }));
    expect(within(deliveries).getAllByRole('link').map((link) => link.textContent)).toEqual(['iPhone app', 'Mac app']);
    expect(deliveries.compareDocumentPosition(within(sheet).getByRole('region', { name: 'Preferences' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('leaves Import from shops out where the site has no app', async () => {
    const user = userEvent.setup();
    render(<SiteProvider site={{ ...PLAIN_SITE, shopImport: ['amazon'] }}><I18nProvider initialLocale="en"><GuestSettings /></I18nProvider></SiteProvider>);
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(within(screen.getByRole('dialog', { name: 'Settings' })).queryByRole('region', { name: 'Deliveries' })).not.toBeInTheDocument();
  });

  it('offers the language on a page whose footer has none, a parcel\'s', async () => {
    const user = userEvent.setup();
    render(<I18nProvider initialLocale="en"><GuestSettings language /></I18nProvider>);
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.selectOptions(within(screen.getByRole('dialog')).getByRole('combobox', { name: 'Language' }), 'fr');
    expect(await screen.findByRole('dialog', { name: 'Réglages' })).toBeVisible();
  });

  it('keeps the delivery postcode a guest gives in this browser', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    render(<I18nProvider initialLocale="en"><GuestSettings /></I18nProvider>);
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    const sheet = screen.getByRole('dialog', { name: 'Settings' });
    // The row comes with the code that reads postcodes, fetched as Settings open.
    const field = await within(sheet).findByRole('textbox', { name: 'Delivery postcode' });
    await user.selectOptions(within(sheet).getByRole('combobox', { name: 'Delivery country' }), 'CH');
    await user.type(field, '8001');
    await user.click(within(sheet).getByRole('button', { name: 'Save' }));
    expect(JSON.parse(window.localStorage.getItem(DEVICE_POSTCODE_STORAGE_KEY)!)).toEqual({ postcode: '8001', country: 'CH' });
    expect(fetch).not.toHaveBeenCalled();
  });
});
