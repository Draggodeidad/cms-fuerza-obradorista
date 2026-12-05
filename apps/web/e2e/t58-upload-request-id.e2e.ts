import { test, expect } from './fixtures/test';
import { errorsText } from '@fo/shared/ui-text/errors';
import { shellText } from '@fo/shared/ui-text/shell';

test('muestra el identificador y oculta detalles en errores de subida 5xx', async ({
  page,
}) => {
  await page.route('**/api/admin/media', (route) =>
    route.fulfill({
      status: 500,
      headers: { 'x-request-id': 'peticion-t58' },
      json: { error: { code: 'INTERNAL_ERROR', message: 'detalle interno' } },
    }),
  );
  await page.goto('/dev/ui#t10');
  const section = page.locator('#t10');
  const png = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 24;
    canvas.height = 12;
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await section.locator('input[type=file]').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(png),
  });
  await expect(
    section.getByText(
      `${errorsText.unexpected} (${shellText.requestId}: peticion-t58)`,
    ),
  ).toBeVisible();
  await expect(section.getByText('detalle interno')).toHaveCount(0);
});
