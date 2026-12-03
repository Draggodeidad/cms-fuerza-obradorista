import { test, expect } from './fixtures/test';

const id = '01900000-0000-7000-8000-000000000001';
const photoId = '01900000-0000-7000-8000-000000000002';
const photo = {
  id: photoId,
  r2Key: 'example',
  thumbR2Key: 'example',
  url: '/media/example',
  thumbUrl: '/media/example',
  originalName: 'foto.jpg',
  mimeType: 'image/jpeg',
  sizeBytes: 10,
  width: 100,
  height: 100,
  altText: '',
  credit: null,
  uploadedBy: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  caption: '',
  sortOrder: 0,
};
const album = {
  id,
  title: 'Asamblea',
  slug: 'asamblea',
  description: '',
  status: 'published',
  cover: null,
  eventDate: null,
  location: null,
  publishedAt: null,
  createdAt: photo.createdAt,
  updatedAt: photo.updatedAt,
  coverMediaId: null,
  createdBy: null,
  updatedBy: null,
  photos: [photo],
};

test.use({ storageState: 'e2e/.auth/admin.json' });
test('requisitos del listado se consumen y la última foto publicada se protege', async ({
  page,
}) => {
  await page.route(`**/api/admin/albums/${id}*`, (route) =>
    route.fulfill({ json: album }),
  );
  await page.addInitScript(
    ({ albumId, mediaId }) => {
      sessionStorage.setItem(
        `fo:publish-missing:${albumId}`,
        JSON.stringify([{ field: 'altText', mediaId }]),
      );
    },
    { albumId: id, mediaId: photoId },
  );
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  await expect(
    main.getByText('Un álbum publicado debe conservar al menos una foto.'),
  ).toBeVisible();
  await expect(
    main.getByRole('button', { name: 'Quitar del álbum' }),
  ).toBeDisabled();
  await main.getByRole('link', { name: 'Texto alternativo' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Editar texto alternativo y crédito' }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      (albumId) => sessionStorage.getItem(`fo:publish-missing:${albumId}`),
      id,
    ),
  ).toBeNull();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('guarda solo los campos cambiados con la versión leída', async ({
  page,
  isMobile,
}) => {
  let body: Record<string, unknown> | undefined;
  await page.route(`**/api/admin/albums/${id}*`, async (route) => {
    if (route.request().method() === 'PATCH') {
      body = route.request().postDataJSON();
      return route.fulfill({ json: { ...album, ...body } });
    }
    return route.fulfill({ json: album });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  if (isMobile)
    await main.getByText('Datos del álbum', { exact: true }).click();
  await main.getByLabel('Título', { exact: true }).fill('Nueva asamblea');
  await main.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect
    .poll(() => body)
    .toEqual({ title: 'Nueva asamblea', updatedAt: album.updatedAt });
});
