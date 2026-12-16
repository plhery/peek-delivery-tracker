import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Site } from '../lib/site';
import { SiteProvider } from '../SiteContext';
import { servingGuides } from '../test/guidePages';
import { PEEK_SITE } from '../test/site';
import { AddParcelSheet } from './AddParcelSheet';

vi.mock('../lib/analytics', async (original) => ({ ...await original<typeof import('../lib/analytics')>(), trackAction: vi.fn() }));
afterEach(() => vi.clearAllMocks());

const SITE: Site = { ...PEEK_SITE, emailImport: true, assistants: true };
const wrapper = ({ children }: { children: ReactNode }) => servingGuides({ children: <SiteProvider site={SITE}>{children}</SiteProvider> });
const apiAuth = { userId: 'test-user', getAccessToken: async () => 'test-token' };
const order = { id: '57000000-0000-4000-a000-000000000001', label: 'Shoes from the shop', note: null, created_at: '2026-12-05T10:00:00Z' };

describe('Add’s other ways under its button', () => {
  it('opens Emails’ page from under Add parcel', async () => {
    const onWay = vi.fn();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} onWay={onWay} />, { wrapper });
    const title = screen.getByText('or let Peek add them');
    expect(screen.getByRole('button', { name: /^add parcel$/i }).compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Emails' }));
    expect(onWay).toHaveBeenCalledWith('emails');
  });

  it('offers none where nothing opens them, or for an order’s number', () => {
    const { unmount } = render(<AddParcelSheet onAdd={vi.fn()} onClose={vi.fn()} />, { wrapper });
    expect(screen.queryByText('or let Peek add them')).not.toBeInTheDocument();
    unmount();
    render(<AddParcelSheet apiAuth={apiAuth} onAdd={vi.fn()} onClose={vi.fn()} onWay={vi.fn()} order={order} />, { wrapper });
    expect(screen.queryByText('or let Peek add them')).not.toBeInTheDocument();
  });
});
