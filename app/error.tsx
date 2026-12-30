'use client';

import { ErrorScreen } from '../src/EveryPage';

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  return <ErrorScreen error={error} />;
}
