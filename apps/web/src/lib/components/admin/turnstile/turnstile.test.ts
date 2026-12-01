import { cleanup, render, waitFor } from '@testing-library/svelte';
import { afterEach, expect, it, vi } from 'vitest';
import Turnstile from './turnstile.svelte';
import { loadTurnstile } from './loader';

vi.mock('./loader', () => ({ loadTurnstile: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it('monta dos widgets y elimina ambos al desmontar', async () => {
  const api = {
    render: vi.fn().mockReturnValueOnce('uno').mockReturnValueOnce('dos'),
    reset: vi.fn(),
    remove: vi.fn(),
  };
  vi.mocked(loadTurnstile).mockResolvedValue(api);
  const first = render(Turnstile, { siteKey: 'clave' });
  const second = render(Turnstile, { siteKey: 'clave' });
  await waitFor(() => expect(api.render).toHaveBeenCalledTimes(2));
  first.unmount();
  second.unmount();
  expect(api.remove).toHaveBeenCalledWith('uno');
  expect(api.remove).toHaveBeenCalledWith('dos');
});

it('no monta si se desmonta mientras carga', async () => {
  const api = {
    render: vi.fn().mockReturnValue('uno'),
    reset: vi.fn(),
    remove: vi.fn(),
  };
  let finish!: (value: typeof api) => void;
  vi.mocked(loadTurnstile).mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  const view = render(Turnstile, { siteKey: 'clave' });
  view.unmount();
  finish(api);
  await Promise.resolve();
  await Promise.resolve();
  expect(api.render).not.toHaveBeenCalled();
});

it('reinicia el widget entre operaciones', async () => {
  const api = {
    render: vi.fn().mockReturnValue('uno'),
    reset: vi.fn(),
    remove: vi.fn(),
  };
  vi.mocked(loadTurnstile).mockResolvedValue(api);
  const view = render(Turnstile, { siteKey: 'clave' });
  await waitFor(() => expect(api.render).toHaveBeenCalledOnce());
  view.component.reset();
  view.component.reset();
  expect(api.reset).toHaveBeenCalledTimes(2);
  expect(api.reset).toHaveBeenCalledWith('uno');
});
