import type { Metadata } from 'next';
import { Parcels } from '../../../../src/developers/account/Parcels';

export const metadata: Metadata = { title: 'Parcels' };

export default function ShopParcelsPage() {
  return <Parcels />;
}
