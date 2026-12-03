import { describe, expect, it, vi } from 'vitest';
import { savePublishMissing, takePublishMissing } from './publish-handoff';

describe('publish handoff', () => {
  it('consumes the requirements once and isolates notes', () => {
    savePublishMissing('one', [{ field: 'title' }]);
    expect(takePublishMissing('two')).toEqual([]);
    expect(takePublishMissing('one')).toEqual([{ field: 'title' }]);
    expect(takePublishMissing('one')).toEqual([]);
  });
  it('ignores corrupt data and unavailable storage', () => {
    sessionStorage.setItem('fo:publish-missing:one', '{');
    expect(takePublishMissing('one')).toEqual([]);
    const spy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error();
      });
    expect(() => savePublishMissing('one', [])).not.toThrow();
    spy.mockRestore();
  });
});
