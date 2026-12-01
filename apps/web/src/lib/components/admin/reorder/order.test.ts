import { describe, expect, it } from 'vitest';
import { reconcile } from './order';

describe('reconcile', () => {
  it('preserves preferred order with fresh data, additions and removals', () => {
    const old = [
      { id: 'b', name: 'old' },
      { id: 'a', name: 'old' },
      { id: 'removed', name: '' },
    ];
    const incoming = [
      { id: 'a', name: 'new A' },
      { id: 'b', name: 'new B' },
      { id: 'c', name: 'new C' },
    ];
    expect(reconcile(old, incoming)).toEqual([
      incoming[1],
      incoming[0],
      incoming[2],
    ]);
    expect(reconcile([...old].reverse(), incoming)).toEqual([
      incoming[0],
      incoming[1],
      incoming[2],
    ]);
  });
  it('handles empty, single and fifty elements without duplicates', () => {
    expect(reconcile([], [])).toEqual([]);
    expect(reconcile([], [{ id: 'one' }])).toEqual([{ id: 'one' }]);
    const items = Array.from({ length: 50 }, (_, i) => ({ id: String(i) }));
    expect(reconcile([...items].reverse(), items)).toEqual(
      [...items].reverse(),
    );
  });
});
