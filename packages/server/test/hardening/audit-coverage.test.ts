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

// Vite enumerates actual exports, including aliases, arrow functions and new
// service files. A new export must be classified even if it omits auditing.
const serviceModules = import.meta.glob<Record<string, unknown>>(
  '../../src/modules/**/*service.ts',
  { eager: true },
);
const sourceFiles = import.meta.glob<string>('../../src/**/*.ts', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const atomicFiles = {
  ...import.meta.glob<string>('../audit-atomic/*.test.ts', {
    eager: true,
    query: '?raw',
    import: 'default',
  }),
  ...import.meta.glob<string>('../rerender/*.test.ts', {
    eager: true,
    query: '?raw',
    import: 'default',
  }),
};
const rollbackSuites = {
  'rerender/posts': '%s: audit failure rolls back post rerender',
  'rerender/settings': '%s: audit failure rolls back settings rerender',
  posts: '%s: audit failure returns 500 and rolls back all domain rows',
  albums: '%s: audit failure returns 500 and rolls back the whole mutation',
  media: '%s: HTTP audit failure rolls back D1 and emits no event (CA-19)',
  'social-settings':
    '%s: audit failure returns 500 and rolls back every D1 change',
} as const;
// function -> test file -> parameterized rollback case(s).
const atomicCoverage = [
  ['posts/service.ts', 'rerenderPosts', 'rerender/posts', ['rerender-posts']],
  [
    'settings/service.ts',
    'rerenderSettings',
    'rerender/settings',
    ['rerender-settings'],
  ],
  [
    'posts/service.ts',
    'createPost',
    'posts',
    ['create-generated', 'create-explicit'],
  ],
  [
    'posts/service.ts',
    'updatePost',
    'posts',
    ['update-draft', 'update-redirect'],
  ],
  [
    'posts/service.ts',
    'transitionPost',
    'posts',
    ['publish', 'unpublish', 'archive', 'restore'],
  ],
  ['posts/service.ts', 'deletePost', 'posts', ['delete']],
  ['posts/categories.service.ts', 'renameCategory', 'posts', ['rename']],
  ['albums/service.ts', 'createAlbum', 'albums', ['create']],
  ['albums/service.ts', 'updateAlbum', 'albums', ['update']],
  [
    'albums/service.ts',
    'transitionAlbum',
    'albums',
    ['publish', 'unpublish', 'archive', 'restore'],
  ],
  ['albums/service.ts', 'deleteAlbum', 'albums', ['delete']],
  ['albums/service.ts', 'addPhotos', 'albums', ['add']],
  ['albums/service.ts', 'orderPhotos', 'albums', ['order', 'emptyOrder']],
  ['albums/service.ts', 'updatePhoto', 'albums', ['caption']],
  ['albums/service.ts', 'removePhoto', 'albums', ['remove']],
  ['media/service.ts', 'uploadMedia', 'media', ['upload']],
  ['media/service.ts', 'patchMedia', 'media', ['patch']],
  ['media/service.ts', 'deleteMedia', 'media', ['delete']],
  ['social/service.ts', 'createSocialLink', 'social-settings', ['create']],
  ['social/service.ts', 'updateSocialLink', 'social-settings', ['update']],
  ['social/service.ts', 'deleteSocialLink', 'social-settings', ['delete']],
  ['social/service.ts', 'reorderSocialLinks', 'social-settings', ['reorder']],
  ['settings/service.ts', 'updateSettings', 'social-settings', ['settings']],
] as const;
const readOnlyExports: Record<string, readonly string[]> = {
  'posts/service.ts': ['getPost', 'listPosts'],
  'posts/categories.service.ts': ['toCategory', 'listCategories'],
  'posts/public-service.ts': [
    'listPublishedPosts',
    'listCategories',
    'getHomePosts',
    'getPostBySlug',
    'listSitemapEntries',
    'listRssItems',
  ],
  'albums/service.ts': ['listAlbums', 'getAlbum'],
  'albums/public-service.ts': [
    'listPublishedAlbums',
    'getLatestAlbums',
    'getAlbumBySlug',
    'listSitemapEntries',
  ],
  'media/service.ts': [
    'getMediaByIds',
    'getMedia',
    'listMedia',
    'getMediaUsage',
    'getPublicMedia',
  ],
  'social/service.ts': ['listSocialLinks'],
  'social/public-service.ts': ['listVisibleSocialLinks'],
  'settings/service.ts': ['getSettings'],
  'settings/public-service.ts': ['getSiteSettings', 'getPrivacyNotice'],
};

// This conservative lexer ignores comments and keeps literals whole, so examples
// in comments/strings cannot masquerade as calls or test registrations. It is
// deliberately not a TS interpreter: unknown case-table shapes fail closed.
function tokens(source: string): string[] {
  return (
    source.match(
      /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[A-Za-z_$][\w$]*|[^\s]/g,
    ) ?? []
  ).filter((token) => !token.startsWith('//') && !token.startsWith('/*'));
}
function literal(token: string) {
  return /^(?:'|")/.test(token) ? token.slice(1, -1) : undefined;
}
function arrayAt(input: string[], start: number): string[] {
  if (input[start] !== '[')
    throw new Error('Expected literal rollback case table');
  let depth = 0;
  for (let end = start; end < input.length; end++) {
    if (input[end] === '[') depth++;
    if (input[end] === ']' && --depth === 0) return input.slice(start + 1, end);
    // Only closing brackets change the depth back down.
    if (input[end] !== ']') continue;
  }
  throw new Error('Unclosed rollback case table');
}
function caseTable(input: string[], name: string): string[] {
  const declaration = input.findIndex(
    (token, index) => token === 'const' && input[index + 1] === name,
  );
  if (declaration < 0) throw new Error(`Missing rollback table: ${name}`);
  const assignment = input.indexOf('=', declaration);
  return caseLabels(arrayAt(input, assignment + 1), input);
}
function caseLabels(table: string[], input: string[]): string[] {
  const labels: string[] = [];
  for (let index = 0; index < table.length; index++) {
    const token = table[index]!;
    if (literal(token) !== undefined) labels.push(literal(token)!);
    else if (token === ',') continue;
    else if (token === '[') {
      // Transition tuples: only the first column selects the operation.
      const row = arrayAt(table, index);
      if (!row[0] || literal(row[0]) === undefined)
        throw new Error('Expected transition label');
      labels.push(literal(row[0])!);
      index += row.length + 1;
    } else if (table.slice(index, index + 3).join('') === '...') {
      const name = table[index + 3]!;
      const projection = table.slice(index + 4, index + 16);
      // Accept only .map(([name]) => name), never arbitrary executable tables.
      if (
        projection.join('') !== `.map(([${projection[5]}])=>${projection[5]})`
      )
        throw new Error('Unclassified rollback table projection');
      labels.push(...caseTable(input, name));
      index += 15;
    } else throw new Error(`Unclassified rollback table token: ${token}`);
  }
  return labels;
}
// Conservatively exclude modified test registrations and their complete callback
// ranges. Conditional registrations never prove an unconditional rollback case.
function inactiveRegistrations(input: string[]): [number, number][] {
  const ranges: [number, number][] = [];
  for (let start = 0; start < input.length; start++) {
    if (!['describe', 'it', 'test', 'suite'].includes(input[start]!)) continue;
    let cursor = start + 1;
    let inactive = false;
    while (cursor < input.length) {
      if (input[cursor] === '.') {
        inactive ||= ['skip', 'only', 'todo', 'skipIf', 'runIf'].includes(
          input[cursor + 1]!,
        );
        cursor += 2;
      } else if (input[cursor] === '(') {
        let depth = 1;
        cursor++;
        while (cursor < input.length && depth) {
          if (input[cursor] === '(') depth++;
          if (input[cursor] === ')') depth--;
          cursor++;
        }
      } else break;
    }
    if (inactive) ranges.push([start, cursor]);
  }
  return ranges;
}
function rollbackCases(source: string, title: string): string[] {
  const input = tokens(source);
  const inactive = inactiveRegistrations(input);
  const active = (index: number) =>
    !inactive.some(([start, end]) => index >= start && index < end);
  for (let index = 0; index < input.length; index++) {
    if (!active(index)) continue;
    if (
      input.slice(index, index + 4).join('') === 'it.each(' &&
      input[index + 5] === ')' &&
      input[index + 6] === '(' &&
      literal(input[index + 7] ?? '') === title
    )
      return caseTable(input, input[index + 4]!);
    // Media registers the title template inside a for..of literal table.
    if (
      input[index] === 'for' &&
      input[index + 1] === '(' &&
      input[index + 2] === 'const' &&
      input[index + 4] === 'of' &&
      input[index + 5] === '['
    ) {
      const table = arrayAt(input, index + 5);
      const bodyStart = index + 5 + table.length + 2;
      const template =
        '`' + '${' + input[index + 3] + '}' + title.slice(2) + '`';
      if (
        input
          .slice(bodyStart, bodyStart + 10)
          .join('')
          .includes(`it(${template},`) &&
        active(bodyStart + 1)
      )
        return caseLabels(table, input);
    }
  }
  throw new Error(`Missing rollback test registration: ${title}`);
}
function calls(source: string, name: string): number[] {
  const input = tokens(source);
  const names = new Set([name]);
  // Include named import aliases: record as auditRecord.
  for (let index = 0; index < input.length; index++)
    if (input[index] === name && input[index + 1] === 'as')
      names.add(input[index + 2]!);
  return input.flatMap((token, index) =>
    names.has(token) &&
    input[index + 1] === '(' &&
    input[index - 1] !== 'function'
      ? [index]
      : [],
  );
}

describe('CA-19 service and rollback inventory', () => {
  it('classifies every service export and links every mutation to registered trigger rollback cases', () => {
    const exports = Object.entries(serviceModules).flatMap(([path, module]) =>
      /^\.\.\/\.\.\/src\/modules\/(posts|albums|media|social|settings)\//.test(
        path,
      )
        ? Object.keys(module).map(
            (name) => `${path.replace('../../src/modules/', '')}:${name}`,
          )
        : [],
    );
    const expected = [
      ...atomicCoverage.map(([path, name]) => `${path}:${name}`),
      ...Object.entries(readOnlyExports).flatMap(([path, names]) =>
        names.map((name) => `${path}:${name}`),
      ),
    ];
    expect(exports.sort()).toEqual(expected.sort());
    for (const [path, source] of Object.entries(sourceFiles)) {
      if (
        !/^\.\.\/\.\.\/src\/modules\/(posts|albums|media|social|settings)\//.test(
          path,
        )
      )
        continue;
      expect(calls(source, 'record'), path).toEqual([]);
      expect(calls(source, 'waitUntil'), path).toEqual([]);
    }
    for (const [path, name, suite, cases] of atomicCoverage) {
      const testPath = suite.startsWith('rerender/')
        ? `../${suite}.test.ts`
        : `../audit-atomic/${suite}.test.ts`;
      const source = atomicFiles[testPath];
      expect(source, `${path}:${name} -> ${testPath}`).toBeDefined();
      const registered = rollbackCases(source!, rollbackSuites[suite]);
      for (const testCase of cases)
        expect(registered, `${path}:${name} -> ${testCase}`).toContain(
          testCase,
        );
      expect(source).toContain("RAISE(ABORT,'TEST_ONLY_audit_failure')");
    }
  });

  it('rejects skipped, exclusive and conditional rollback registrations including ancestors (T20f H1)', () => {
    const title = 'rollback %s';
    const table = "const cases = ['mutation'];";
    const registration = "it.each(cases)('rollback %s', async () => {});";
    const active =
      table +
      "describe('outer', () => { describe('inner', () => {" +
      registration +
      '}); });';
    expect(rollbackCases(active, title)).toEqual(['mutation']);
    for (const modifier of [
      'skip',
      'only',
      'todo',
      'skipIf(true)',
      'runIf(false)',
    ]) {
      for (const source of [
        table +
          `describe.${modifier}('outer', () => { describe('inner', () => { ${registration} }); });`,
        table +
          `describe('outer', () => { describe.${modifier}('inner', () => { ${registration} }); });`,
        table + registration.replace('it.each', `it.${modifier}.each`),
      ])
        expect(() => rollbackCases(source, title), modifier).toThrow(
          'Missing rollback test registration',
        );
      const loop =
        "for (const operation of ['mutation']) { it(`" +
        '${operation}: rollback' +
        '`, async () => {}); }';
      expect(rollbackCases(loop, '%s: rollback')).toEqual(['mutation']);
      expect(() =>
        rollbackCases(
          `describe.${modifier}('outer', () => { ${loop} });`,
          '%s: rollback',
        ),
      ).toThrow();
      expect(() =>
        rollbackCases(loop.replace('it(', `it.${modifier}(`), '%s: rollback'),
      ).toThrow();
    }
    // An unrelated skipped sibling must not hide a later active registration.
    expect(
      rollbackCases(
        table + "describe.skip('sibling', () => {});" + registration,
        title,
      ),
    ).toEqual(['mutation']);
  });

  it('retains all nine record calls exclusively in the accepted auth/users flows', () => {
    const actual = Object.entries(sourceFiles).flatMap(([path, source]) => {
      const input = tokens(source);
      return calls(source, 'record').map((index) => {
        // Named outer functions own these calls, including createAuth's hook.
        const prefix = input.slice(0, index);
        const declaration = prefix.lastIndexOf('function');
        return `${path.replace('../../src/', '')}:${prefix[declaration + 1]}`;
      });
    });
    expect(actual.sort()).toEqual(
      [
        'auth/handler.ts:authHandler',
        'auth/handler.ts:authHandler',
        'auth/handler.ts:authHandler',
        'auth/better-auth.ts:createAuth',
        ...[
          'createUser',
          'changeUserRole',
          'banUser',
          'unbanUser',
          'resetUserPassword',
        ].map((name) => `modules/users/service.ts:${name}`),
      ].sort(),
    );
  });
});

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
    if (transition === 'publish')
      await mutation(
        'POST',
        `${base}/posts/rerender`,
        { ids: [post.id] },
        'update',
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
  await mutation(
    'POST',
    `${base}/settings/rerender`,
    {},
    'update',
    'site_settings',
    '1',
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
