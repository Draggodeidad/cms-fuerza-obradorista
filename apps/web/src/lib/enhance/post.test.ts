// @vitest-environment jsdom
import { beforeEach, expect, test, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  document.body.innerHTML =
    '<section data-post-share data-url="https://example.test/nota" data-title="Nota"><button hidden data-copy>Copiar</button><button hidden data-share>Compartir</button><p role="status"></p></section>';
});

test('habilita copiar y anuncia el resultado', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
  await import('./post');
  const copy = document.querySelector<HTMLButtonElement>('[data-copy]')!;
  expect(copy.hidden).toBe(false);
  copy.click();
  await vi.waitFor(() =>
    expect(document.querySelector('[role="status"]')?.textContent).toBe(
      'Enlace copiado.',
    ),
  );
  expect(writeText).toHaveBeenCalledWith('https://example.test/nota');
});

test('mantiene compartir nativo oculto si no existe', async () => {
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: undefined,
  });
  await import('./post');
  expect(
    document.querySelector<HTMLButtonElement>('[data-share]')!.hidden,
  ).toBe(true);
});
