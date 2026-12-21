import { describe, expect, it } from 'vitest';
import { privateValues, redactedScans, VIEWER_DELIVERY_DESCRIPTION, viewerLocation, viewerScan, viewerStatusText } from './privateDetails';

describe('a scan as a viewer reads it', () => {
  const scan = (stage: string, description: string, location: string | null = 'Example Town') => ({ stage, description, location, place: { name: 'x' } });
  const values = privateValues({ signed_by: 'A. Example', receiver_name: 'Ann Example', receiver_address: '12 Example Street', pickup_code: '48', other: 'Sorted' });

  it('takes the recipient details of the carrier data, three characters or more', () => {
    expect(values).toEqual(['a. example', 'ann example', '12 example street']);
    expect(privateValues(null)).toEqual([]);
  });

  it('takes the street of an address, not the town a viewer reads', () => {
    const street = (address: string) => privateValues({ receiver_address: address });
    expect(street('12 Example Street\nFlat 3\nM1 1AE Manchester')).toEqual(['12 example street', 'flat 3']);
    expect(street('12 Example Street, M1 1AE Manchester')).toEqual(['12 example street']);
    for (const town of ['Manchester', 'M1 1AE', '28001 Madrid', 'Madrid, ES', 'Springfield, IL 62701', 'São Paulo - SP', 'Lyon, France']) {
      expect(street(town)).toEqual([]);
    }
    // A street named after a town, and a line nobody can place.
    for (const line of ['London Road', 'Calle Madrid 5', 'Example Street']) expect(street(line)).toEqual([line.toLowerCase()]);
    expect(viewerScan(scan('in_transit', 'Sorted', 'Manchester'), street('12 Example Street\nManchester'))?.location).toBe('Manchester');
    expect(viewerScan(scan('in_transit', 'Sorted', '12 Example Street'), street('12 Example Street\nManchester'))?.location).toBeNull();
  });

  it('reads every delivery as a delivery, and leaves out any other scan that names the recipient or a code', () => {
    expect(viewerScan(scan('delivered', 'DELIVERED TO RECEPTION'))).toEqual(scan('delivered', VIEWER_DELIVERY_DESCRIPTION));
    const delivered = scan('delivered', VIEWER_DELIVERY_DESCRIPTION);
    expect(viewerScan(delivered)).toBe(delivered);
    expect(viewerScan(scan('out_for_delivery', 'Out for delivery, PIN: 4711'))).toBeNull();
    expect(viewerScan(scan('available_for_pickup', 'Ready, Abholcode 123456'))).toBeNull();
    expect(viewerScan(scan('failed_attempt', 'ANN EXAMPLE not at home'), values)).toBeNull();
    const sorted = scan('in_transit', 'Sorted');
    expect(viewerScan(sorted, values)).toBe(sorted);
  });

  it('replaces a delivery\'s words without the common scan they were, which a reader of another language reads instead', () => {
    const template = { id: 'delivered_mailbox', language: 'de' };
    const reworded = viewerScan({ ...scan('delivered', 'Paket wurde hinterlegt in: Briefkasten'), template });
    expect(reworded).toStrictEqual(scan('delivered', VIEWER_DELIVERY_DESCRIPTION));
    const sorted = { ...scan('in_transit', 'Sorted'), template: { id: 'arrived_facility', language: 'en' } };
    expect(viewerScan(sorted)).toBe(sorted);
    expect(redactedScans([{ ...scan('ready_for_pickup', 'Bereit, Abholcode 123456'), template }], () => 'Ready')[0]).not.toHaveProperty('template');
  });

  it('leaves out a place that names a door or the recipient\'s address, with its point', () => {
    expect(viewerScan(scan('in_transit', 'Sorted', 'House number 4, Example Street')))
      .toEqual({ stage: 'in_transit', description: 'Sorted', location: null, place: null });
    expect(viewerScan(scan('delivered', 'Delivered', '12 Example Street, Example Town'), values))
      .toEqual({ stage: 'delivered', description: 'Delivered', location: null, place: null });
    expect(viewerScan({ stage: 'in_transit', description: 'Sorted', location: 'Door no 3' })).toEqual({ stage: 'in_transit', description: 'Sorted', location: null });
  });

  it('names the town of a delivery, without the postcode of its street', () => {
    const point = { latitude: 53.5, longitude: -2.3, precision: 'city', country: 'GB', name: 'Manchester' };
    const delivery = (location: string, place: unknown = point) => viewerScan({ stage: 'delivered', description: 'Delivered', location, place });
    // The postcode alone: the town and its own point, not the postcode's.
    for (const location of ['M1 1AE', 'M1 1AE, GB']) {
      expect(delivery(location)).toMatchObject({ location: 'Manchester, GB', place: { precision: 'city', country: 'GB', name: 'Manchester' } });
      expect(delivery(location)?.place).not.toEqual(point);
    }
    // A town beside it stays, with its point.
    expect(delivery('Example Town, ZZ9 9ZZ')).toEqual({ stage: 'delivered', description: 'Delivered', location: 'Example Town', place: point });
    expect(delivery('Example Post Office [ZZ9 9ZZ]')?.location).toBe('Example Post Office');
    // One nobody can place names nothing.
    expect(delivery('ZZ9 9ZZ', null)).toMatchObject({ location: null, place: null });
  });

  it('reads another country\'s postcode only where the scan is in that country', () => {
    const located = (location: string, country: string) => viewerScan({ stage: 'in_transit', description: 'Sorted', location,
      place: { latitude: 1, longitude: 1, precision: 'city', country, name: 'Example Town' } })?.location;
    expect(located('Example Town, 9999 ZZ', 'NL')).toBe('Example Town');
    expect(located('Example Town, 9999-999', 'PT')).toBe('Example Town');
    expect(located('Example Town, XX 99999-9999', 'US')).toBe('Example Town, XX 99999');
    // A Swiss canton, and a postcode that is a whole town's.
    expect(located('Example Town 9999 ZH', 'CH')).toBe('Example Town 9999 ZH');
    expect(located('99999 Example Town', 'DE')).toBe('99999 Example Town');
  });

  it('gives an alert the place alone, as a viewer reads it', () => {
    expect(viewerLocation('Example Town, ZZ9 9ZZ')).toBe('Example Town');
    expect(viewerLocation('Example Town')).toBe('Example Town');
    expect(viewerLocation('12 Example Street, Example Town', values)).toBeNull();
  });

  it('keeps a scan it would leave out in words of its stage, without its place, for an assistant', () => {
    const words = (stage: string) => `Stage ${stage}`;
    const scans = [scan('in_transit', 'Sorted'), scan('ready_for_pickup', 'Ready, Abholcode 123456'), scan('delivered', 'Delivered to Ann Example')];
    expect(redactedScans(scans, words, values)).toEqual([
      scans[0],
      { stage: 'ready_for_pickup', description: 'Stage ready_for_pickup', location: null, place: null },
      scan('delivered', VIEWER_DELIVERY_DESCRIPTION),
    ]);
  });

  it('reads no status line for a delivered parcel, nor one that names the recipient', () => {
    expect(viewerStatusText('Delivered to reception', 'delivered')).toBeNull();
    expect(viewerStatusText('Out for delivery to Ann Example', 'out_for_delivery', values)).toBeNull();
    expect(viewerStatusText('In transit', 'in_transit', values)).toBe('In transit');
    expect(viewerStatusText(null, 'in_transit')).toBeNull();
  });
});
