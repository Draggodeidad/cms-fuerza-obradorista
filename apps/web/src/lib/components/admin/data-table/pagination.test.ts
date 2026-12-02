import { describe, expect, it } from 'vitest';
import { normalizePagination } from './pagination';

describe('normalizePagination', () => {
  it.each([
    [null, 1, 20],
    ['0', 1, 20],
    ['-1', 1, 20],
    ['1e3', 1, 20],
    [' 1 ', 1, 20],
    ['0007', 7, 7],
    ['50', 50, 50],
    ['51', 51, 20],
    ['9007199254740992', 1, 20],
  ])('normaliza %s', (value, page, pageSize) => {
    const params = new URLSearchParams();
    if (value !== null) {
      params.set('page', value);
      params.set('pageSize', value);
    }
    expect(normalizePagination(params)).toEqual({ page, pageSize });
  });
});
