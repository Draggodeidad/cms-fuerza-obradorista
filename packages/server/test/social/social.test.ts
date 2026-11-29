import { auditLog, socialLink } from '@fo/db';
import { isoDateSchema } from '@fo/shared/dto';
import { socialPlatforms } from '@fo/shared/enums';
import { uuidSchema, uuidv7 } from '@fo/shared/ids';
import type { PaginatedResponse } from '@fo/shared/pagination';
import type { SocialLinkItem } from '@fo/shared/schemas/social';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { listVisibleSocialLinks } from '../../src/modules/social/public-service';
import {
  asAnon,
  asEditor,
  asAdmin,
  asAdminWithout2FA,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { testDeps } from '../helpers/db';

const deps = testDeps();
const base = '/api/admin/social-links';
let editor: AuthFixture;
let admin: AuthFixture;
let unconfigured: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
async function create(body: Record<string, unknown> = {}) {
  const response = await admin.request(
    base,
    json('POST', {
      platform: 'facebook',
      url: 'https://www.facebook.com/fuerza',
      ...body,
    }),
  );
  expect(response.status).toBe(201);
  return (await response.json()) as SocialLinkItem;
}
async function list(query = '') {
  const response = await admin.request(`${base}${query}`);
  expect(response.status).toBe(200);
  return (await response.json()) as PaginatedResponse<SocialLinkItem>;
}
async function expectCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}
async function socialAudits() {
  return deps.db
    .select()
    .from(auditLog)
    .where(eq(auditLog.entityType, 'social_link'));
}

beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  unconfigured = await asAdminWithout2FA();
}, 120_000);
beforeEach(async () => {
  await deps.db.delete(socialLink);
  await deps.db.delete(auditLog).where(eq(auditLog.entityType, 'social_link'));
});
afterAll(() => mock.mockRestore());

describe('social permissions for every endpoint', () => {
  for (const role of [
    'anonymous',
    'editor',
    'admin',
    'adminWithout2FA',
  ] as const) {
    it(`${role}: GET, POST, PUT order, PATCH and DELETE`, async () => {
      const actor = {
        anonymous: asAnon(),
        editor,
        admin,
        adminWithout2FA: unconfigured,
      }[role];
      const row = await create();
      const calls: [string, RequestInit | undefined, number][] = [
        [base, undefined, 200],
        [
          base,
          json('POST', {
            platform: 'instagram',
            url: 'https://instagram.com/fuerza',
          }),
          201,
        ],
        [`${base}/order`, json('PUT', { ids: [row.id] }), 200],
        [`${base}/${row.id}`, json('PATCH', { visible: false }), 200],
        [`${base}/${row.id}`, { method: 'DELETE' }, 204],
      ];
      for (const [path, init, status] of calls) {
        // The successful POST adds a second ID, which must be included in order.
        const requestInit =
          role === 'admin' && path.endsWith('/order')
            ? json('PUT', { ids: (await list()).items.map((item) => item.id) })
            : init;
        const response = await actor.request(path, requestInit);
        if (role === 'admin') expect(response.status).toBe(status);
        else
          await expectCode(
            response,
            role === 'anonymous' ? 401 : 403,
            role === 'anonymous'
              ? 'UNAUTHENTICATED'
              : role === 'editor'
                ? 'FORBIDDEN'
                : 'TWO_FACTOR_REQUIRED',
          );
      }
      if (role !== 'admin') {
        expect((await list()).items).toEqual([row]);
        expect((await socialAudits()).map((entry) => entry.action)).toEqual([
          'create',
        ]);
      }
    });
  }
});

