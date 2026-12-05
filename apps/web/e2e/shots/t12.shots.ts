import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: vacio
// screenshot: final-con-foco
// screenshot: final-sin-foco
// screenshot: completo
// screenshot: teclado
// screenshot: fachada
// screenshot: barra-movil
// screenshot: enlace-error
// screenshot: embed-invalido
// screenshot: imagen-pie
// screenshot: imagen-inexistente
// screenshot: limite-cercano
// screenshot: pegado
const states = [
  'vacio',
  'teclado',
  'fachada',
  'completo',
  'final-con-foco',
  'final-sin-foco',
  'barra-movil',
  'enlace-error',
  'embed-invalido',
  'imagen-pie',
  'imagen-inexistente',
  'limite-cercano',
  'pegado',
] as const;
for (const width of [375, 1280] as const)
  for (const state of states) {
    test(`${state}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route(
        '**/api/admin/media/019ab4d5-1234-7000-8000-00000000000*',
        (route) => {
          if (route.request().url().endsWith('002'))
            return route.fulfill({
              status: 404,
              json: { error: { code: 'NOT_FOUND', message: 'No existe' } },
            });
          return route.fulfill({
            json: {
              id: '019ab4d5-1234-7000-8000-000000000001',
              r2Key: 'demo',
              thumbR2Key: 'demo',
              url: '/src/lib/content/demo.png',
              thumbUrl: '/src/lib/content/demo.png',
              width: 1200,
              height: 800,
              altText: 'Imagen de ejemplo',
              originalName: null,
              mimeType: 'image/png',
              sizeBytes: 1024,
              credit: null,
              uploadedBy: null,
              createdAt: '1970-01-01T00:00:00.000Z',
              updatedAt: '1970-01-01T00:00:00.000Z',
            },
          });
        },
      );
      await page.goto('/dev/ui#t12');
      const section = page.locator('#t12');
      const content = section.getByRole('textbox', { name: 'Contenido' });
      await expect(content).toBeVisible({ timeout: 30_000 });
      if (state === 'fachada')
        await section.getByLabel('Ejemplo').selectOption('embed');
      if (state === 'teclado') {
        await content.focus();
        await page.evaluate(() => {
          const viewport = window.visualViewport!;
          Object.defineProperty(viewport, 'height', {
            configurable: true,
            value: window.innerHeight - 250,
          });
          viewport.dispatchEvent(new Event('resize'));
        });
      }
      if (['completo', 'final-con-foco', 'final-sin-foco'].includes(state))
        await section.getByLabel('Ejemplo').selectOption('complete');
      if (state === 'final-con-foco' || state === 'final-sin-foco') {
        const longContent = section.getByRole('textbox', { name: 'Contenido' });
        await longContent.focus();
        await longContent.press('Control+End');
        if (state === 'final-sin-foco')
          await longContent.evaluate((element) => element.blur());
        await longContent.evaluate((element) => {
          const bottom = element.getBoundingClientRect().bottom;
          window.scrollBy(0, bottom - window.innerHeight + 120);
        });
      }
      if (['imagen-pie', 'limite-cercano'].includes(state)) {
        await section.getByLabel('Ejemplo').selectOption('image');
        await expect(
          section.getByRole('img', { name: 'Imagen de ejemplo' }),
        ).toBeVisible();
        if (state === 'limite-cercano')
          await section.getByLabel('Pie de imagen').fill('a'.repeat(1800));
      }
      if (state === 'imagen-inexistente') {
        await section.getByLabel('Ejemplo').selectOption('missing');
        await expect(section.getByText('La imagen ya no existe')).toBeVisible();
      }
      if (state === 'barra-movil') await content.focus();
      if (state === 'pegado') {
        await content.focus();
        await content.evaluate((element) => {
          const data = new DataTransfer();
          data.setData(
            'text/html',
            '<p style="mso-x:1">Texto pegado <b>sin estilos</b><img src="https://example.org/a"></p>',
          );
          data.setData('text/plain', 'Texto pegado sin estilos');
          element.dispatchEvent(
            new ClipboardEvent('paste', {
              bubbles: true,
              cancelable: true,
              clipboardData: data,
            }),
          );
        });
        await expect(content).toContainText('Texto pegado sin estilos');
      }
      if (state === 'enlace-error' || state === 'embed-invalido') {
        await content.scrollIntoViewIfNeeded();
        await content.focus();
        const button = section.getByRole('button', {
          name: state === 'enlace-error' ? 'Enlace' : 'Insertar publicación',
          exact: true,
        });
        await button.evaluate((element) =>
          element.parentElement?.scrollTo({
            left: element.offsetLeft - element.parentElement.offsetLeft,
            behavior: 'instant',
          }),
        );
        await button.click();
        const dialog = page.getByRole('dialog', {
          name:
            state === 'enlace-error'
              ? 'Insertar enlace'
              : 'Insertar publicación',
        });
        await dialog.getByLabel('Dirección').fill('https://example.org/');
        if (state === 'enlace-error')
          await dialog.getByLabel('Dirección').fill('javascript:alert(1)');
        await dialog
          .getByRole('button', {
            name: state === 'enlace-error' ? 'Insertar' : 'Probar',
            exact: true,
          })
          .click();
        await expect(dialog.getByRole('alert')).toBeVisible();
      }
      await captureShot(
        page,
        'T12',
        state,
        width,
        state === 'enlace-error' ||
          state === 'embed-invalido' ||
          state === 'barra-movil' ||
          state === 'teclado' ||
          state === 'final-con-foco' ||
          state === 'final-sin-foco'
          ? { fullPage: false }
          : { selector: '#t12' },
      );
    });
  }
