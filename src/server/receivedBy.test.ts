import { describe, expect, it } from 'vitest';
import { withEventPlaces } from './eventPlaces';
import { withReceivedBy } from './receivedBy';

const read = (signed_by: unknown) => withReceivedBy({ id: 'parcel', carrier_data: { signed_by, weight_kg: 1 } }).carrier_data;

describe('withReceivedBy', () => {
  it('keeps the person or place a carrier names, as it wrote it', () => {
    for (const words of ['A. EXAMPLE', 'E***E', 'Nolan Example', 'Yes Example', 'Neighbour Example', '门卫', 'Front desk', 'Self - A. Example', 'Signature: A. Example']) {
      expect(read(words)).toEqual({ signed_by: words, weight_kg: 1 });
    }
  });

  it('leaves out words that name nobody', () => {
    for (const words of ['Signature not required', 'SIGNATURE NOT REQ', 'Signature release on file', 'No signature required', 'DRIVER RELEASE',
      'On file', 'Delivered.', 'N/A', 'xxx', '****', '-', ' ']) {
      expect(read(words)).toEqual({ weight_kg: 1 });
    }
  });

  it('says the recipient took it where the words say only that', () => {
    for (const words of ['Self', 'RECIPIENT', 'Individual recipient', '本人', '收件人本人']) {
      expect(read(words)).toEqual({ signed_by_recipient: true, weight_kg: 1 });
    }
  });

  it('leaves any other row as it is', () => {
    const row = { id: 'parcel', carrier_data: { signed_by: null } };
    expect(withReceivedBy(row)).toBe(row);
    expect(withReceivedBy({ id: 'parcel' })).toEqual({ id: 'parcel' });
  });

  it('is what the owner\'s page is served', () => {
    const served = withEventPlaces({ id: 'parcel', carrier: 'fedex', carrier_data: { signed_by: 'Signature not required', receiver_address: 'Springfield, US' },
      tracking_events: [] });
    expect(served.carrier_data).toEqual({ receiver_address: 'Springfield, US' });
  });
});
