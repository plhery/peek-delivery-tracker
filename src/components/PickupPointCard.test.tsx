import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ApiPickupHours } from '../generated/apiContract';
import { resetReturningShown } from '../lib/returningShown';
import { PickupPointCard } from './PickupPointCard';

const tracked = vi.hoisted(() => vi.fn());
vi.mock('../lib/analytics', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/analytics')>(), trackAction: tracked }));

const point = { name: 'Example Kiosk', address: '1 Example Street', query: 'Example Kiosk, 1 Example Street' };
const hours: ApiPickupHours = { time_zone: 'Europe/Paris', days: [
  { date: '2026-10-09', open: [{ from: '09:00', to: '19:00' }] }, { date: '2026-10-10', open: [{ from: '10:00', to: '12:00' }] },
] };
const counts = () => tracked.mock.calls.filter(([action]) => action === 'parcel-pickup-hours-shown').length;

beforeEach(() => { resetReturningShown(); tracked.mockClear(); vi.useFakeTimers({ now: Date.parse('2026-10-09T16:58:30Z') }); });
afterEach(() => vi.useRealTimers());

it('says when the point is open, keeps it true while the page is open, and counts it once', () => {
  render(<PickupPointCard parcel={{ id: 'waits', pickupHours: hours }} point={point} />);
  expect(screen.getByText('Open today until 19:00')).toBeVisible();
  act(() => { vi.advanceTimersByTime(120_000); });
  expect(screen.getByText('Closed now, opens tomorrow at 10:00')).toBeVisible();
  expect(counts()).toBe(1);
});

it('says and counts nothing where the carrier tells no hours', () => {
  render(<PickupPointCard parcel={{ id: 'waits' }} point={point} />);
  expect(screen.getByRole('region', { name: 'Pickup point' })).not.toHaveTextContent(/open|closed/iu);
  expect(counts()).toBe(0);
});
