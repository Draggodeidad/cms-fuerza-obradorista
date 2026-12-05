// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { parseEmbedUrl } from '@fo/shared/content/embeds';
import { embedFacade } from './embed-facade';

describe('fachada de Facebook', () => {
  it.each([
    ['https://facebook.com/usuario/posts/123', 'post'],
    ['https://facebook.com/usuario/videos/123/', 'video'],
    ['https://facebook.com/reel/123/', 'video'],
    ['https://facebook.com/watch?v=123', 'video'],
    ['https://facebook.com/watch/?v=123', 'video'],
    ['https://facebook.com/permalink.php?story_fbid=123', 'post'],
  ])('usa el plugin %s', (url, kind) => {
    const parsed = parseEmbedUrl(url);
    const node = document.createElement('div');
    node.innerHTML = `<figure class="embed-facade"><a></a><button></button></figure>`;
    const link = node.querySelector('a')!;
    link.href = parsed.url;
    const button = node.querySelector('button')!;
    button.dataset.provider = parsed.provider;
    button.dataset.id = parsed.id;
    embedFacade(node);
    button.click();
    expect(node.querySelector('iframe')?.src).toContain(
      `/plugins/${kind}.php?`,
    );
  });
});

it('conserva el enlace y muestra error cuando falla el script de X', () => {
  const node = document.createElement('div');
  node.innerHTML =
    '<figure class="embed-facade"><a href="https://x.com/NASA/status/123">Original</a><button data-provider="x" data-id="123">Ver</button></figure>';
  embedFacade(node);
  node.querySelector('button')!.click();
  const script = document.head.querySelector<HTMLScriptElement>(
    'script[src="https://platform.twitter.com/widgets.js"]',
  )!;
  script.dispatchEvent(new Event('error'));
  expect(node.querySelector('[role="status"]')?.textContent).toContain(
    'No se pudo cargar',
  );
  expect(node.querySelector('a')?.textContent).toBe('Abrir en X');
  script.remove();
});
