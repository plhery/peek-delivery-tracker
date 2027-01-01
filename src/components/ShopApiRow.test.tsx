import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiAuth } from '../lib/apiClient';
import { SiteProvider } from '../SiteContext';
import { PEEK_SITE } from '../test/site';
import { ShopApiRow } from './ShopApiRow';

const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: mocks.track }));

const request = vi.fn<(path: string) => Promise<Response>>();
const auth = (userId: string): ApiAuth => ({ userId, getAccessToken: async () => 'token' });
const settings = (userId: string, shopApi?: boolean) => render(<SiteProvider site={{ ...PEEK_SITE, shopApi }}><ShopApiRow apiAuth={auth(userId)} /></SiteProvider>);
const answered = () => waitFor(() => expect(request).toHaveBeenCalled()).then(() => new Promise((resolve) => setTimeout(resolve, 20)));

beforeEach(() => {
  mocks.track.mockReset();
  request.mockReset();
  vi.stubGlobal('fetch', request);
});
afterEach(() => vi.unstubAllGlobals());

describe('Settings’ way to the tracking API', () => {
  it('leads a shop to its pages, with what it has left', async () => {
    request.mockImplementation(async () => Response.json({ allowed: true, shop: { left: 1412 } }));
    const first = settings('shop', true);
    expect(first.container).toBeEmptyDOMElement();
    const link = await screen.findByRole('link', { name: /Tracker API/ });
    expect(screen.getByRole('region', { name: 'For your shop' })).toContainElement(link);
    expect(link).toHaveAttribute('href', '/developers/account');
    expect(link).toHaveTextContent('1,412 left');
    expect(request.mock.calls.map(([path]) => path)).toEqual(['/api/developers']);
    link.addEventListener('click', (event) => event.preventDefault());
    await userEvent.click(link);
    expect(mocks.track.mock.calls).toEqual([['shop-api-shown'], ['shop-api-open']]);

    // Settings opened again have the row at once, until the answer corrects it.
    first.unmount();
    request.mockImplementation(async () => Response.json({ allowed: true, shop: { left: 1411 } }));
    settings('shop', true);
    expect(screen.getByRole('link', { name: /1,412 left/ })).toBeVisible();
    expect(await screen.findByRole('link', { name: /1,411 left/ })).toBeVisible();
  });

  it('isn’t there for an account without a shop, nor when the API gives no answer', async () => {
    request.mockImplementation(async () => Response.json({ allowed: false, shop: null }));
    const first = settings('reader', true);
    await answered();
    expect(first.container).toBeEmptyDOMElement();
    first.unmount();
    request.mockReset();
    request.mockRejectedValue(new TypeError('Failed to fetch'));
    const second = settings('reader', true);
    await answered();
    expect(second.container).toBeEmptyDOMElement();
    expect(mocks.track).not.toHaveBeenCalled();
  });

  it('asks nothing on a site that doesn’t run the API', async () => {
    const { container } = settings('shop-elsewhere');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(container).toBeEmptyDOMElement();
    expect(request).not.toHaveBeenCalled();
  });
});
