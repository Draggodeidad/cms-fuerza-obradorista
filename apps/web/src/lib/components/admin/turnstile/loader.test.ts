import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadTurnstile } from './loader';

describe('loadTurnstile', () => {
  afterEach(() => {
    vi.useRealTimers();
    delete window.turnstile;
    document.head
      .querySelectorAll('script[src*="challenges.cloudflare.com"]')
      .forEach((script) => script.remove());
  });

  it('shares a load and retries after timeout with the stale script removed', async () => {
    vi.useFakeTimers();
    const first = loadTurnstile();
    expect(loadTurnstile()).toBe(first);
    const failure = expect(first).rejects.toThrow('Turnstile unavailable');
    await vi.advanceTimersByTimeAsync(15000);
    await failure;
    expect(
      document.head.querySelector('script[src*="challenges.cloudflare.com"]'),
    ).toBeNull();
    const retry = loadTurnstile();
    window.turnstile = {
      render: () => 'id',
      reset: () => {},
      remove: () => {},
    };
    document.head
      .querySelector('script[src*="challenges.cloudflare.com"]')
      ?.dispatchEvent(new Event('load'));
    await expect(retry).resolves.toBe(window.turnstile);
  });
});
