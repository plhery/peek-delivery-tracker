'use client';

import { Overview } from './Overview';
import { SetUp } from './SetUp';
import { useShop } from './shared';

/** What the account's own address opens: the set-up until the shop has a live key, its overview from then on. */
export function Home() {
  return useShop().setUp.on ? <SetUp /> : <Overview />;
}
