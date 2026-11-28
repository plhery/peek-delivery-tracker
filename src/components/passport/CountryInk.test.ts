import { describe, expect, it } from 'vitest';
import { countriesRoom } from './CountryInk';

const left = (index: number, drop: number) => ({ index, drop, x: -1.5, y: 0 });
const up = (index: number, drop: number) => ({ index, drop, x: 0, y: -1.5 });

describe('countriesRoom', () => {
  it('grows from the rows held before when a country landing at the end opens a row, and the stamp above gives way', () => {
    expect(countriesRoom([2], 3, 2)).toEqual({ grownFrom: 1, nudges: [up(0, 0)] });
    expect(countriesRoom([3], 4, 2)).toEqual({ grownFrom: null, nudges: [left(2, 0), up(1, 0)] });
  });

  it('grows only when a country sorting mid-grid adds a row, and gives way around where it sorts', () => {
    // Four kept in two rows of two; a fifth sorting second opens a third row at the end.
    expect(countriesRoom([1], 5, 2)).toEqual({ grownFrom: 2, nudges: [left(0, 0)] });
    // Three kept in two rows; a fourth sorting second fills the last row, so the page keeps its height.
    expect(countriesRoom([1], 4, 2)).toEqual({ grownFrom: null, nudges: [left(0, 0)] });
    expect(countriesRoom([2], 5, 3)).toEqual({ grownFrom: null, nudges: [left(1, 0)] });
  });

  it('gives way around each of the first two wherever they sort, never around a stamp that is landing too', () => {
    expect(countriesRoom([1, 5], 7, 3)).toEqual({ grownFrom: 2, nudges: [left(0, 0), left(4, 1), up(2, 1)] });
    expect(countriesRoom([2, 3], 4, 2)).toEqual({ grownFrom: 1, nudges: [up(0, 0), up(1, 1)] });
    expect(countriesRoom([0, 4, 6], 7, 2)).toEqual({ grownFrom: 2, nudges: [up(2, 1)] });
  });

  it('does not grow for the first countries, which have no row to grow from', () => {
    expect(countriesRoom([0, 1], 2, 2)).toEqual({ grownFrom: null, nudges: [] });
  });
});
