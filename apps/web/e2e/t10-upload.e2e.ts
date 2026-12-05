import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

const validItem = {
  id: 'test',
  r2Key: 'test',
  thumbR2Key: 'thumb',
  url: '/media/test',
  thumbUrl: '/media/thumb',
  originalName: 'foto.webp',
  mimeType: 'image/webp',
  sizeBytes: 10,
  width: 24,
  height: 12,
  altText: '',
  credit: null,
  uploadedBy: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

test('sube imágenes comprimidas y permite reintentar errores @axe', async ({
  page,
}) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  let count = 0;
  await page.route('**/api/admin/media', async (route) => {
    count++;
    if (count === 1)
      await route.fulfill({
        status: 413,
        json: {
          error: {
            code: 'PAYLOAD_TOO_LARGE',
            message: 'La imagen es demasiado grande.',
          },
        },
      });
    else await route.fulfill({ status: 201, json: validItem });
  });
  await page.goto('/dev/ui#t10');
  const section = page.locator('#t10');
  const png = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 24;
    canvas.height = 12;
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((result) => resolve(result!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await section.locator('input[type=file]').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(png),
  });
  await expect(
    section.getByText('La imagen es demasiado grande.', { exact: false }),
  ).toBeVisible();
  await section.getByRole('button', { name: 'Reintentar' }).click();
  await expect(section.getByText('Lista', { exact: true })).toBeVisible();
  expect(count).toBe(2);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  for (const button of await section.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  await expectNoAxeViolations(page);
});

test('comprime una foto grande con orientación EXIF y elimina metadatos', async ({
  page,
}) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  await page.goto('/dev/ui#t10');
  await page.locator('#t10 input').waitFor({ state: 'attached' });
  const result = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 4000;
    canvas.height = 3000;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = 'red';
    ctx.fillRect(0, 0, 2000, 3000);
    ctx.fillStyle = 'blue';
    ctx.fillRect(2000, 0, 2000, 3000);
    const source = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), 'image/jpeg', 0.9),
    );
    const bytes = new Uint8Array(await source.arrayBuffer());
    // APP1 EXIF con orientación 6, antes del primer segmento JPEG.
    const exif = new Uint8Array([
      0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, 73, 73, 42, 0, 8, 0, 0, 0, 1,
      0, 0x12, 1, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0,
    ]);
    const file = new File(
      [bytes.slice(0, 2), exif, bytes.slice(2)],
      'original.jpg',
      { type: 'image/jpeg' },
    );
    const compressImage = (
      window as unknown as {
        t10CompressImage: typeof import('../src/lib/components/admin/media/compress').compressImage;
      }
    ).t10CompressImage;
    const compressed = await compressImage(file);
    const thumb = await createImageBitmap(compressed.thumbnail);
    const output = new Uint8Array(await compressed.image.arrayBuffer());
    const metadata = new TextDecoder().decode(output).includes('Exif');
    const answer = {
      width: compressed.width,
      height: compressed.height,
      thumbWidth: thumb.width,
      thumbHeight: thumb.height,
      size: output.length,
      type: compressed.image.type,
      metadata,
    };
    thumb.close();
    return answer;
  });
  expect(result).toMatchObject({
    width: 1440,
    height: 1920,
    thumbWidth: 300,
    thumbHeight: 400,
    type: 'image/webp',
    metadata: false,
  });
  expect(result.size).toBeLessThanOrEqual(5 * 1024 * 1024);
});

test('limita la cola a tres y cancela sin iniciar el cuarto antes de tiempo', async ({
  page,
}) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  let started = 0;
  await page.route('**/api/admin/media', async (route) => {
    started++;
    await new Promise((resolve) => setTimeout(resolve, 10000));
    await route
      .fulfill({ status: 201, json: validItem })
      .catch(() => undefined);
  });
  await page.goto('/dev/ui#t10');
  const section = page.locator('#t10');
  const data = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 20;
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  const file = {
    name: 'duplicada.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data),
  };
  await section
    .locator('input[type=file]')
    .setInputFiles([file, file, file, file]);
  await expect.poll(() => started).toBe(3);
  await expect(section.getByText('En cola', { exact: true })).toBeVisible();
  await section.getByRole('button', { name: 'Cancelar' }).first().click();
  await expect(section.getByText('Cancelada', { exact: true })).toBeVisible();
  await expect.poll(() => started).toBe(4);
});

