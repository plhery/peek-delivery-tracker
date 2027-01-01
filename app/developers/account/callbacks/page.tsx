import type { Metadata } from 'next';
import { Callbacks } from '../../../../src/developers/account/Callbacks';

export const metadata: Metadata = { title: 'Callbacks' };

export default function ShopCallbacksPage() {
  return <Callbacks />;
}
