import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PLAIN_SITE } from '../lib/site';
import { SiteProvider } from '../SiteContext';
import { DonateLink } from './DonateLink';

const at = vi.hoisted(() => ({ path: '/' }));
vi.mock('next/navigation', async (original) => ({ ...await original<typeof import('next/navigation')>(), usePathname: () => at.path }));

describe('the link to donate', () => {
  afterEach(() => { at.path = '/'; });
  const show = (author: boolean) => render(<SiteProvider site={{ ...PLAIN_SITE, author }}><DonateLink spot="landing" /></SiteProvider>);

  it('stands on the landing at `/` and at a language’s address, and not at `/home`, which the apps open', () => {
    for (const [path, shown] of [['/', true], ['/de', true], ['/home', false]] as const) {
      at.path = path;
      const view = show(true);
      expect(screen.queryAllByRole('link', { name: 'Donate' }), path).toHaveLength(shown ? 1 : 0);
      view.unmount();
    }
  });

  it('is on no site that doesn’t name its author', () => {
    show(false);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
