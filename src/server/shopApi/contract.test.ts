import { describe, expect, it } from 'vitest';
import contract from '../../../contracts/shop-api.json';
import { STAGE_META } from '../../lib/stages';
import { shopCarriers } from './carriers';
import { balanceOf } from './balance';
import { sampleParcel } from './testParcels';
import { MOST_PARCELS_A_CALL } from './settings';

const { schemas } = contract.components;

describe('the API\'s description', () => {
  it('gives every field of a parcel, in the order the answers do', () => {
    expect(Object.keys(schemas.Parcel.properties)).toEqual(Object.keys(sampleParcel(new Date())));
    expect(Object.keys(schemas.Parcel.example)).toEqual(Object.keys(schemas.Parcel.properties));
    expect(Object.keys(schemas.Scan.properties)).toEqual(Object.keys(sampleParcel(new Date()).scans[0]!));
  });

  it('lists the statuses, a carrier\'s fields and a balance\'s', () => {
    expect([...schemas.Status.enum].sort()).toEqual(Object.keys(STAGE_META).sort());
    expect(Object.keys(schemas.Carrier.properties)).toEqual(Object.keys(shopCarriers()[0]!));
    expect(Object.keys(schemas.Balance.properties)).toEqual(Object.keys(balanceOf([], new Date())));
    expect(contract.paths['/parcels'].post.requestBody.content['application/json'].schema.oneOf[1]!.maxItems).toBe(MOST_PARCELS_A_CALL);
  });
});

describe('the carriers the API reads', () => {
  const carriers = new Map(shopCarriers().map((carrier) => [carrier.id, carrier]));
  it('says what each wants, and leaves out those it cannot read', () => {
    expect(carriers.get('gls-ch')).toMatchObject({ send: [{ field: 'postcode', required: true }], limited: false });
    expect(carriers.get('dpd')).toMatchObject({ send: [{ field: 'postcode', required: false }] });
    expect(carriers.get('fedex')?.limited).toBe(true);
    for (const id of ['amazon-order', 'temu-order', 'shipup', 'unknown']) expect(carriers.has(id), id).toBe(false);
  });
});
