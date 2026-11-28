import { auditLog } from '@fo/db';
import type { MediaItem } from '@fo/shared/dto';
import type { PostDetail, CategoryItem } from '@fo/shared/schemas/posts';
import type { AlbumDetail } from '@fo/shared/schemas/albums';
import type { SiteSettingsDetail } from '@fo/shared/schemas/settings';
import type { SocialLinkItem } from '@fo/shared/schemas/social';
import type { UserItem } from '@fo/shared/schemas/users';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  asAdmin,
  asEditor,
  installTurnstileMock,
  TEST_PASSWORD,
  TEST_CAPTCHA,
  cookieFrom,
  totp,
  type AuthFixture,
} from '../helpers/auth';
import { testDeps } from '../helpers/db';
import { uploadForm } from '../media/fixtures';
import {
  mountedRoutes,
  json,
  expectedAuthEndpoints,
  closedAuthRoutes,
  authTarget,
} from './routes';

const deps = testDeps();
let admin: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  mock = installTurnstileMock();
  admin = await asAdmin();
}, 120_000);
afterAll(() => mock.mockRestore());
const covered = new Set<string>();
const coveredAuth = new Set<string>();
async function read<T>(path: string): Promise<T> {
  const response = await admin.request(path);
  expect(response.status, path).toBe(200);
  return (await response.json()) as T;
}
async function mutation<T>(
  method: string,
  path: string,
  body: unknown,
  action: typeof auditLog.$inferSelect.action,
  entityType: typeof auditLog.$inferSelect.entityType,
  entityId?: string | null,
): Promise<T> {
  const before = new Set(
    (await deps.db.select().from(auditLog)).map((row) => row.id),
  );
  const response = await admin.request(
    path,
    body instanceof FormData ? { method, body } : json(method, body),
  );
  expect(response.status, `${method} ${path}`).toBe(
    method === 'DELETE' && !path.includes('/photos/')
      ? 204
      : method === 'POST' &&
          [
            '/api/admin/media',
            '/api/admin/posts',
            '/api/admin/albums',
            '/api/admin/users',
            '/api/admin/social-links',
          ].includes(path)
        ? 201
        : 200,
  );
  const result =
    response.status === 204
      ? undefined
      : ((await response.json()) as { id?: string });
  const entries = (await deps.db.select().from(auditLog)).filter(
    (row) => !before.has(row.id),
  );
  expect(entries, `${method} ${path}: audit row`).toHaveLength(1);
  expect(entries[0]).toMatchObject({
    userId: admin.user!.id,
    userEmail: admin.email,
    action,
    entityType,
    entityId: entityId === undefined ? result?.id : entityId,
  });
  const template = mountedRoutes()
    .sort((a, b) => (a.match(/:/g)?.length ?? 0) - (b.match(/:/g)?.length ?? 0))
    .find((route) => {
      if (!route.startsWith(`${method} `)) return false;
      return new RegExp(
        `^${route.slice(method.length + 1).replace(/:[A-Za-z]+/g, '[^/]+')}$`,
      ).test(path);
    });
  expect(template, path).toBeDefined();
  covered.add(template!);
  return result as T;
}

