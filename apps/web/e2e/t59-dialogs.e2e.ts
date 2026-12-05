import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

function installMotion(): void {
  const previous = (window as unknown as { t59Motion?: { running: boolean } })
    .t59Motion;
  if (previous) previous.running = false;
  type Entry = {
    properties: string[];
    duration: number;
    transitionProperty?: string;
    probe?: boolean;
  };
  const state = {
    entries: JSON.parse(
      sessionStorage.getItem('t59MotionEntries') ?? '[]',
    ) as Entry[],
    running: true,
    seen: new WeakSet<Animation>(),
  };
  sessionStorage.removeItem('t59MotionEntries');
  Object.assign(window, { t59Motion: state });
  window.addEventListener(
    'pagehide',
    () => {
      if (state.running)
        sessionStorage.setItem(
          't59MotionEntries',
          JSON.stringify(state.entries),
        );
    },
    { once: true },
  );
  const sample = () => {
    for (const animation of document.getAnimations()) {
      if (state.seen.has(animation)) continue;
      state.seen.add(animation);
      const effect = animation.effect;
      if (!(effect instanceof KeyframeEffect)) continue;
      const properties = [
        ...new Set(
          effect
            .getKeyframes()
            .flatMap((frame) =>
              Object.keys(frame).filter(
                (key) =>
                  !['offset', 'computedOffset', 'easing', 'composite'].includes(
                    key,
                  ),
              ),
            ),
        ),
      ];
      state.entries.push({
        properties,
        probe:
          effect.target instanceof Element &&
          effect.target.hasAttribute('data-t59-probe'),
        duration: Number(effect.getTiming().duration),
        ...(animation instanceof CSSTransition
          ? { transitionProperty: animation.transitionProperty }
          : {}),
      });
    }
    if (state.running) requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
}

async function validateMotion(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const state = (
      window as unknown as {
        t59Motion: {
          entries: {
            properties: string[];
            duration: number;
            probe?: boolean;
          }[];
        };
      }
    ).t59Motion;
    const probe = document.createElement('div');
    probe.setAttribute('data-t59-probe', '');
    document.body.append(probe);
    const animation = probe.animate(
      [{ transform: 'translateX(0px)' }, { transform: 'translateX(10px)' }],
      200,
    );
    await animation.finished;
    probe.remove();
    if (
      !state.entries.some(
        (entry) =>
          entry.probe &&
          entry.duration === 200 &&
          entry.properties.includes('transform'),
      )
    ) {
      throw new Error('El control positivo de movimiento no fue capturado');
    }
    state.entries = state.entries.filter((entry) => !entry.probe);
  });
}

async function startMotion(page: Page): Promise<void> {
  await page.evaluate(installMotion);
  await validateMotion(page);
}

async function expectMotion(page: Page): Promise<void> {
  const captured = await page.evaluate(async () => {
    const state = (
      window as unknown as {
        t59Motion: {
          entries: {
            properties: string[];
            duration: number;
            transitionProperty?: string;
          }[];
          running: boolean;
        };
      }
    ).t59Motion;
    await Promise.all(
      document
        .getAnimations()
        .filter(
          (animation) => animation.effect?.getTiming().iterations !== Infinity,
        )
        .map((animation) => animation.finished.catch(() => undefined)),
    );
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    state.running = false;
    return state.entries;
  });
  expect(
    captured.filter(
      ({ properties, duration, transitionProperty }) =>
        !Number.isFinite(duration) ||
        duration > 120 ||
        properties.some((property) => property !== 'opacity') ||
        (transitionProperty !== undefined && transitionProperty !== 'opacity'),
    ),
  ).toEqual([]);
}

async function axeAtRest(page: Page): Promise<void> {
  await expect
    .poll(() => page.locator('[data-starting-style]').count())
    .toBe(0);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await expectNoAxeViolations(page);
}

