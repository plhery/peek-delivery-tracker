import { act } from '@testing-library/react';
import { vi } from 'vitest';

/**
 * Lets the code a test held back arrive, then waits for every import still on its way. A page asks for code of its own
 * accord (the catalog, the sample, screens once idle). One still loading when the next test queues its `vi.doMock` can
 * take up that mock, and the next test's own imports then go ahead before the mock is in place, so they get the real
 * module. Call it at the end of each test that holds code back.
 */
export async function settleImports(arrive: () => void): Promise<void> {
  await act(async () => {
    arrive();
    await vi.dynamicImportSettled();
  });
}
