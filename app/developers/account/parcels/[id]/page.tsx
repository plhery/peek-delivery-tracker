import type { Metadata } from 'next';
import { ParcelPage } from '../../../../../src/developers/account/ParcelPage';

export const metadata: Metadata = { title: 'Parcel' };

export default async function ShopParcelPage({ params }: PageProps<'/developers/account/parcels/[id]'>) {
  const { id } = await params;
  return <ParcelPage key={id} id={id} />;
}