for (const [path, title] of [
  ['/admin/galeria', 'Nuevo álbum'],
  ['/admin/redes', 'Agregar red'],
  ['/admin/usuarios', 'Nueva cuenta'],
  ['/admin/medios', 'Subir imágenes'],
] as const) {
  test(`${title}: axe y movimiento reducido @axe @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto(path);
    const trigger = page.getByRole('button', { name: title, exact: true });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await startMotion(page);
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expectMotion(page);
  });
}

for (const [path, button, title] of [
  ['/admin/notas/nueva', 'Enlace', 'Insertar enlace'],
  ['/admin/notas/nueva', 'Insertar publicación', 'Insertar publicación'],
  ['/admin/cuenta', 'Cerrar las demás sesiones', ''],
] as const) {
  test(`${button} @axe @movimiento`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto(path);
    const trigger = page.getByRole('button', { name: button, exact: true });
    if (path === '/admin/notas/nueva') {
      const content = page.getByRole('textbox', { name: 'Contenido' });
      await expect(content).toBeVisible({ timeout: 30_000 });
      await content.focus();
      await trigger.scrollIntoViewIfNeeded();
      await trigger.focus();
    } else await expect(trigger).toBeVisible({ timeout: 30_000 });
    await startMotion(page);
    if (path === '/admin/notas/nueva') await page.keyboard.press('Enter');
    else await trigger.click();
    const dialog = title
      ? page.getByRole('dialog', { name: title })
      : page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expectMotion(page);
  });
}

for (const path of [
  '/admin/notas',
  '/admin/galeria',
  '/admin/usuarios',
  '/admin/bitacora',
]) {
  test(`Filtros ${path} @axe @movimiento`, async ({ newContext, isMobile }) => {
    test.skip(!isMobile, 'La hoja de filtros solo existe en móvil.');
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: { width: 375, height: 812 },
    });
    const page = await context.newPage();
    await page.goto(path);
    const trigger = page
      .getByRole('main')
      .getByRole('button', { name: /Filtros/ });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await startMotion(page);
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Filtros', exact: true });
    await expect(dialog).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expectMotion(page);
  });
}

test('navegación móvil @axe @movimiento', async ({ newContext, isMobile }) => {
  test.skip(!isMobile, 'La hoja de navegación solo existe en móvil.');
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto('/admin');
  const trigger = page.getByRole('button', { name: 'Abrir menú' });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await startMotion(page);
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

test('visor público @axe @movimiento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/galeria/album-demo-1');
  const trigger = page.getByRole('button', { name: /Abrir foto 1 de/ });
  await expect(trigger).toBeEnabled();
  await startMotion(page);
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Visor de fotos' });
  await expect(dialog).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

test('selector de medios y metadatos @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/notas/nueva');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Nueva nota' })).toBeVisible({
    timeout: 30_000,
  });
  if (isMobile) {
    await startMotion(page);
    await main.getByRole('button', { name: 'Detalles', exact: true }).click();
    const details = page.getByRole('dialog');
    await expect(details).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(details).toBeHidden();
    await expectMotion(page);
    await main.getByRole('button', { name: 'Detalles', exact: true }).click();
  }
  const panel = isMobile ? page.getByRole('dialog') : main.locator('aside');
  await startMotion(page);
  await panel.getByRole('button', { name: 'Elegir portada' }).click();
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await expect(picker).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expectMotion(page);
  await panel.getByRole('button', { name: 'Elegir portada' }).click();
  await picker.getByLabel('Buscar imágenes').fill('demo-foto-01.png');
  const edit = picker.getByRole('button', {
    name: /Editar texto alternativo y crédito.*demo-foto-01\.png/,
  });
  await expect(edit).toBeVisible({ timeout: 30_000 });
  await startMotion(page);
  await edit.click();
  const dialog = page.getByRole('dialog', {
    name: 'Editar texto alternativo y crédito',
  });
  await expect(dialog).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

for (const kind of ['post', 'album'] as const) {
  test(`menú y confirmaciones de ${kind} @axe @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    test.setTimeout(90_000);
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const title = `T59 ${crypto.randomUUID()}`;
    const endpoint = kind === 'post' ? '/api/admin/posts' : '/api/admin/albums';
    const created = await context.request.post(endpoint, { data: { title } });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    try {
      const page = await context.newPage();
      await page.goto(
        `${kind === 'post' ? '/admin/notas' : '/admin/galeria'}?q=${encodeURIComponent(title)}`,
      );
      const trigger = page.getByRole('button', {
        name: `Acciones para ${title}`,
        exact: true,
      });
      await expect(trigger).toBeVisible({ timeout: 30_000 });
      await startMotion(page);
      await trigger.click();
      const menu = page.getByRole('menu');
      await expect(menu).toBeVisible();
      await axeAtRest(page);
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expectMotion(page);
      for (const action of ['Archivar', 'Eliminar definitivamente']) {
        await trigger.click();
        await startMotion(page);
        await page.getByRole('menuitem', { name: action, exact: true }).click();
        const dialog = page.getByRole('alertdialog');
        await expect(dialog).toBeVisible();
        await axeAtRest(page);
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await expectMotion(page);
      }
    } finally {
      expect(
        (
          await context.request.delete(
            `${endpoint}/${id}`,
            kind === 'album' ? { data: {} } : undefined,
          )
        ).status(),
      ).toBe(204);
    }
  });
}

test('menú, edición y eliminación de red @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const label = `T59 ${crypto.randomUUID()}`;
  const created = await context.request.post('/api/admin/social-links', {
    data: {
      platform: 'website',
      url: `https://example.test/${crypto.randomUUID()}`,
      label,
      visible: true,
    },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await context.newPage();
    await page.goto('/admin/redes');
    const row = page
      .getByRole('region', { name: 'Redes sociales' })
      .getByRole('listitem')
      .filter({ hasText: label });
    const trigger = row.getByRole('button', { name: `Acciones de ${label}` });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await startMotion(page);
    await trigger.click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expectMotion(page);
    for (const [action, role] of [
      ['Editar', 'dialog'],
      ['Eliminar', 'alertdialog'],
    ] as const) {
      await trigger.click();
      await startMotion(page);
      await page.getByRole('menuitem', { name: action }).click();
      const dialog = page.getByRole(role);
      await expect(dialog).toBeVisible();
      await axeAtRest(page);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expectMotion(page);
    }
  } finally {
    expect(
      (await context.request.delete(`/api/admin/social-links/${id}`)).status(),
    ).toBe(204);
  }
});

