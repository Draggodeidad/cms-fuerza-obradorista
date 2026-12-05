import { test, expect } from './fixtures/test';

const id = '01900000-0000-7000-8000-000000000001';
const one = '01900000-0000-7000-8000-000000000002';
const two = '01900000-0000-7000-8000-000000000003';
const media = (id: string, name: string) => ({
  id,
  r2Key: id,
  thumbR2Key: id,
  url: '/media/example',
  thumbUrl: '/media/example',
  originalName: name,
  mimeType: 'image/jpeg',
  sizeBytes: 10,
  width: 100,
  height: 100,
  altText: name,
  credit: null,
  uploadedBy: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});
const photos = [media(one, 'primera.jpg'), media(two, 'segunda.jpg')].map(
  (item, index) => ({ ...item, caption: '', sortOrder: index }),
);
const album = {
  id,
  title: 'Asamblea',
  slug: 'asamblea',
  description: '',
  status: 'draft',
  cover: null,
  eventDate: null,
  location: null,
  publishedAt: null,
  createdAt: photos[0]!.createdAt,
  updatedAt: photos[0]!.updatedAt,
  coverMediaId: null,
  createdBy: null,
  updatedBy: null,
  photos,
};
test.use({ storageState: 'e2e/.auth/admin.json' });

test('biblioteca excluye fotos existentes y muestra duplicado de servidor', async ({
  page,
}) => {
  const third = media('01900000-0000-7000-8000-000000000004', 'tercera.jpg');
  await page.route('**/api/admin/media?*', (route) =>
    route.fulfill({
      json: { items: [photos[0], third], total: 2, page: 1, pageSize: 20 },
    }),
  );
  await page.route(`**/api/admin/albums/${id}**`, (route) => {
    if (route.request().method() === 'POST')
      return route.fulfill({
        status: 400,
        headers: { 'x-request-id': 'duplicada-t23' },
        json: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Una imagen seleccionada ya está en el álbum.',
          },
        },
      });
    return route.fulfill({ json: album });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  await main
    .getByRole('button', { name: 'Agregar desde la biblioteca' })
    .click();
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await expect(
    picker.getByRole('button', { name: /primera\.jpg.*Ya agregada/ }),
  ).toBeDisabled();
  await picker
    .getByRole('button', { name: 'tercera.jpg', exact: true })
    .click();
  await picker.getByRole('button', { name: 'Confirmar selección' }).click();
  await expect(main.getByRole('alert')).toContainText(
    'Una imagen seleccionada ya está en el álbum.',
  );
  await expect(main.getByRole('alert')).toContainText('duplicada-t23');
});

test('orden incompleto muestra error y conserva orden anterior', async ({
  page,
}) => {
  await page.route(`**/api/admin/albums/${id}**`, (route) =>
    route.request().method() === 'PATCH'
      ? route.fulfill({
          status: 400,
          json: {
            error: {
              code: 'VALIDATION_ERROR',
              message:
                'El orden debe incluir exactamente todas las fotos del álbum.',
            },
          },
        })
      : route.fulfill({ json: album }),
  );
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  await main
    .locator(`[data-item-id="${one}"]`)
    .getByRole('button', { name: /Mover después/ })
    .click();
  await expect(main.getByRole('alert')).toContainText(
    'El orden debe incluir exactamente todas las fotos del álbum.',
  );
  await expect
    .poll(() =>
      main
        .locator('[data-item-id]')
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute('data-item-id')),
        ),
    )
    .toEqual([one, two]);
});
