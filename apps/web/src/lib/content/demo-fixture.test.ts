import { expect, it } from 'vitest';
import { renderContent } from '@fo/server/content/render';
import { demoDocument, demoMedia } from './demo-source';
import { demoHtml } from './demo-fixture';

it('mantiene el fixture igual a la salida del renderizador', async () => {
  expect(
    await renderContent(demoDocument, { resolveMedia: () => demoMedia }),
  ).toBe(demoHtml);
});