for (const [action, role, banned] of [
  ['Cambiar rol', 'alertdialog', false],
  ['Bloquear', 'alertdialog', false],
  ['Desbloquear', 'alertdialog', true],
  ['Restablecer contraseña', 'dialog', false],
] as const) {
  test(`usuario: ${action} @axe @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    const user = {
      id: 't59-user',
      name: 'Cuenta T59',
      email: 't59@example.test',
      role: 'editor',
      banned,
      twoFactorEnabled: false,
      mustChangePassword: true,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    await page.route('**/api/admin/users?**', (route) =>
      route.fulfill({
        json: { items: [user], page: 1, pageSize: 20, total: 1 },
      }),
    );
    await page.goto('/admin/usuarios');
    const row = page
      .getByRole('region', { name: 'Usuarios' })
      .locator('tr:visible, ul:visible > li')
      .filter({ hasText: user.email });
    const trigger = row.getByRole('button', { name: /acciones/i });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await trigger.click();
    await startMotion(page);
    await page.getByRole('menuitem', { name: action }).click();
    const dialog = page.getByRole(role);
    await expect(dialog).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expectMotion(page);
  });
}

test('detalle de bitácora @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.route('**/api/admin/audit-log**', (route) =>
    route.fulfill({
      json: {
        items: [
          {
            id: '01900000-0000-7000-8000-000000000001',
            userId: 'user-1',
            userEmail: 'actor@example.test',
            action: 'role_change',
            entityType: 'user',
            entityId: 'user-2',
            summary: 'Cambio T59',
            metadata: { from: 'editor', to: 'admin' },
            ipAddress: '192.0.2.1',
            createdAt: '2026-12-01T18:00:00.000Z',
          },
        ],
        page: 1,
        pageSize: 20,
        total: 1,
      },
    }),
  );
  await page.goto('/admin/bitacora');
  const row = page
    .getByRole('region', { name: 'Bitácora' })
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: 'Cambio T59' });
  const trigger = row.getByRole('button', { name: 'Ver detalle' });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await startMotion(page);
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Detalle del registro' });
  await expect(dialog).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

for (const [status, code, title] of [
  [409, 'EDIT_CONFLICT', 'Hay cambios más recientes'],
  [401, 'UNAUTHENTICATED', 'Tu sesión expiró'],
] as const) {
  test(`${title} @axe @movimiento`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const created = await context.request.post('/api/admin/posts', {
      data: { title: `T59 ${crypto.randomUUID()}` },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    try {
      const page = await context.newPage();
      await page.goto(`/admin/notas/${id}`);
      const excerpt = page
        .getByRole('main')
        .getByLabel('Resumen', { exact: true });
      await expect(excerpt).toBeVisible({ timeout: 30_000 });
      await page.route(`**/api/admin/posts/${id}`, (route) =>
        route.request().method() === 'PATCH'
          ? route.fulfill({
              status,
              json: { error: { code, message: 'Prueba T59' } },
            })
          : route.continue(),
      );
      await excerpt.fill('Cambio temporal T59');
      const save = page
        .getByRole('main')
        .getByRole('button', { name: 'Guardar', exact: true })
        .filter({ visible: true });
      await save.focus();
      await startMotion(page);
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog', { name: title });
      await expect(dialog).toBeVisible({ timeout: 30_000 });
      await axeAtRest(page);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expectMotion(page);
    } finally {
      expect(
        (await context.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
    }
  });
}

test('salida del sitio sin guardar @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/sitio');
  const name = page.getByRole('main').getByLabel('Nombre del sitio');
  await expect(name).toBeVisible({ timeout: 30_000 });
  await name.fill('Cambio temporal T59');
  if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click();
  const trigger = page
    .getByRole('navigation', { name: 'Navegación del panel' })
    .getByRole('link', { name: 'Inicio', exact: true });
  await startMotion(page);
  await trigger.click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog.getByText('¿Salir sin guardar?')).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

test('detalle de imagen @axe @movimiento', async ({ newContext, isMobile }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20&q=demo-foto-01.png',
  );
  const data = (await response.json()) as {
    items: { id: string; originalName: string }[];
  };
  const item = data.items.find(
    (entry) => entry.originalName === 'demo-foto-01.png',
  );
  expect(item).toBeDefined();
  const page = await context.newPage();
  await page.goto('/admin/medios?q=demo-foto-01.png');
  const trigger = page.getByRole('button', { name: /demo-foto-01\.png/ });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await startMotion(page);
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Detalle de imagen' });
  await expect(dialog).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

test('menú público móvil @axe @movimiento', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'El menú público desplegable solo existe en móvil.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const trigger = page.locator(
    'button[popovertarget="public-menu"]:not([popovertargetaction])',
  );
  await expect(trigger).toBeVisible();
  await startMotion(page);
  await trigger.click();
  const menu = page.locator('#public-menu');
  await expect(menu).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expectMotion(page);
});

test('menú de cuenta @axe @movimiento', async ({ newContext, isMobile }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin');
  const trigger = page.getByRole('button', { name: 'Mi cuenta', exact: true });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await startMotion(page);
  await trigger.click();
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expectMotion(page);
});

test('desactivar verificación en dos pasos @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.route('**/__data.json*', async (route) => {
    const response = await route.fetch();
    const body = (await response.json()) as {
      nodes: Array<{ data?: unknown[] }>;
    };
    for (const node of body.nodes) {
      const data = node?.data;
      if (!Array.isArray(data)) continue;
      const user = data.find(
        (value) =>
          value && typeof value === 'object' && 'twoFactorEnabled' in value,
      ) as { twoFactorEnabled: number } | undefined;
      if (user) {
        user.twoFactorEnabled = data.length;
        data.push(true);
      }
    }
    await route.fulfill({ response, json: body });
  });
  await page.goto('/admin/cuenta');
  const trigger = page.getByRole('button', { name: 'Desactivar', exact: true });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await startMotion(page);
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

test('vista previa con cambios @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const created = await context.request.post('/api/admin/posts', {
    data: { title: `T59 ${crypto.randomUUID()}` },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await context.newPage();
    await page.goto(`/admin/notas/${id}`);
    const main = page.getByRole('main');
    const excerpt = main.getByLabel('Resumen', { exact: true });
    await expect(excerpt).toBeVisible({ timeout: 30_000 });
    await excerpt.fill('Cambio T59');
    const trigger = main
      .getByRole('link', { name: 'Vista previa', exact: true })
      .filter({ visible: true });
    await startMotion(page);
    await trigger.click();
    const dialog = page.getByRole('alertdialog');
    await expect(
      dialog.getByText('Guardar antes de la vista previa'),
    ).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expectMotion(page);
  } finally {
    expect(
      (await context.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});

for (const [label, path] of [
  ['Notas', '/admin/notas'],
  ['Galería', '/admin/galeria'],
  ['Imágenes', '/admin/medios'],
  ['Redes', '/admin/redes'],
  ['Sitio', '/admin/sitio'],
  ['Usuarios', '/admin/usuarios'],
  ['Bitácora', '/admin/bitacora'],
] as const) {
  test(`transición a ${path} @movimiento`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto('/admin');
    if (isMobile)
      await page.getByRole('button', { name: 'Abrir menú' }).click();
    const trigger = page
      .getByRole('navigation', { name: 'Navegación del panel' })
      .getByRole('link', { name: label, exact: true });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await startMotion(page);
    await trigger.click();
    await expect(page).toHaveURL(new RegExp(`${path}(?:\\?.*)?$`));
    await expect(page.getByRole('main')).toBeVisible();
    await expectMotion(page);
  });
}

for (const [label, path] of [
  ['Notas', '/notas'],
  ['Galería', '/galeria'],
] as const) {
  test(`transición pública a ${path} @movimiento`, async ({
    page,
    isMobile,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(installMotion);
    await page.goto('/');
    if (isMobile)
      await page
        .locator(
          'button[popovertarget="public-menu"]:not([popovertargetaction])',
        )
        .click();
    const navigation = page
      .getByRole('navigation', { name: 'Navegación principal' })
      .filter({ visible: true });
    const trigger = navigation.getByRole('link', { name: label, exact: true });
    await startMotion(page);
    await trigger.click();
    await expect(page).toHaveURL(new RegExp(`${path}(?:\\?.*)?$`));
    await expect(page.getByRole('main')).toBeVisible();
    await validateMotion(page);
    await expectMotion(page);
  });
}

test('selector de álbum y retiro de foto @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const created = await context.request.post('/api/admin/albums', {
    data: { title: `T59 ${crypto.randomUUID()}` },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const mediaResponse = await context.request.get(
      '/api/admin/media?page=1&pageSize=20&q=demo-foto-01.png',
    );
    const media = (await mediaResponse.json()) as {
      items: { id: string; originalName: string }[];
    };
    const item = media.items.find(
      (entry) => entry.originalName === 'demo-foto-01.png',
    );
    expect(item).toBeDefined();
    expect(
      (
        await context.request.post(`/api/admin/albums/${id}/photos`, {
          data: { mediaIds: [item!.id] },
        })
      ).ok(),
    ).toBe(true);
    const page = await context.newPage();
    await page.goto(`/admin/galeria/${id}`);
    const main = page.getByRole('main');
    const add = main.getByRole('button', {
      name: 'Agregar desde la biblioteca',
    });
    await expect(add).toBeVisible({ timeout: 30_000 });
    await startMotion(page);
    await add.click();
    const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
    await expect(picker).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(picker).toBeHidden();
    await expectMotion(page);
    const remove = main
      .locator(`[data-item-id="${item!.id}"]`)
      .getByRole('button', { name: 'Quitar del álbum' });
    await expect(remove).toBeVisible({ timeout: 30_000 });
    await startMotion(page);
    await remove.click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expectMotion(page);
  } finally {
    expect(
      (
        await context.request.delete(`/api/admin/albums/${id}`, { data: {} })
      ).status(),
    ).toBe(204);
  }
});

for (const [path, name, inFilters, mobileOnly] of [
  ['/admin/notas', 'Estado', true, false],
  ['/admin/notas', 'Categoría', true, false],
  ['/admin/galeria', 'Estado', true, false],
  ['/admin/usuarios', 'Rol', true, false],
  ['/admin/usuarios', 'Bloqueo', true, false],
  ['/admin/bitacora', 'Usuario', true, false],
  ['/admin/bitacora', 'Acción', true, false],
  ['/admin/bitacora', 'Elemento', true, false],
  ['/admin/notas', 'Resultados por página', false, false],
  ['/admin/galeria', 'Resultados por página', false, false],
  ['/admin/usuarios', 'Resultados por página', false, false],
  ['/admin/bitacora', 'Resultados por página', false, false],
  ['/admin/medios', 'Resultados por página', false, false],
  ['/admin/sitio', 'Sección', false, true],
  ['/admin/notas/nueva', 'Categoría', false, false],
] as const) {
  for (const mode of ['axe', 'movimiento'] as const) {
    test(`selector ${name} en ${path} @${mode}`, async ({
      newContext,
      isMobile,
    }) => {
      test.skip(
        mobileOnly && !isMobile,
        'Este selector solo se presenta en móvil.',
      );
      test.fixme(
        mode === 'axe' &&
          ((path === '/admin/notas' && name === 'Categoría' && isMobile) ||
            (path === '/admin/bitacora' &&
              (name === 'Acción' || (name === 'Usuario' && isMobile)))),
        'T59-D1: viewport desplazable sin acceso de teclado según axe',
      );
      const context = await newContext({
        storageState: 'e2e/.auth/admin.json',
        reducedMotion: 'reduce',
        viewport: isMobile
          ? { width: 375, height: 812 }
          : { width: 1280, height: 800 },
      });
      const page = await context.newPage();
      await page.goto(path);
      if (inFilters && isMobile) {
        const filters = page
          .getByRole('main')
          .getByRole('button', { name: /Filtros/ });
        await expect(filters).toBeVisible({ timeout: 30_000 });
        await filters.click();
      }
      if (path === '/admin/notas/nueva' && isMobile) {
        const details = page.getByRole('button', {
          name: 'Detalles',
          exact: true,
        });
        await expect(details).toBeVisible({ timeout: 30_000 });
        await details.click();
      }
      const trigger = page
        .getByRole('combobox', { name, exact: true })
        .filter({ visible: true });
      await expect(trigger).toBeVisible({ timeout: 30_000 });
      await startMotion(page);
      await trigger.click();
      const listbox = page.getByRole('listbox');
      await expect(listbox).toBeVisible();
      if (mode === 'axe') await axeAtRest(page);
      await page.keyboard.press('Escape');
      await expect(listbox).toBeHidden();
      await expectMotion(page);
    });
  }
}

for (const [path, auth] of [
  ['/', 'none'],
  ['/notas', 'none'],
  ['/notas/actividad-demo-1-actualizada', 'none'],
  ['/galeria', 'none'],
  ['/galeria/album-demo-1', 'none'],
  ['/aviso-de-privacidad', 'none'],
  ['/ruta-inexistente-t59', 'none'],
  ['/?__t29_error', 'none'],
  ['/admin/login', 'none'],
  ['/admin/cuenta/contrasena', 'editor-temporal'],
  ['/admin', 'admin'],
  ['/admin/notas', 'admin'],
  ['/admin/notas/nueva', 'admin'],
  ['/admin/galeria', 'admin'],
  ['/admin/medios', 'admin'],
  ['/admin/redes', 'admin'],
  ['/admin/sitio', 'admin'],
  ['/admin/usuarios', 'admin'],
  ['/admin/bitacora', 'admin'],
  ['/admin/cuenta', 'admin'],
  ['/admin/ruta-inexistente-t59', 'admin'],
  ['/admin/error-prueba', 'admin'],
] as const) {
  test(`carga de ${path} @movimiento`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      ...(auth === 'none' ? {} : { storageState: `e2e/.auth/${auth}.json` }),
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.addInitScript(installMotion);
    await page.goto('/');
    await startMotion(page);
    await page.goto(path);
    await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
    await validateMotion(page);
    await expectMotion(page);
  });
}

test('carga de rutas dinámicas del panel @movimiento', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const title = `T59 ${crypto.randomUUID()}`;
  const post = await context.request.post('/api/admin/posts', {
    data: { title },
  });
  expect(post.status()).toBe(201);
  const postId = ((await post.json()) as { id: string }).id;
  let albumId = '';
  try {
    const album = await context.request.post('/api/admin/albums', {
      data: { title },
    });
    expect(album.status()).toBe(201);
    albumId = ((await album.json()) as { id: string }).id;
    const page = await context.newPage();
    await page.addInitScript(installMotion);
    await page.goto('/admin');
    for (const path of [
      `/admin/notas/${postId}`,
      `/admin/notas/${postId}/vista-previa`,
      `/admin/galeria/${albumId}`,
    ]) {
      await startMotion(page);
      await page.goto(path);
      await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
      await validateMotion(page);
      await expectMotion(page);
    }
  } finally {
    const results = await Promise.all([
      context.request.delete(`/api/admin/posts/${postId}`),
      ...(albumId
        ? [context.request.delete(`/api/admin/albums/${albumId}`, { data: {} })]
        : []),
    ]);
    for (const result of results) expect(result.status()).toBe(204);
  }
});

for (const kind of ['post', 'album'] as const) {
  test(`eliminar desde editor de ${kind} @axe @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    test.setTimeout(90_000);
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const endpoint = kind === 'post' ? '/api/admin/posts' : '/api/admin/albums';
    const created = await context.request.post(endpoint, {
      data: { title: `T59 ${crypto.randomUUID()}` },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    try {
      const page = await context.newPage();
      await page.goto(
        `${kind === 'post' ? '/admin/notas' : '/admin/galeria'}/${id}`,
      );
      const main = page.getByRole('main');
      if (kind === 'post')
        await expect(main.getByLabel('Título', { exact: true })).toBeVisible({
          timeout: 30_000,
        });
      else
        await expect(
          main.getByRole('heading', { name: 'Editar álbum' }),
        ).toBeVisible({ timeout: 30_000 });
      if (kind === 'post' && isMobile)
        await main
          .getByRole('button', { name: 'Detalles', exact: true })
          .click();
      const panel =
        kind === 'post'
          ? isMobile
            ? page.getByRole('dialog', { name: 'Detalles' })
            : main.locator('aside')
          : main;
      const trigger = panel.getByRole('button', {
        name: 'Eliminar definitivamente',
        exact: true,
      });
      await expect(trigger).toBeVisible();
      await startMotion(page);
      await trigger.click();
      const dialog = page.getByRole('alertdialog');
      await expect(dialog).toBeVisible();
      await axeAtRest(page);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expectMotion(page);
    } finally {
      expect(
        (
          await context.request.delete(
            `${endpoint}/${id}`,
            kind === 'album' ? { data: {} } : undefined,
          )
        ).status(),
      ).toBe(204);
    }
  });
}

test('salida de nota sin guardar @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const created = await context.request.post('/api/admin/posts', {
    data: { title: `T59 ${crypto.randomUUID()}` },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await context.newPage();
    await page.goto(`/admin/notas/${id}`);
    const excerpt = page
      .getByRole('main')
      .getByLabel('Resumen', { exact: true });
    await expect(excerpt).toBeVisible({ timeout: 30_000 });
    await excerpt.fill('Cambio sin guardar');
    if (isMobile)
      await page.getByRole('button', { name: 'Abrir menú' }).click();
    const trigger = page
      .getByRole('navigation', { name: 'Navegación del panel' })
      .getByRole('link', { name: 'Inicio', exact: true });
    await startMotion(page);
    await trigger.click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expectMotion(page);
  } finally {
    expect(
      (await context.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});

for (const [kind, action] of [
  ['post', 'Archivar'],
  ['post', 'Retirar de publicación'],
  ['album', 'Archivar'],
  ['album', 'Retirar de publicación'],
] as const) {
  test(`editorial ${kind}: ${action} @axe @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    test.setTimeout(90_000);
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const mediaResponse = await context.request.get(
      '/api/admin/media?page=1&pageSize=50',
    );
    const media = (await mediaResponse.json()) as {
      items: { id: string; altText: string }[];
    };
    const cover = media.items.find((item) => item.altText.trim());
    expect(cover).toBeDefined();
    const endpoint = kind === 'post' ? '/api/admin/posts' : '/api/admin/albums';
    const created = await context.request.post(endpoint, {
      data: {
        title: `T59 ${crypto.randomUUID()}`,
        ...(kind === 'post'
          ? { excerpt: 'Resumen T59', coverMediaId: cover!.id }
          : {}),
      },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    try {
      if (kind === 'album')
        expect(
          (
            await context.request.post(`${endpoint}/${id}/photos`, {
              data: { mediaIds: [cover!.id] },
            })
          ).ok(),
        ).toBe(true);
      if (action === 'Retirar de publicación')
        expect(
          (
            await context.request.post(`${endpoint}/${id}/publish`, {
              data: {},
            })
          ).status(),
        ).toBe(200);
      const page = await context.newPage();
      await page.goto(
        `${kind === 'post' ? '/admin/notas' : '/admin/galeria'}/${id}`,
      );
      const main = page.getByRole('main');
      if (kind === 'post')
        await expect(main.getByLabel('Título', { exact: true })).toBeVisible({
          timeout: 30_000,
        });
      else
        await expect(
          main.getByRole('heading', { name: 'Editar álbum' }),
        ).toBeVisible({ timeout: 30_000 });
      if (kind === 'post' && isMobile)
        await main
          .getByRole('button', { name: 'Detalles', exact: true })
          .click();
      const panel =
        kind === 'post'
          ? isMobile
            ? page.getByRole('dialog', { name: 'Detalles' })
            : main.locator('aside')
          : main;
      const trigger = panel.getByRole('button', { name: action, exact: true });
      await expect(trigger).toBeVisible({ timeout: 30_000 });
      await startMotion(page);
      await trigger.click();
      const dialog = page.getByRole('alertdialog');
      await expect(dialog).toBeVisible();
      await axeAtRest(page);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expectMotion(page);
    } finally {
      expect(
        (
          await context.request.delete(
            `${endpoint}/${id}`,
            kind === 'album' ? { data: {} } : undefined,
          )
        ).status(),
      ).toBe(204);
    }
  });
}

test('confirmación de eliminación de imagen @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const data = (await (
    await context.request.get(
      '/api/admin/media?page=1&pageSize=20&q=demo-foto-01.png',
    )
  ).json()) as { items: { id: string; originalName: string }[] };
  const item = data.items.find(
    (entry) => entry.originalName === 'demo-foto-01.png',
  );
  expect(item).toBeDefined();
  const page = await context.newPage();
  await page.route(`**/api/admin/media/${item!.id}/usage**`, (route) =>
    route.fulfill({ json: [] }),
  );
  await page.goto(`/admin/medios?media=${item!.id}`);
  const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
  const trigger = detail.getByRole('button', { name: 'Eliminar', exact: true });
  await expect(trigger).toBeEnabled({ timeout: 30_000 });
  await startMotion(page);
  await trigger.click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

for (const kind of ['usuarios', 'bitacora'] as const) {
  test(`menú de acciones en ${kind} @axe @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    if (kind === 'usuarios') {
      const user = {
        id: 't59-user',
        name: 'Cuenta T59',
        email: 't59@example.test',
        role: 'editor',
        banned: false,
        twoFactorEnabled: false,
        mustChangePassword: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      };
      await page.route('**/api/admin/users?**', (route) =>
        route.fulfill({
          json: { items: [user], page: 1, pageSize: 20, total: 1 },
        }),
      );
    } else {
      await page.route('**/api/admin/audit-log**', (route) =>
        route.fulfill({
          json: {
            items: [
              {
                id: '01900000-0000-7000-8000-000000000001',
                userId: 'user-1',
                userEmail: 'actor@example.test',
                action: 'role_change',
                entityType: 'user',
                entityId: 'user-2',
                summary: 'Cambio T59',
                metadata: { from: 'editor', to: 'admin' },
                ipAddress: '192.0.2.1',
                createdAt: '2026-12-01T18:00:00.000Z',
              },
            ],
            page: 1,
            pageSize: 20,
            total: 1,
          },
        }),
      );
    }
    await page.goto(`/admin/${kind}`);
    const region = page.getByRole('region', {
      name: kind === 'usuarios' ? 'Usuarios' : 'Bitácora',
    });
    const row = region.locator('tr:visible, ul:visible > li').filter({
      hasText: kind === 'usuarios' ? 't59@example.test' : 'Cambio T59',
    });
    const trigger = row.getByRole('button', { name: /acciones/i });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await startMotion(page);
    await trigger.click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await axeAtRest(page);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expectMotion(page);
  });
}

for (const kind of ['album', 'sitio', 'media'] as const) {
  for (const [status, code, title] of [
    [409, 'EDIT_CONFLICT', 'Hay cambios más recientes'],
    [401, 'UNAUTHENTICATED', 'Tu sesión expiró'],
  ] as const) {
    test(`${title} en ${kind} @axe @movimiento`, async ({
      newContext,
      isMobile,
    }) => {
      test.setTimeout(90_000);
      const context = await newContext({
        storageState: 'e2e/.auth/admin.json',
        reducedMotion: 'reduce',
        viewport: isMobile
          ? { width: 375, height: 812 }
          : { width: 1280, height: 800 },
      });
      let albumId = '';
      try {
        const page = await context.newPage();
        let resource: string;
        let method: string;
        if (kind === 'album') {
          const created = await context.request.post('/api/admin/albums', {
            data: { title: `T59 ${crypto.randomUUID()}` },
          });
          expect(created.status()).toBe(201);
          albumId = ((await created.json()) as { id: string }).id;
          resource = `/api/admin/albums/${albumId}`;
          method = 'PATCH';
          await page.goto(`/admin/galeria/${albumId}`);
          const main = page.getByRole('main');
          await expect(
            main.getByRole('heading', { name: 'Editar álbum' }),
          ).toBeVisible({ timeout: 30_000 });
          if (isMobile)
            await main.getByText('Datos del álbum', { exact: true }).click();
          await main
            .getByLabel('Título', { exact: true })
            .fill(`Cambio T59 ${crypto.randomUUID()}`);
        } else if (kind === 'sitio') {
          resource = '/api/admin/settings';
          method = 'PUT';
          await page.goto('/admin/sitio');
          const name = page.getByRole('main').getByLabel('Nombre del sitio');
          await expect(name).toBeVisible({ timeout: 30_000 });
          await name.fill('Cambio temporal T59');
        } else {
          const response = await context.request.get(
            '/api/admin/media?page=1&pageSize=20&q=demo-foto-01.png',
          );
          const data = (await response.json()) as {
            items: { id: string; originalName: string }[];
          };
          const item = data.items.find(
            (entry) => entry.originalName === 'demo-foto-01.png',
          );
          expect(item).toBeDefined();
          resource = `/api/admin/media/${item!.id}`;
          method = 'PATCH';
          await page.goto(`/admin/medios?media=${item!.id}`);
          const detail = page.getByRole('dialog', {
            name: 'Detalle de imagen',
          });
          const edit = detail.getByRole('button', {
            name: 'Editar datos',
            exact: true,
          });
          await expect(edit).toBeVisible({ timeout: 30_000 });
          await edit.click();
          const form = page.getByRole('dialog', {
            name: 'Editar texto alternativo y crédito',
          });
          await form
            .getByLabel('Texto alternativo')
            .fill('Cambio temporal T59');
        }
        await page.route(`**${resource}`, (route) =>
          route.request().method() === method
            ? route.fulfill({
                status,
                json: { error: { code, message: 'Prueba T59' } },
              })
            : route.continue(),
        );
        const trigger =
          kind === 'media'
            ? page
                .getByRole('dialog', {
                  name: 'Editar texto alternativo y crédito',
                })
                .getByRole('button', { name: 'Guardar', exact: true })
            : page
                .getByRole('main')
                .getByRole('button', {
                  name: kind === 'sitio' ? 'Guardar cambios' : 'Guardar',
                  exact: true,
                })
                .filter({ visible: true });
        await expect(trigger).toBeVisible();
        await startMotion(page);
        await trigger.click();
        const dialog = page.getByRole('dialog', { name: title });
        await expect(dialog).toBeVisible({ timeout: 30_000 });
        await axeAtRest(page);
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await expectMotion(page);
      } finally {
        if (albumId)
          expect(
            (
              await context.request.delete(`/api/admin/albums/${albumId}`, {
                data: {},
              })
            ).status(),
          ).toBe(204);
      }
    });
  }
}

test('sesión expirada en selector de medios @axe @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/notas/nueva');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Nueva nota' })).toBeVisible({
    timeout: 30_000,
  });
  if (isMobile)
    await main.getByRole('button', { name: 'Detalles', exact: true }).click();
  const panel = isMobile
    ? page.getByRole('dialog', { name: 'Detalles' })
    : main.locator('aside');
  await page.route('**/api/admin/media?**', (route) =>
    route.fulfill({
      status: 401,
      json: { error: { code: 'UNAUTHENTICATED', message: 'Prueba T59' } },
    }),
  );
  await startMotion(page);
  await panel.getByRole('button', { name: 'Elegir portada' }).click();
  const dialog = page.getByRole('dialog', { name: 'Tu sesión expiró' });
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  await axeAtRest(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expectMotion(page);
});

