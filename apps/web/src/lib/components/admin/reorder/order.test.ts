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
  it('restores the previous order after a failed save using the latest data', () => {
    const previous = [
      { id: 'a', name: 'old A' },
      { id: 'b', name: 'old B' },
      { id: 'removed', name: 'old' },
    ];
    const latest = [
      { id: 'b', name: 'new B' },
      { id: 'a', name: 'new A' },
      { id: 'new', name: 'new' },
    ];
    expect(reconcile(previous, latest)).toEqual([
      latest[1],
      latest[0],
      latest[2],
    ]);
  });

  it('reconciles additions and removals during a drag without including the shadow or duplicates', () => {
    const dragged = [
      { id: 'b' },
      { id: 'shadow' },
      { id: 'a' },
      { id: 'removed' },
    ];
    const latest = [{ id: 'a' }, { id: 'b' }, { id: 'new' }, { id: 'new' }];
    const result = reconcile(dragged, latest);
    expect(result.map((item) => item.id)).toEqual(['b', 'a', 'new']);
    expect(new Set(result.map((item) => item.id)).size).toBe(result.length);
  });
});