test('usa JPEG si WebP no está disponible y rechaza archivo vacío', async ({
  page,
}) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  await page.goto('/dev/ui#t10');
  await page.locator('#t10 input').waitFor({ state: 'attached' });
  const result = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 10;
    const png = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), 'image/png'),
    );
    const compressImage = (
      window as unknown as {
        t10CompressImage: typeof import('../src/lib/components/admin/media/compress').compressImage;
      }
    ).t10CompressImage;
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (type === 'image/webp') callback(null);
      else original.call(this, callback, type, quality);
    };
    try {
      const compressed = await compressImage(
        new File([png], 'pequena.png', { type: 'image/png' }),
      );
      const thumb = await createImageBitmap(compressed.thumbnail);
      const resultBitmap = await createImageBitmap(compressed.image);
      const check = document.createElement('canvas');
      check.width = 20;
      check.height = 10;
      const resultContext = check.getContext('2d')!;
      resultContext.drawImage(resultBitmap, 0, 0);
      resultBitmap.close();
      const pixel = Array.from(resultContext.getImageData(0, 0, 1, 1).data);
      let rejectsEmpty = false;
      try {
        await compressImage(new File([], 'vacia.jpg', { type: 'image/jpeg' }));
      } catch {
        rejectsEmpty = true;
      }
      const answer = {
        type: compressed.image.type,
        width: compressed.width,
        height: compressed.height,
        thumbWidth: thumb.width,
        thumbHeight: thumb.height,
        rejectsEmpty,
        pixel,
      };
      thumb.close();
      return answer;
    } finally {
      HTMLCanvasElement.prototype.toBlob = original;
    }
  });
  expect(result).toEqual({
    pixel: [255, 255, 255, 255],
    type: 'image/jpeg',
    width: 20,
    height: 10,
    thumbWidth: 20,
    thumbHeight: 10,
    rejectsEmpty: true,
  });
});

for (const [status, code, serverMessage, expected] of [
  [400, 'VALIDATION_ERROR', 'Revisa los datos.', 'Revisa los datos.'],
  [
    415,
    'UNSUPPORTED_MEDIA_TYPE',
    'Formato incompatible.',
    'Formato incompatible.',
  ],
  [
    401,
    'UNAUTHENTICATED',
    'Sesión terminada.',
    'Tu sesión terminó. Inicia sesión de nuevo.',
  ],
  [429, 'RATE_LIMITED', 'Espera.', 'Demasiados intentos. Espera un momento.'],
] as const) {
  test(`muestra error ${status} por archivo`, async ({ page }) => {
    test.skip(
      process.env.FO_PREVIEW === '1',
      'El catálogo solo existe en desarrollo',
    );
    await page.route('**/api/admin/media', (route) =>
      route.fulfill({
        status,
        json: { error: { code, message: serverMessage } },
      }),
    );
    await page.goto('/dev/ui#t10');
    const section = page.locator('#t10');
    const data = await page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 10;
      canvas.height = 10;
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((value) => resolve(value!), 'image/png'),
      );
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    });
    await section.locator('input[type=file]').setInputFiles({
      name: 'foto.png',
      mimeType: 'image/png',
      buffer: Buffer.from(data),
    });
    await expect(section.getByText(expected, { exact: false })).toBeVisible();
    await expect(
      section.getByRole('button', { name: 'Reintentar' }),
    ).toBeVisible();
  });
}