it('audits every successful admin mutation with its action, entity and actor', async () => {
  const base = '/api/admin';
  const categories = await read<CategoryItem[]>(`${base}/categories`);
  const category = categories[0]!;
  await mutation(
    'PATCH',
    `${base}/categories/${category.id}`,
    { name: 'Categoría endurecimiento', updatedAt: category.updatedAt },
    'update',
    'category',
    category.id,
  );
  const media = await mutation<MediaItem>(
    'POST',
    `${base}/media`,
    uploadForm(),
    'create',
    'media',
  );
  await mutation(
    'PATCH',
    `${base}/media/${media.id}`,
    { altText: 'Imagen de prueba' },
    'update',
    'media',
    media.id,
  );
  const doc = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'Texto de la nota.' }],
      },
    ],
  };
  let post = await mutation<PostDetail>(
    'POST',
    `${base}/posts`,
    {
      title: 'Nota auditada',
      excerpt: 'Resumen',
      contentJson: doc,
      categoryId: category.id,
      coverMediaId: media.id,
    },
    'create',
    'post',
  );
  post = await mutation<PostDetail>(
    'PATCH',
    `${base}/posts/${post.id}`,
    { title: 'Nota editada', updatedAt: post.updatedAt },
    'update',
    'post',
    post.id,
  );
  for (const transition of [
    'publish',
    'unpublish',
    'archive',
    'restore',
  ] as const) {
    await mutation(
      'POST',
      `${base}/posts/${post.id}/${transition}`,
      {},
      transition === 'restore' ? 'update' : transition,
      'post',
      post.id,
    );
  }
  await mutation(
    'DELETE',
    `${base}/posts/${post.id}`,
    {},
    'delete',
    'post',
    post.id,
  );
  let album = await mutation<AlbumDetail>(
    'POST',
    `${base}/albums`,
    { title: 'Álbum auditado' },
    'create',
    'album',
  );
  album = await mutation<AlbumDetail>(
    'PATCH',
    `${base}/albums/${album.id}`,
    { description: 'Descripción', updatedAt: album.updatedAt },
    'update',
    'album',
    album.id,
  );
  await mutation(
    'POST',
    `${base}/albums/${album.id}/photos`,
    { mediaIds: [media.id] },
    'update',
    'album',
    album.id,
  );
  await mutation(
    'PATCH',
    `${base}/albums/${album.id}/photos/order`,
    { mediaIds: [media.id] },
    'update',
    'album',
    album.id,
  );
  await mutation(
    'PATCH',
    `${base}/albums/${album.id}/photos/${media.id}`,
    { caption: 'Pie auditado' },
    'update',
    'album',
    album.id,
  );
  for (const transition of [
    'publish',
    'unpublish',
    'archive',
    'restore',
  ] as const) {
    await mutation(
      'POST',
      `${base}/albums/${album.id}/${transition}`,
      {},
      transition === 'restore' ? 'update' : transition,
      'album',
      album.id,
    );
  }
  await mutation(
    'DELETE',
    `${base}/albums/${album.id}/photos/${media.id}`,
    {},
    'update',
    'album',
    album.id,
  );
  await mutation(
    'DELETE',
    `${base}/albums/${album.id}`,
    {},
    'delete',
    'album',
    album.id,
  );
  await mutation(
    'DELETE',
    `${base}/media/${media.id}`,
    {},
    'delete',
    'media',
    media.id,
  );
  const social = await mutation<SocialLinkItem>(
    'POST',
    `${base}/social-links`,
    { platform: 'facebook', url: 'https://facebook.com/example' },
    'create',
    'social_link',
  );
  await mutation(
    'PATCH',
    `${base}/social-links/${social.id}`,
    { label: 'Página' },
    'update',
    'social_link',
    social.id,
  );
  await mutation(
    'PUT',
    `${base}/social-links/order`,
    { ids: [social.id] },
    'update',
    'social_link',
    null,
  );
  await mutation(
    'DELETE',
    `${base}/social-links/${social.id}`,
    {},
    'delete',
    'social_link',
    social.id,
  );
  const settings = await read<SiteSettingsDetail>(`${base}/settings`);
  const { siteName, tagline, hero, about, contact, privacy, seo, updatedAt } =
    settings;
  await mutation(
    'PUT',
    `${base}/settings`,
    {
      siteName,
      tagline,
      hero: {
        title: hero.title,
        subtitle: hero.subtitle,
        mediaId: hero.mediaId,
        ctaLabel: hero.ctaLabel,
        ctaUrl: hero.ctaUrl,
      },
      about: {
        title: about.title,
        contentJson: about.contentJson,
        mediaId: about.mediaId,
      },
      contact,
      privacy: { contentJson: privacy.contentJson },
      seo: {
        title: seo.title,
        description: seo.description,
        ogMediaId: seo.ogMediaId,
      },
      updatedAt,
    },
    'update',
    'site_settings',
    '1',
  );
  const user = await mutation<UserItem>(
    'POST',
    `${base}/users`,
    {
      name: 'Cuenta auditada',
      email: `${crypto.randomUUID()}@example.test`,
      password: TEST_PASSWORD,
      role: 'editor',
    },
    'create',
    'user',
  );
  await mutation(
    'PUT',
    `${base}/users/${user.id}/role`,
    { role: 'admin' },
    'role_change',
    'user',
    user.id,
  );
  await mutation(
    'POST',
    `${base}/users/${user.id}/ban`,
    {},
    'ban',
    'user',
    user.id,
  );
  await mutation(
    'POST',
    `${base}/users/${user.id}/unban`,
    {},
    'unban',
    'user',
    user.id,
  );
  await mutation(
    'POST',
    `${base}/users/${user.id}/password`,
    { password: TEST_PASSWORD },
    'update',
    'user',
    user.id,
  );
  const expected = mountedRoutes().filter((route) =>
    /^(POST|PATCH|PUT|DELETE) \/api\/admin\//.test(route),
  );
  expect([...covered].sort()).toEqual(expected);
}, 120_000);

