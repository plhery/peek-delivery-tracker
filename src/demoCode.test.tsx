import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { useAuth } from './auth/AuthContext';
import { settleImports } from './test/settleImports';

/** The sample parcels arrive when the test lets them, after the account's screens. */
const mocks = vi.hoisted(() => ({ auth: {} as Partial<ReturnType<typeof useAuth>>, asked: 0, bring: () => undefined as void }));
vi.mock('./auth/AuthContext', () => ({ useAuth: () => mocks.auth }));
const WAIT = { timeout: 10_000 };

beforeEach(() => {
  vi.resetModules();
  mocks.asked = 0;
  vi.doMock('./App', async () => {
    const { useParcels } = await import('./store/ParcelsContext');
    return { default: function Deliveries() {
      const { mode, parcels } = useParcels();
      return <p>{parcels.length ? `The ${mode}’s deliveries` : 'No deliveries yet'}</p>;
    } };
  });
  const arrival = new Promise<void>((resolve) => { mocks.bring = resolve; });
  vi.doMock('./store/demoRepo', async (original) => {
    mocks.asked += 1;
    await arrival;
    return original();
  });
  mocks.auth = { status: 'loading', user: null };
  history.replaceState(null, '', '/demo');
});
afterEach(async () => {
  await settleImports(mocks.bring);
  vi.doUnmock('./store/demoRepo'); vi.doUnmock('./App');
  localStorage.clear(); sessionStorage.clear(); history.replaceState(null, '', '/');
}, 20_000);

describe('the demo’s deliveries', () => {
  it.each(['with accounts', 'without an API'])('wait for the sample parcels, which the screens ask for, on a site %s', async (site) => {
    const { ApiApplication } = await import('./ApiApplication');
    const { DemoApplication } = await import('./ClientApplication');
    const { accountCode } = await import('./accountCode');
    await accountCode.load();
    expect(mocks.asked).toBe(0);
    render(site === 'with accounts' ? <ApiApplication demoRoute /> : <DemoApplication demoRoute />);
    await waitFor(() => expect(mocks.asked).toBe(1), WAIT);
    expect(screen.getByRole('status')).toHaveTextContent('Opening your parcels…');
    await act(async () => { mocks.bring(); });
    expect(await screen.findByText('The demo’s deliveries', {}, WAIT)).toBeVisible();
  }, 30_000);
});
