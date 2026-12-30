import { describe, expect, it } from 'vitest';
import { paginateArray, toPaged } from './paging';

describe('toPaged', () => {
  it('reads a Spring PageImpl (verified shape of /api/products and stock movements)', () => {
    const springPage = {
      content: ['a', 'b'],
      number: 1,
      size: 2,
      totalElements: 5,
      totalPages: 3,
      first: false,
      last: false,
      numberOfElements: 2,
      empty: false,
    };
    const paged = toPaged(springPage);
    expect(paged).toEqual({
      content: ['a', 'b'],
      page: 1,
      size: 2,
      totalElements: 5,
      totalPages: 3,
      first: false,
      last: false,
    });
  });

  it('reads the PageResponse / metal-rate history shape and derives first/last', () => {
    const paged = toPaged({ content: [1, 2, 3], page: 2, size: 3, totalElements: 9, totalPages: 3 });
    expect(paged.page).toBe(2);
    expect(paged.first).toBe(false);
    expect(paged.last).toBe(true);
  });

  it('reads the VIA_DTO shape with nested page metadata', () => {
    const paged = toPaged({
      content: ['x'],
      page: { number: 0, size: 20, totalElements: 1, totalPages: 1 },
    });
    expect(paged).toMatchObject({
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
      first: true,
      last: true,
    });
  });

  it('wraps a plain array as a single page', () => {
    expect(toPaged(['a'])).toMatchObject({ content: ['a'], page: 0, totalPages: 1, first: true, last: true });
    expect(toPaged([])).toMatchObject({ totalPages: 0, totalElements: 0 });
  });

  it('handles null/undefined', () => {
    expect(toPaged(null).content).toEqual([]);
  });
});

describe('paginateArray', () => {
  it('slices the requested page and clamps out-of-range pages', () => {
    const items = [1, 2, 3, 4, 5];
    expect(paginateArray(items, 1, 2).content).toEqual([3, 4]);
    expect(paginateArray(items, 9, 2)).toMatchObject({ content: [5], page: 2, last: true });
  });
});