describe('audit of account mutations outside /api/admin (CA-18)', () => {
  // Each fixture is independent so a failing assertion cannot mask another
  // account mutation or invalidate its session.
  const cases = [
    ['two-factor/enable', { password: TEST_PASSWORD }],
    [
      'change-password',
      {
        currentPassword: TEST_PASSWORD,
        newPassword: 'TEST_ONLY_changed_password_123',
      },
    ],
    ['revoke-other-sessions', {}],
  ] as const;
  for (const [path, body] of cases) {
    it(`audits POST /api/auth/${path}`, async () => {
      const actor = await asEditor();
      if (path === 'revoke-other-sessions') {
        const other = await actor.request('/api/auth/sign-in/email', {
          ...json('POST', { email: actor.email, password: TEST_PASSWORD }),
          headers: {
            'content-type': 'application/json',
            'x-captcha-response': TEST_CAPTCHA,
          },
        });
        expect(other.status).toBe(200);
      }
      const before = new Set(
        (await deps.db.select().from(auditLog)).map((row) => row.id),
      );
      const response = await actor.request(`/api/auth/${path}`, {
        ...json('POST', body),
        headers: {
          'content-type': 'application/json',
          'x-captcha-response': TEST_CAPTCHA,
        },
      });
      expect(response.status).toBe(200);
      const added = (await deps.db.select().from(auditLog)).filter(
        (row) => !before.has(row.id),
      );
      expect(added).toContainEqual(
        expect.objectContaining({
          userId: actor.user!.id,
          action: 'update',
          entityType: path === 'revoke-other-sessions' ? 'session' : 'user',
        }),
      );
      coveredAuth.add(`POST /api/auth/${path}`);
    });
  }
});

it('audits 2FA enrollment confirmation and disabling for an editor', async () => {
  const actor = await asEditor();
  const enrollment = await actor.request(
    '/api/auth/two-factor/enable',
    json('POST', { password: TEST_PASSWORD }),
  );
  expect(enrollment.status).toBe(200);
  const data = (await enrollment.json()) as { totpURI: string };
  const secret = new URL(data.totpURI).searchParams.get('secret')!;
  let before = new Set(
    (await deps.db.select().from(auditLog)).map((row) => row.id),
  );
  const verified = await actor.request(
    '/api/auth/two-factor/verify-totp',
    json('POST', { code: await totp(secret) }),
  );
  expect(verified.status).toBe(200);
  actor.cookie = cookieFrom(verified, actor.cookie);
  const confirmed = (await deps.db.select().from(auditLog)).filter(
    (row) => !before.has(row.id),
  );
  // Soft assertions keep both independent omissions visible in this flow.
  expect.soft(confirmed).toContainEqual(
    expect.objectContaining({
      userId: actor.user!.id,
      action: 'update',
      entityType: 'user',
      entityId: actor.user!.id,
    }),
  );
  before = new Set(
    (await deps.db.select().from(auditLog)).map((row) => row.id),
  );
  const disabled = await actor.request(
    '/api/auth/two-factor/disable',
    json('POST', { password: TEST_PASSWORD }),
  );
  expect(disabled.status).toBe(200);
  expect(
    (await deps.db.select().from(auditLog)).filter(
      (row) => !before.has(row.id),
    ),
  ).toContainEqual(
    expect.objectContaining({
      userId: actor.user!.id,
      action: 'update',
      entityType: 'user',
      entityId: actor.user!.id,
    }),
  );
  coveredAuth.add('POST /api/auth/two-factor/verify-totp');
  coveredAuth.add('POST /api/auth/two-factor/disable');
});

