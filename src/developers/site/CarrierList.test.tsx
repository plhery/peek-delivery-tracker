import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { carrierBrand, contrast } from '../../brand';
import { CarrierList } from './CarrierList';
import { packedCarriers } from './packedCarriers';

const packed = packedCarriers([
  { id: 'gls-de', name: 'GLS', color: '#172b85', send: [{ field: 'postcode', required: true }], limited: false },
  { id: 'fedex', name: 'FedEx', color: '#4d148c', send: [], limited: true },
  ...Array.from({ length: 300 }, (_, index) => ({ id: `carrier-${index}`, name: `Carrier ${index}`, color: '#123456', send: [], limited: false })),
]);
const names = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent);
const shown = () => render(<CarrierList packed={packed} count="300" icon={null} />);

describe('the list of carriers', () => {
  it('draws the first ones, then more, then all', () => {
    shown();
    expect(names()).toHaveLength(40);
    expect(names().slice(0, 2)).toEqual(['GLS', 'FedEx']);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(names()).toHaveLength(200);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(names()).toHaveLength(302);
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
  });

  it("takes the first trucks' liveries one by one, and only the rows after them from the file of them all", () => {
    const { container } = shown();
    const files = () => [...container.querySelectorAll('tbody use')].map((use) => use.getAttribute('href')!).filter((href) => href.startsWith('/liveries/')).map((href) => href.split('/').at(-1)!);
    expect(files()).toHaveLength(40);
    expect(files().slice(0, 2)).toEqual(['gls.svg#livery-gls', 'fedex.svg#livery-fedex']);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(files().map((file) => file.startsWith('all.svg'))).toEqual(Array.from({ length: 200 }, (_, index) => index >= 40));
  });

  it("writes a name in its carrier's colour, or darker where that is too pale to read", () => {
    render(<CarrierList count="2" icon={null} packed={packedCarriers([
      { id: 'dark-carrier', name: 'Dark Carrier', color: '#123456', send: [], limited: false }, { id: 'pale-carrier', name: 'Pale Carrier', color: '#ffd200', send: [], limited: false },
    ])} />);
    const colour = (name: string) => screen.getByText(name).style.getPropertyValue('--carrier-brand-light');
    expect(colour('Dark Carrier')).toBe(carrierBrand('#123456')['brand-light']);
    expect(contrast(carrierBrand('#ffd200')['brand-light'], '#ffffff')).toBeLessThan(4.5);
    expect(contrast(colour('Pale Carrier'), '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });

  it('searches them all, and says how many it found', () => {
    shown();
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    const search = screen.getByRole('searchbox', { name: 'Search carriers' });
    fireEvent.change(search, { target: { value: 'carrier 299' } });
    expect(names()).toEqual(['Carrier 299']);
    expect(status).toHaveTextContent('1 carrier');
    fireEvent.change(search, { target: { value: 'nobody' } });
    expect(names()).toEqual([]);
    expect(screen.getByText('No carrier by that name.')).toBeVisible();
    expect(status).toHaveTextContent('0 carriers');
    fireEvent.change(search, { target: { value: '' } });
    expect(names()).toHaveLength(40);
  });

  it('keeps to those a shop has to know something of', () => {
    shown();
    fireEvent.click(screen.getByRole('button', { name: 'Needs a postcode' }));
    expect(names()).toEqual(['GLS']);
    expect(screen.getByText('Number and postcode')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Not always' }));
    expect(names()).toEqual(['FedEx']);
    expect(screen.getByRole('button', { name: 'Not always' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(names()).toHaveLength(40);
  });
});
