import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import en from '../../../shared/locales/en.json';
import { SHOP_JOURNEY } from './journey';
import { Twice } from './Twice';

// The map has its own tests: here it says which scan it was given.
vi.mock('../../peek/landing/JourneyMap', () => ({ default: ({ scan }: { scan: number }) => <p>scan {scan}</p> }));
vi.mock('../../lib/inView', () => ({ useNear: () => true, useLive: () => true }));

describe('the same parcel twice', () => {
  it('moves the card, its map and the call together, and says where the parcel is', async () => {
    const { container } = render(<Twice steps={SHOP_JOURNEY} calls={SHOP_JOURNEY.map(({ call }) => <p key={call.timestamp}>{call.data.scan.text}</p>)} mark={null} brand={{}} head={null} words={en} />);
    const calls = () => [...container.querySelectorAll<HTMLElement>('.dev-twice__call > div')].filter((call) => !call.hidden).map((call) => call.textContent);
    expect(calls()).toEqual(['Out for delivery']);
    expect(await screen.findByText('scan 2')).toBeInTheDocument();
    expect(container.querySelector('.dev-twice__switch [role="status"]')).toBeEmptyDOMElement();
    for (const [scan, step] of SHOP_JOURNEY.entries()) {
      fireEvent.click(screen.getByRole('button', { name: step.label }));
      expect(screen.getByRole('button', { name: step.label })).toHaveAttribute('aria-pressed', 'true');
      expect(calls()).toEqual([step.call.data.scan.text]);
      expect(screen.getByText(`scan ${scan}`)).toBeInTheDocument();
      expect(screen.getByRole('img', { name: `The parcel as Peek shows it: ${step.title}. ${step.detail}.` })).toBeInTheDocument();
      expect(container.querySelector('.dev-twice__switch [role="status"]')).toHaveTextContent(`${step.title}. ${step.detail}.`);
    }
  });
});