it('audits login, logout and second-factor login with TOTP and backup codes', async () => {
  const actor = await asAdmin();
  async function auditRequest(
    path: string,
    body: unknown,
    action: 'login' | 'logout',
    captcha = false,
  ) {
    const before = new Set(
      (await deps.db.select().from(auditLog)).map((row) => row.id),
    );
    const response = await actor.request(`/api/auth/${path}`, {
      ...json('POST', body),
      headers: {
        'content-type': 'application/json',
        ...(captcha ? { 'x-captcha-response': TEST_CAPTCHA } : {}),
      },
    });
    expect(response.status, path).toBe(200);
    actor.cookie = cookieFrom(response, actor.cookie);
    const added = (await deps.db.select().from(auditLog)).filter(
      (row) => !before.has(row.id),
    );
    expect(added, path).toHaveLength(1);
    expect(added[0]).toMatchObject({
      action,
      entityType: 'session',
      userId: actor.user!.id,
      userEmail: actor.email,
    });
    coveredAuth.add(`POST /api/auth/${path}`);
    if (action === 'login') {
      const session = await actor.request('/api/auth/get-session');
      const data = (await session.json()) as { session: { id: string } };
      expect(added[0]!.entityId).toBe(data.session.id);
    }
  }
  for (const factor of ['verify-totp', 'verify-backup-code']) {
    await auditRequest('sign-out', {}, 'logout');
    actor.cookie = '';
    const login = await actor.request('/api/auth/sign-in/email', {
      ...json('POST', { email: actor.email, password: TEST_PASSWORD }),
      headers: {
        'content-type': 'application/json',
        'x-captcha-response': TEST_CAPTCHA,
      },
    });
    expect(login.status).toBe(200);
    expect(await login.json()).toMatchObject({ twoFactorRedirect: true });
    actor.cookie = cookieFrom(login);
    await auditRequest(
      `two-factor/${factor}`,
      {
        code:
          factor === 'verify-totp'
            ? await totp(actor.totpSecret!)
            : actor.backupCodes![0],
      },
      'login',
    );
  }
  const plain = await asEditor();
  const before = new Set(
    (await deps.db.select().from(auditLog)).map((row) => row.id),
  );
  const login = await plain.request('/api/auth/sign-in/email', {
    ...json('POST', { email: plain.email, password: TEST_PASSWORD }),
    headers: {
      'content-type': 'application/json',
      'x-captcha-response': TEST_CAPTCHA,
    },
  });
  expect(login.status).toBe(200);
  expect(
    (await deps.db.select().from(auditLog)).filter(
      (row) => !before.has(row.id),
    ),
  ).toContainEqual(
    expect.objectContaining({
      action: 'login',
      entityType: 'session',
      userId: plain.user!.id,
    }),
  );
  coveredAuth.add('POST /api/auth/sign-in/email');
}, 120_000);

it('covers exactly the S-13 allowed auth mutations with audited success flows', () => {
  expect([...coveredAuth].sort()).toEqual(
    expectedAuthEndpoints.filter((endpoint) => endpoint.startsWith('POST ')),
  );
});

describe('non-contract auth mutations are closed without audit effects', () => {
  for (const { name, method, path } of closedAuthRoutes.filter(
    ({ method }) => !['GET', 'HEAD', 'OPTIONS'].includes(method),
  )) {
    it(`${name}: ${method} ${path} → 404 without audit effects`, async () => {
      const actor = await asEditor();
      const before = await deps.db.select().from(auditLog);
      const response = await actor.request(authTarget(path), json(method));
      expect(response.status).toBe(404);
      expect(await deps.db.select().from(auditLog)).toEqual(before);
    });
  }
});