test('conserva transparencia WebP y comunica HEIC no decodificable', async ({
  page,
}) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  await page.goto('/dev/ui#t10');
  await page.locator('#t10 input').waitFor({ state: 'attached' });
  const result = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 10;
    canvas.height = 10;
    const png = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), 'image/png'),
    );
    const compressImage = (
      window as unknown as {
        t10CompressImage: typeof import('../src/lib/components/admin/media/compress').compressImage;
      }
    ).t10CompressImage;
    const data = await compressImage(
      new File([png], 'transparente.png', { type: 'image/png' }),
    );
    const bitmap = await createImageBitmap(data.image);
    const output = document.createElement('canvas');
    output.width = 10;
    output.height = 10;
    const context = output.getContext('2d')!;
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    return context.getImageData(0, 0, 1, 1).data[3];
  });
  expect(result).toBe(0);
  const section = page.locator('#t10');
  await section.locator('input[type=file]').setInputFiles({
    name: 'foto.heic',
    mimeType: 'image/heic',
    buffer: Buffer.from('no es una imagen'),
  });
  await expect(section.getByText('Si es HEIC', { exact: false })).toBeVisible();
});

test('cancela durante la preparación sin iniciar la subida', async ({
  page,
}) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  await page.addInitScript(() => {
    const original = window.createImageBitmap;
    window.createImageBitmap = ((
      ...args: Parameters<typeof createImageBitmap>
    ) =>
      new Promise((resolve) =>
        setTimeout(() => resolve(original(...args)), 1000),
      )) as typeof createImageBitmap;
  });
  let requests = 0;
  await page.route('**/api/admin/media', (route) => {
    requests++;
    return route.abort();
  });
  await page.goto('/dev/ui#t10');
  const section = page.locator('#t10');
  const data = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 10;
    canvas.height = 10;
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await section.locator('input[type=file]').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data),
  });
  await expect(section.getByText('Preparando imagen')).toBeVisible();
  await section.getByRole('button', { name: 'Cancelar' }).click();
  await expect(section.getByText('Cancelada')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(requests).toBe(0);
});

test('aborta la subida al desmontar el componente', async ({ page }) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  await page.addInitScript(() => {
    const abort = XMLHttpRequest.prototype.abort;
    XMLHttpRequest.prototype.abort = function () {
      sessionStorage.setItem('t10-abort', 'si');
      return abort.call(this);
    };
  });
  await page.route('**/api/admin/media', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await route.abort().catch(() => undefined);
  });
  await page.goto('/dev/ui#t10');
  const section = page.locator('#t10');
  const data = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 10;
    canvas.height = 10;
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await section.locator('input[type=file]').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data),
  });
  await expect(section.getByText('Subiendo', { exact: true })).toBeVisible();
  await page.evaluate(() => {
    const link = document.createElement('a');
    link.href = '/';
    link.textContent = 'Salir';
    document.body.append(link);
    link.click();
  });
  await page.waitForURL('/');
  expect(await page.evaluate(() => sessionStorage.getItem('t10-abort'))).toBe(
    'si',
  );
});

