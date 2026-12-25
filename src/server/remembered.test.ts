import { expect, it, vi } from 'vitest';
import { remembered } from './remembered';

it('reads each combination of texts once', () => {
  const read = vi.fn((...texts: (string | null)[]) => texts.map((text) => (text === null ? 'none' : `"${text}"`)).join('+'));
  const kept = remembered(read);
  const asked: (string | null)[][] = [['a', 'b'], ['ab', ''], ['', 'ab'], ['a', null], [null, 'a'], [null, ''], ['', null], ['a']];
  const first = asked.map((texts) => kept(...texts));
  expect(first).toEqual(['"a"+"b"', '"ab"+""', '""+"ab"', '"a"+none', 'none+"a"', 'none+""', '""+none', '"a"']);
  expect(asked.map((texts) => kept(...texts))).toEqual(first);
  expect(read).toHaveBeenCalledTimes(asked.length);
});

it('remembers an answer of nothing', () => {
  const read = vi.fn<(text: string) => string | undefined>(() => undefined);
  const kept = remembered(read);
  expect([kept('a'), kept('a')]).toEqual([undefined, undefined]);
  expect(read).toHaveBeenCalledOnce();
});

it('forgets the oldest answer once it holds its number of them', () => {
  const read = vi.fn((text: string) => text.toUpperCase());
  const kept = remembered(read, 2);
  for (const text of ['a', 'b', 'c', 'b', 'c']) expect(kept(text)).toBe(text.toUpperCase());
  expect(read).toHaveBeenCalledTimes(3);
  expect(kept('a')).toBe('A');
  expect(read).toHaveBeenCalledTimes(4);
});
