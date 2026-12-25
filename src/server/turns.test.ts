import { expect, it } from 'vitest';
import { keptInTurns, mappedInTurns } from './turns';

const hold = (ms: number) => {
  const until = performance.now() + ms;
  while (performance.now() < until);
};

it('lets other work through between the items of a long loop, and answers as one go would', async () => {
  let read = 0;
  let others = 0;
  const other = () => {
    if (read > 0 && read < 8) others += 1;
    if (read < 8) setImmediate(other);
  };
  setImmediate(other);
  const answer = await mappedInTurns([1, 2, 3, 4, 5, 6, 7, 8], (item) => {
    hold(20);
    read += 1;
    return item * 2;
  });
  expect(answer).toEqual([2, 4, 6, 8, 10, 12, 14, 16]);
  expect(others).toBeGreaterThanOrEqual(5);
});

it('keeps the items asked for, in order', async () => {
  expect(await keptInTurns([5, 2, 8, 1], (item) => item > 1)).toEqual([5, 2, 8]);
});