test('un lote de 30 conserva miniaturas comprimidas y entrega los resultados', async ({
  page,
}) => {
  const item = {
    id: 'uno',
    r2Key: 'uno',
    thumbR2Key: 'thumb',
    url: '/media/uno',
    thumbUrl: '/media/thumb',
    originalName: 'asamblea.webp',
    mimeType: 'image/webp',
    sizeBytes: 10,
    width: 10,
    height: 10,
    altText: '',
    credit: null,
    uploadedBy: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
  let requests = 0;
  await page.route('**/api/admin/media', async (route) => {
    requests++;
    expect(route.request().postData() ?? '').toContain('asamblea.webp');
    await route.fulfill({ status: 201, json: item });
  });
  await page.goto('/dev/ui?throw-callback#t10');
  await page.evaluate(() => {
    (window as unknown as { results: unknown[] }).results = [];
    window.addEventListener('t10-result', (event) =>
      (window as unknown as { results: unknown[] }).results.push(
        (event as CustomEvent).detail,
      ),
    );
  });
  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 10;
    canvas.height = 10;
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((v) => resolve(v!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  const file = {
    name: 'asamblea.png',
    mimeType: 'image/png',
    buffer: Buffer.from(bytes),
  };
  await page
    .locator('#t10 input')
    .setInputFiles(Array.from({ length: 30 }, () => file));
  await expect.poll(() => requests).toBe(30);
  await expect(page.locator('#t10 img')).toHaveCount(30);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as unknown as {
              results: { kind: string; data: { uploaded: unknown[] } }[];
            }
          ).results.find((x) => x.kind === 'batch')?.data.uploaded.length,
      ),
    )
    .toBe(30);
  await page
    .locator('#t10 button')
    .filter({ hasText: 'Quitar' })
    .first()
    .click();
  await expect(page.locator('#t10 img')).toHaveCount(29);
});

test('selección única informa cuando recibe varias imágenes', async ({
  page,
}) => {
  await page.route('**/api/admin/media', (route) =>
    route.fulfill({ status: 401, json: {} }),
  );
  await page.goto('/dev/ui?single#t10');
  await page.evaluate(() => {
    (window as unknown as { events: string[] }).events = [];
    window.addEventListener('t10-result', (event) =>
      (window as unknown as { events: string[] }).events.push(
        (event as CustomEvent).detail.kind,
      ),
    );
  });
  const bytes = await page.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 2;
    c.height = 2;
    const blob = await new Promise<Blob>((resolve) =>
      c.toBlob((v) => resolve(v!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await page.locator('#t10 [role=group]').dispatchEvent('drop', {
    dataTransfer: await page.evaluateHandle((data) => {
      const dt = new DataTransfer();
      dt.items.add(
        new File([new Uint8Array(data)], 'foto.png', { type: 'image/png' }),
      );
      dt.items.add(
        new File([new Uint8Array(data)], 'otra.png', { type: 'image/png' }),
      );
      return dt;
    }, bytes),
  });
  await expect(
    page.getByText('Solo se usará la primera imagen.'),
  ).toBeVisible();
  await expect(page.locator('#t10 li')).toHaveCount(1);
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { events: string[] }).events),
    )
    .toEqual(['session', 'batch']);
});

test('informa respuestas exitosas no confirmadas sin permitir reintentar', async ({
  page,
}) => {
  await page.route('**/api/admin/media', (route) =>
    route.fulfill({ status: 201, json: { id: 'test' } }),
  );
  await page.goto('/dev/ui#t10');
  await page.evaluate(() => {
    (window as unknown as { results: unknown[] }).results = [];
    window.addEventListener('t10-result', (event) =>
      (window as unknown as { results: unknown[] }).results.push(
        (event as CustomEvent).detail,
      ),
    );
  });
  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 10;
    canvas.height = 10;
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((v) => resolve(v!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  const section = page.locator('#t10');
  await section.locator('input[type=file]').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(bytes),
  });
  await expect(
    section.getByText('La imagen pudo guardarse', { exact: false }),
  ).toContainText('foto.webp');
  await expect(
    section.getByText('Búscala en Imágenes por su nombre:', { exact: false }),
  ).toBeVisible();
  await expect(section.getByText('Lista', { exact: true })).toHaveCount(0);
  await expect(section.getByRole('button', { name: 'Reintentar' })).toHaveCount(
    0,
  );
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { results: { kind: string; data: unknown }[] })
            .results,
      ),
    )
    .toEqual([
      {
        kind: 'batch',
        data: {
          uploaded: [],
          errors: [],
          cancelled: [],
          unconfirmed: ['foto.webp'],
        },
      },
    ]);
  await section.getByRole('button', { name: 'Quitar' }).click();
  await expect(
    section.getByText('La imagen pudo guardarse', { exact: false }),
  ).toHaveCount(0);
});
