import { fileURLToPath } from 'node:url';
import { test, expect } from '../fixtures/test';
import { mockTurnstile } from '../fixtures/turnstile';
import { captureShot } from '../fixtures/shots';

// screenshot: inicio
// screenshot: notas
// screenshot: nota
// screenshot: galeria
// screenshot: album
// screenshot: privacidad
// screenshot: publico-404
// screenshot: publico-error
// screenshot: login
// screenshot: contrasena
// screenshot: panel
// screenshot: panel-notas
// screenshot: panel-nota-nueva
// screenshot: panel-nota
// screenshot: panel-vista-previa
// screenshot: panel-galeria
// screenshot: panel-album
// screenshot: panel-medios
// screenshot: panel-redes
// screenshot: panel-sitio
// screenshot: panel-categorias
// screenshot: panel-usuarios
// screenshot: panel-bitacora
// screenshot: panel-cuenta
// screenshot: panel-404
// screenshot: panel-error
const screens = [
  ['inicio', '/', 'public'],
  ['notas', '/notas', 'public'],
  ['nota', '/notas/actividad-demo-1-actualizada', 'public'],
  ['galeria', '/galeria', 'public'],
  ['album', '/galeria/album-demo-1', 'public'],
  ['privacidad', '/aviso-de-privacidad', 'public'],
  ['publico-404', '/ruta-inexistente-t37', 'public'],
  ['publico-error', '/?__t29_error', 'public'],
  ['login', '/admin/login', 'login'],
  ['contrasena', '/admin/cuenta/contrasena', 'temporal'],
  ['panel', '/admin', 'admin'],
  ['panel-notas', '/admin/notas', 'admin'],
  ['panel-nota-nueva', '/admin/notas/nueva', 'admin'],
  ['panel-nota', '/admin/notas/:post', 'admin'],
  ['panel-vista-previa', '/admin/notas/:post/vista-previa', 'admin'],
  ['panel-galeria', '/admin/galeria', 'admin'],
  ['panel-album', '/admin/galeria/:album', 'admin'],
  ['panel-medios', '/admin/medios', 'admin'],
  ['panel-redes', '/admin/redes', 'admin'],
  ['panel-sitio', '/admin/sitio', 'admin'],
  ['panel-categorias', '/admin/sitio', 'admin'],
  ['panel-usuarios', '/admin/usuarios', 'admin'],
  ['panel-bitacora', '/admin/bitacora', 'admin'],
  ['panel-cuenta', '/admin/cuenta', 'admin'],
  ['panel-404', '/admin/ruta-inexistente-t37', 'admin'],
  ['panel-error', '/admin/error-prueba', 'admin'],
] as const;
for (const width of [375, 1280] as const)
  for (const [name, path, role] of screens) {
    test(`${name}-${width}`, async ({ newContext }) => {
      test.setTimeout(60_000);
      const context = await newContext({
        viewport: { width, height: 900 },
        ...(role === 'admin'
          ? { storageState: 'e2e/.auth/admin.json' }
          : role === 'temporal'
            ? { storageState: 'e2e/.auth/editor-temporal.json' }
            : {}),
      });
      const page = await context.newPage();
      await mockTurnstile(page);
      let resolved = path as string;
      if (path.includes(':post')) {
        const response = await context.request.get(
          '/api/admin/posts?q=Encuentro%20vecinal&page=1&pageSize=50',
        );
        const data = (await response.json()) as {
          items: { id: string; title: string }[];
        };
        const post = data.items.find(
          (item) => item.title === 'Encuentro vecinal en Mérida 1',
        );
        expect(post).toBeDefined();
        resolved = resolved.replace(':post', post!.id);
      }
      if (path.includes(':album')) {
        const response = await context.request.get(
          '/api/admin/albums?page=1&pageSize=50',
        );
        const data = (await response.json()) as {
          items: { id: string; slug: string }[];
        };
        const album = data.items.find((item) => item.slug === 'album-demo-1');
        expect(album).toBeDefined();
        resolved = resolved.replace(':album', album!.id);
      }
      await page.goto(resolved, { timeout: 30_000 });
      await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
      if (role === 'login' || role === 'temporal')
        await page.getByText('Verificación lista.').waitFor();
      else if (role === 'admin') await page.waitForLoadState('networkidle');
      if (name === 'panel-categorias') {
        if (width === 375) {
          await page
            .getByRole('main')
            .getByRole('combobox', { name: 'Sección' })
            .click();
          await page.getByRole('option', { name: 'Categorías' }).click();
        } else
          await page
            .getByRole('main')
            .getByRole('tab', { name: 'Categorías' })
            .click();
        await expect(
          page.getByRole('region', { name: 'Categorías' }),
        ).toBeVisible();
        await expect(page.getByText('Cargando categorías…')).toBeHidden({
          timeout: 30_000,
        });
      }
      await captureShot(page, 'T37', name, width);
      if (name === 'panel-album') {
        const destination = fileURLToPath(
          new URL(
            `../../../../specs/004-frontend-mvp/evidence/T37/${name}-${width}.jpg`,
            import.meta.url,
          ),
        );
        await page.screenshot({
          path: destination,
          type: 'jpeg',
          quality: 20,
          fullPage: true,
          animations: 'disabled',
        });
      }
    });
  }