for (const kind of ['post', 'album'] as const) {
  test(`conflicto editorial de ${kind} @axe @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const endpoint = kind === 'post' ? '/api/admin/posts' : '/api/admin/albums';
    const created = await context.request.post(endpoint, {
      data: { title: `T59 ${crypto.randomUUID()}` },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    try {
      const page = await context.newPage();
      await page.goto(
        `${kind === 'post' ? '/admin/notas' : '/admin/galeria'}/${id}`,
      );
      const main = page.getByRole('main');
      if (kind === 'post')
        await expect(main.getByLabel('Título', { exact: true })).toBeVisible({
          timeout: 30_000,
        });
      else
        await expect(
          main.getByRole('heading', { name: 'Editar álbum' }),
        ).toBeVisible({ timeout: 30_000 });
      if (kind === 'post' && isMobile)
        await main
          .getByRole('button', { name: 'Detalles', exact: true })
          .click();
      const panel =
        kind === 'post'
          ? isMobile
            ? page.getByRole('dialog', { name: 'Detalles' })
            : main.locator('aside')
          : main;
      await page.route(`**${endpoint}/${id}/publish`, (route) =>
        route.fulfill({
          status: 409,
          json: { error: { code: 'EDIT_CONFLICT', message: 'Prueba T59' } },
        }),
      );
      await startMotion(page);
      await panel
        .getByRole('button', { name: 'Publicar', exact: true })
        .click();
      const dialog = page.getByRole('dialog', {
        name: 'Hay cambios más recientes',
      });
      await expect(dialog).toBeVisible({ timeout: 30_000 });
      await axeAtRest(page);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expectMotion(page);
    } finally {
      expect(
        (
          await context.request.delete(
            `${endpoint}/${id}`,
            kind === 'album' ? { data: {} } : undefined,
          )
        ).status(),
      ).toBe(204);
    }
  });
}

test('confirmación nativa al salir del álbum @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const created = await context.request.post('/api/admin/albums', {
    data: { title: `T59 ${crypto.randomUUID()}` },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await context.newPage();
    await page.goto(`/admin/galeria/${id}`);
    const main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: 'Editar álbum' }),
    ).toBeVisible({ timeout: 30_000 });
    if (isMobile)
      await main.getByText('Datos del álbum', { exact: true }).click();
    await main
      .getByLabel('Título', { exact: true })
      .fill(`Cambio ${crypto.randomUUID()}`);
    if (isMobile)
      await page.getByRole('button', { name: 'Abrir menú' }).click();
    const trigger = page
      .getByRole('navigation', { name: 'Navegación del panel' })
      .getByRole('link', { name: 'Inicio', exact: true });
    await startMotion(page);
    const pending = page.waitForEvent('dialog');
    const click = trigger.click();
    const dialog = await pending;
    expect(dialog.type()).toBe('confirm');
    await dialog.dismiss();
    await click;
    await expect(page).toHaveURL(new RegExp(`/admin/galeria/${id}$`));
    await expectMotion(page);
  } finally {
    expect(
      (
        await context.request.delete(`/api/admin/albums/${id}`, { data: {} })
      ).status(),
    ).toBe(204);
  }
});
