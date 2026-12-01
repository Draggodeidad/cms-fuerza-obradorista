import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';

export async function captureShot(
  page: Page,
  task: string,
  name: string,
  width: 375 | 1280,
  options: { fullPage?: boolean; quality?: number } = {},
): Promise<void> {
  if (!/^T\d{2}$/.test(task) || !/^[\w-]+$/.test(name))
    throw new Error('Nombre o tarea de captura inválidos.');
  const directory = fileURLToPath(
    new URL(
      `../../../../specs/004-frontend-mvp/evidence/${task}/`,
      import.meta.url,
    ),
  );
  await mkdir(directory, { recursive: true });
  await page.setViewportSize({ width, height: 900 });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `${directory}/${name}-${width}.jpg`,
    type: 'jpeg',
    quality: options.quality ?? 70,
    fullPage: options.fullPage ?? true,
    animations: 'disabled',
  });
}
