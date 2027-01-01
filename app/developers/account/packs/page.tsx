import type { Metadata } from 'next';
import { Packs } from '../../../../src/developers/account/Packs';

export const metadata: Metadata = { title: 'Packs' };

export default function ShopPacksPage() {
  return <Packs />;
}
