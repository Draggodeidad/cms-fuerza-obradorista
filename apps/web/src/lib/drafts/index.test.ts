// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { draftKey, readDraft, saveDraft, watchDraft } from './index';

beforeEach(() => {
  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key) {
      return data.get(key) ?? null;
    },
    key(index) {
      return [...data.keys()][index] ?? null;
    },
    removeItem(key) {
      data.delete(key);
    },
    setItem(key, value) {
      data.set(key, value);
    },
  };
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: storage,
  });
});
afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
describe('drafts', () => {
  it('separa usuario y recurso sin colisiones', () => {
    expect(draftKey('a:b', 'c')).not.toBe(draftKey('a', 'b:c'));
    saveDraft('a', 'post', { content: 'uno' });
    expect(readDraft('b', 'post')).toBeNull();
    expect(readDraft('a', 'other')).toBeNull();
    expect(readDraft('a', 'post')).toEqual({ content: 'uno' });
  });
  it('descarta el respaldo al caducar', () => {
    vi.useFakeTimers();
    saveDraft('a', 'post', { content: 'uno' }, 100);
    vi.advanceTimersByTime(100);
    expect(readDraft('a', 'post')).toBeNull();
  });
  it('informa la cuota sin lanzar', () => {
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('', 'QuotaExceededError');
    });
    expect(saveDraft('a', 'post', { content: 'uno' })).toBe('quota');
  });
  it('excluye claves sensibles del respaldo', () => {
    saveDraft('a', 'post', {
      title: 'Nota',
      password: 'privado',
      apiToken: 'privado',
    });
    expect(readDraft('a', 'post')).toEqual({ title: 'Nota' });
    expect(window.localStorage.getItem(draftKey('a', 'post'))).not.toContain(
      'privado',
    );
  });
  it('avisa de cambios de otra pestaña solo para la clave', () => {
    const callback = vi.fn();
    const stop = watchDraft('a', 'post', callback);
    window.dispatchEvent(
      new StorageEvent('storage', { key: draftKey('a', 'other') }),
    );
    window.dispatchEvent(
      new StorageEvent('storage', { key: draftKey('a', 'post') }),
    );
    expect(callback).toHaveBeenCalledTimes(1);
    stop();
  });
});