it('social CA-15: create, edit, hide, reorder and delete with complete audit', async () => {
  const first = await create({ label: 'Facebook', handle: '@fuerza' });
  const second = await create({ platform: 'x', url: 'https://x.com/fuerza' });
  expect(first).toMatchObject({
    visible: true,
    sortOrder: 0,
    label: 'Facebook',
    handle: '@fuerza',
  });
  expect(second).toMatchObject({
    visible: true,
    sortOrder: 1,
    label: null,
    handle: null,
  });
  expect(uuidSchema.safeParse(first.id).success).toBe(true);
  expect(isoDateSchema.safeParse(first.createdAt).success).toBe(true);
  expect(isoDateSchema.safeParse(first.updatedAt).success).toBe(true);

  const response = await admin.request(
    `${base}/${first.id}`,
    json('PATCH', {
      platform: 'instagram',
      url: 'https://instagram.com/fuerza',
      label: null,
      handle: '@nuevo',
      visible: false,
    }),
  );
  expect(response.status).toBe(200);
  const edited = (await response.json()) as SocialLinkItem;
  expect(edited).toMatchObject({
    platform: 'instagram',
    url: 'https://instagram.com/fuerza',
    label: null,
    handle: '@nuevo',
    visible: false,
  });
  expect(isoDateSchema.safeParse(edited.updatedAt).success).toBe(true);
  expect((await list()).items).toHaveLength(2);
  expect((await listVisibleSocialLinks(deps)).map((item) => item.id)).toEqual([
    second.id,
  ]);

  const order = [second.id, first.id];
  const reordered = await admin.request(
    `${base}/order`,
    json('PUT', { ids: order }),
  );
  expect(reordered.status).toBe(200);
  expect(await reordered.json()).toEqual({ ids: order });
  expect(
    (await list()).items.map(({ id, sortOrder }) => ({ id, sortOrder })),
  ).toEqual([
    { id: second.id, sortOrder: 0 },
    { id: first.id, sortOrder: 1 },
  ]);
  const shown = await admin.request(
    `${base}/${first.id}`,
    json('PATCH', { visible: true, handle: null }),
  );
  expect(shown.status).toBe(200);
  expect((await listVisibleSocialLinks(deps)).map((item) => item.id)).toEqual(
    order,
  );

  const deleted = await admin.request(`${base}/${first.id}`, {
    method: 'DELETE',
  });
  expect(deleted.status).toBe(204);
  expect(await deleted.text()).toBe('');
  expect((await list()).items.map((item) => item.id)).toEqual([second.id]);
  const entries = await socialAudits();
  expect(entries).toHaveLength(6);
  expect(entries.filter((entry) => entry.action === 'create')).toHaveLength(2);
  expect(entries.filter((entry) => entry.action === 'update')).toHaveLength(3);
  expect(entries.filter((entry) => entry.action === 'delete')).toHaveLength(1);
  for (const entry of entries) {
    expect(entry.userId).toBe(admin.user!.id);
    expect(entry.userEmail).toBe(admin.email);
    expect(uuidSchema.safeParse(entry.id).success).toBe(true);
  }
  expect(
    entries.some(
      (entry) => entry.entityId === first.id && entry.action === 'delete',
    ),
  ).toBe(true);
  expect(
    entries.some(
      (entry) =>
        entry.metadata !== null &&
        JSON.stringify(JSON.parse(entry.metadata) as unknown) ===
          JSON.stringify({ change: 'order', ids: order }),
    ),
  ).toBe(true);
});

it('social accepts every closed-list platform and nullable metadata', async () => {
  for (const platform of socialPlatforms) {
    const row = await create({ platform, visible: false });
    expect(row.platform).toBe(platform);
    expect(row.visible).toBe(false);
  }
  expect((await list()).total).toBe(socialPlatforms.length);
});

it('social rejects invalid platform and URL on creation and editing without audit or writes', async () => {
  const row = await create();
  const invalid = [
    { platform: 'mastodon' },
    { platform: 'Facebook' },
    ...[
      'http://example.com',
      'javascript:alert(1)',
      '//example.com',
      'https://',
      'ftp://example.com',
      'https:example.com',
      'HTTPS://example.com',
    ].map((url) => ({ url })),
    { url: null },
    { url: 42 },
    { visible: 'false' },
    { label: 4 },
    { sortOrder: 3 },
  ];
  for (const body of invalid) {
    await expectCode(
      await admin.request(
        base,
        json('POST', {
          platform: 'facebook',
          url: 'https://example.com',
          ...body,
        }),
      ),
      400,
      'VALIDATION_ERROR',
    );
    await expectCode(
      await admin.request(`${base}/${row.id}`, json('PATCH', body)),
      400,
      'VALIDATION_ERROR',
    );
  }
  for (const body of [
    {},
    { platform: 'facebook' },
    { url: 'https://example.com' },
  ]) {
    await expectCode(
      await admin.request(base, json('POST', body)),
      400,
      'VALIDATION_ERROR',
    );
  }
  await expectCode(
    await admin.request(`${base}/${row.id}`, json('PATCH', {})),
    400,
    'VALIDATION_ERROR',
  );
  expect((await list()).items).toEqual([row]);
  expect(await socialAudits()).toHaveLength(1);
});

it.each([
  ['leading space', ' https://example.com'],
  ['trailing space', 'https://example.com '],
  ['space in path', 'https://example.com/a b'],
  ['tab in host', 'https://exa\tmple.com'],
  ['credentials', 'https://user:pass@example.com'],
  ['username only', 'https://user@example.com'],
  ['password only', 'https://:pass@example.com'],
  ['uppercase scheme', 'HTTPS://example.com'],
  ['HTTP scheme', 'http://example.com'],
  ['newline in path', 'https://example.com/a\nb'],
  ['null in path', 'https://example.com/a\u0000b'],
  ['DEL in path', 'https://example.com/a\u007fb'],
  ['C1 control in path', 'https://example.com/a\u0085b'],
  ['Unicode space in path', 'https://example.com/a\u00a0b'],
  ['invalid host', 'https://[invalid]'],
  ['empty host', 'https://'],
])(
  'social rejects %s in POST and PATCH without writes or audit',
  async (_name, url) => {
    const row = await create();
    const rowsBefore = await deps.db.select().from(socialLink);
    const auditsBefore = await deps.db.select().from(auditLog);
    for (const [path, method, body] of [
      [base, 'POST', { platform: 'website', url }],
      [`${base}/${row.id}`, 'PATCH', { url, visible: false }],
    ] as const) {
      await expectCode(
        await admin.request(path, json(method, body)),
        400,
        'VALIDATION_ERROR',
      );
      expect(await deps.db.select().from(socialLink)).toEqual(rowsBefore);
      expect(await deps.db.select().from(auditLog)).toEqual(auditsBefore);
    }
  },
);

it('social order requires the exact existing list including hidden rows and no duplicates', async () => {
  const a = await create();
  const b = await create({ visible: false });
  const invalidIds = [
    [],
    [a.id],
    [a.id, a.id],
    [a.id, uuidv7()],
    [a.id, b.id, uuidv7()],
    ['invalid', b.id],
  ];
  for (const ids of invalidIds) {
    await expectCode(
      await admin.request(`${base}/order`, json('PUT', { ids })),
      400,
      'VALIDATION_ERROR',
    );
    expect((await list()).items).toEqual([a, b]);
  }
  await expectCode(
    await admin.request(`${base}/order`, json('PUT', {})),
    400,
    'VALIDATION_ERROR',
  );
  expect(await socialAudits()).toHaveLength(2);
});

it('social order supports an empty collection without writes or audit', async () => {
  const response = await admin.request(
    `${base}/order`,
    json('PUT', { ids: [] }),
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ids: [] });
  expect(await socialAudits()).toHaveLength(0);
});

it('social validates params, query, pagination and malformed bodies', async () => {
  const row = await create();
  for (const query of [
    '?page=0',
    '?pageSize=51',
    '?pageSize=0',
    '?page=1.5',
    '?pageSize=no',
    '?unknown=1',
  ]) {
    await expectCode(
      await admin.request(`${base}${query}`),
      400,
      'VALIDATION_ERROR',
    );
  }
  for (const method of ['PATCH', 'DELETE']) {
    await expectCode(
      await admin.request(
        `${base}/invalid`,
        method === 'PATCH' ? json(method, { visible: false }) : { method },
      ),
      400,
      'VALIDATION_ERROR',
    );
  }
  for (const [path, init] of [
    [base, json('POST', { platform: 'x', url: 'https://x.com' })],
    [`${base}/order`, json('PUT', { ids: [row.id] })],
    [`${base}/${row.id}`, json('PATCH', { visible: false })],
    [`${base}/${row.id}`, { method: 'DELETE' }],
  ] as const) {
    await expectCode(
      await admin.request(`${path}?unknown=1`, init),
      400,
      'VALIDATION_ERROR',
    );
  }
  await expectCode(
    await admin.request(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{',
    }),
    400,
    'VALIDATION_ERROR',
  );
  expect((await list()).items).toEqual([row]);
  expect(await socialAudits()).toHaveLength(1);
});

it('social paginates with a stable order and appends creations after the last position', async () => {
  const a = await create();
  const b = await create();
  const c = await create();
  expect(await list('?page=2&pageSize=1')).toMatchObject({
    items: [b],
    page: 2,
    pageSize: 1,
    total: 3,
  });
  expect(await list('?page=8&pageSize=50')).toEqual({
    items: [],
    page: 8,
    pageSize: 50,
    total: 3,
  });
  await admin.request(
    `${base}/order`,
    json('PUT', { ids: [c.id, a.id, b.id] }),
  );
  const d = await create();
  expect(d.sortOrder).toBe(3);
  expect((await list()).items.map((item) => item.id)).toEqual([
    c.id,
    a.id,
    b.id,
    d.id,
  ]);
});

it('social missing rows return NOT_FOUND and do not produce audits', async () => {
  const id = uuidv7();
  await expectCode(
    await admin.request(`${base}/${id}`, json('PATCH', { visible: false })),
    404,
    'NOT_FOUND',
  );
  await expectCode(
    await admin.request(`${base}/${id}`, { method: 'DELETE' }),
    404,
    'NOT_FOUND',
  );
  expect(await socialAudits()).toHaveLength(0);
});
