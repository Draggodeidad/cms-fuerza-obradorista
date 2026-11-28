import { auditLog } from '@fo/db';
import { isoDate } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import { auditLogPageSchema, auditQuerySchema } from '@fo/shared/schemas/audit';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { hc } from 'hono/client';
import type { AppType } from '../../src/app';
import { listAuditLog, record } from '../../src/modules/audit/service';
import {
  asAnon,
  asEditor,
  asAdmin,
  asAdminWithout2FA,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertUser, testDeps } from '../helpers/db';

const deps = testDeps();
const path = '/api/admin/audit-log';
let editor: AuthFixture;
let admin: AuthFixture;
let unconfigured: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;

beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  unconfigured = await asAdminWithout2FA();
}, 120_000);
afterAll(() => mock.mockRestore());

async function insertAudit(
  overrides: Partial<typeof auditLog.$inferInsert> = {},
) {
  const row = {
    id: uuidv7(),
    userId: editor.user!.id,
    userEmail: editor.email,
    action: 'update' as const,
    entityType: 'post' as const,
    entityId: uuidv7(),
    summary: 'Se actualizó una nota.',
    metadata: null,
    ipAddress: null,
    createdAt: new Date(),
    ...overrides,
  };
  const [inserted] = await deps.db.insert(auditLog).values(row).returning();
  return inserted!;
}

async function page(query: Record<string, string> = {}) {
  const response = await admin.request(`${path}?${new URLSearchParams(query)}`);
  expect(response.status).toBe(200);
  return auditLogPageSchema.parse(await response.json());
}

async function expectCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}

describe('audit permissions GET /api/admin/audit-log', () => {
  it('rejects anonymous users and editors; requires configured admin 2FA', async () => {
    await expectCode(await asAnon().request(path), 401, 'UNAUTHENTICATED');
    await expectCode(await editor.request(path), 403, 'FORBIDDEN');
    await expectCode(
      await unconfigured.request(path),
      403,
      'TWO_FACTOR_REQUIRED',
    );
    expect((await admin.request(path)).status).toBe(200);
  });

  it('enforces the admin role when called directly as a service', async () => {
    await expect(
      listAuditLog(deps, editor.user!, auditQuerySchema.parse({})),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });
});

describe('audit CA-17', () => {
  it('paginates newest first with stable ID ties, defaults, maximum size and empty pages', async () => {
    const entityId = uuidv7();
    const rows: Awaited<ReturnType<typeof insertAudit>>[] = [];
    for (let index = 0; index < 5; index++) {
      rows.push(
        await insertAudit({
          entityId,
          createdAt: new Date(index < 3 ? index : 3),
        }),
      );
    }
    const expected = [...rows].sort(
      (a, b) =>
        b.createdAt.getTime() - a.createdAt.getTime() ||
        b.id.localeCompare(a.id),
    );
    const defaults = await page({ entityId });
    expect(defaults).toMatchObject({ page: 1, pageSize: 20, total: 5 });
    expect(defaults.items.map((item) => item.id)).toEqual(
      expected.map((row) => row.id),
    );
    const first = await page({ entityId, pageSize: '2' });
    const second = await page({ entityId, pageSize: '2', page: '2' });
    const third = await page({ entityId, pageSize: '2', page: '3' });
    expect(
      [...first.items, ...second.items, ...third.items].map((item) => item.id),
    ).toEqual(expected.map((row) => row.id));
    expect([first.total, second.total, third.total]).toEqual([5, 5, 5]);
    expect(await page({ entityId, pageSize: '2', page: '4' })).toEqual({
      items: [],
      page: 4,
      pageSize: 2,
      total: 5,
    });
    expect((await page({ entityId, pageSize: '50' })).items).toHaveLength(5);
    expect(await page({ entityId: uuidv7() })).toEqual({
      items: [],
      page: 1,
      pageSize: 20,
      total: 0,
    });
  });

  it('applies every filter independently and together, including both date boundaries', async () => {
    const one = await insertUser();
    const two = await insertUser();
    const entityId = uuidv7();
    const other = uuidv7();
    const rows: Awaited<ReturnType<typeof insertAudit>>[] = [];
    const combinations = [
      { userId: one.id, action: 'create', entityType: 'post', entityId },
      { userId: one.id, action: 'update', entityType: 'post', entityId },
      { userId: two.id, action: 'update', entityType: 'album', entityId },
      { userId: one.id, action: 'update', entityType: 'post', entityId: other },
      { userId: one.id, action: 'update', entityType: 'post', entityId },
    ] as const;
    for (const [index, values] of combinations.entries()) {
      rows.push(
        await insertAudit({ ...values, createdAt: new Date(10_000 + index) }),
      );
    }
    const range = { from: isoDate(10_000), to: isoDate(10_004) };
    const cases: [Record<string, string>, number[]][] = [
      [{}, [4, 3, 2, 1, 0]],
      [{ userId: one.id }, [4, 3, 1, 0]],
      [{ action: 'create' }, [0]],
      [{ entityType: 'album' }, [2]],
      [{ entityId }, [4, 2, 1, 0]],
      [{ from: isoDate(10_002) }, [4, 3, 2]],
      [{ to: isoDate(10_002) }, [2, 1, 0]],
      [{ from: isoDate(10_002), to: isoDate(10_002) }, [2]],
      [
        { userId: one.id, action: 'update', entityType: 'post', entityId },
        [4, 1],
      ],
      [{ userId: two.id, action: 'create' }, []],
    ];
    for (const [query, indices] of cases) {
      const result = await page({ ...range, ...query });
      expect(result.items.map((item) => item.id)).toEqual(
        indices.map((index) => rows[index]!.id),
      );
      expect(result.total).toBe(indices.length);
    }
    const filtered = await page({
      ...range,
      userId: one.id,
      pageSize: '1',
      page: '2',
    });
    expect(filtered.total).toBe(4);
    expect(filtered.items.map((item) => item.id)).toEqual([rows[3]!.id]);
    // These requests exercise open-ended ranges, without the other bound.
    expect(
      (await page({ entityId, from: isoDate(10_002) })).items.map(
        (item) => item.id,
      ),
    ).toEqual([rows[4]!.id, rows[2]!.id]);
    expect(
      (await page({ entityId, to: isoDate(10_001) })).items.map(
        (item) => item.id,
      ),
    ).toEqual([rows[1]!.id, rows[0]!.id]);
  });

  it('decodes metadata JSON objects, preserves nulls and accepts Better Auth and fixed entity IDs', async () => {
    const metadata = {
      fields: ['title'],
      transition: 'restore',
      nested: { previous: null, enabled: true, count: 2 },
    };
    const entityId = uuidv7();
    await record(deps, {
      userId: admin.user!.id,
      userEmail: admin.email,
      action: 'update',
      entityType: 'post',
      entityId,
      summary: 'Se restauró una nota.',
      metadata,
    });
    const result = await page({ userId: admin.user!.id, entityId });
    expect(result.total).toBe(1);
    expect(result.items[0]).toMatchObject({
      userId: admin.user!.id,
      userEmail: admin.email,
      metadata,
      summary: 'Se restauró una nota.',
      ipAddress: null,
    });
    expect(typeof result.items[0]!.metadata).toBe('object');

    const failed = await insertAudit({
      userId: null,
      userEmail: 'persona@example.test',
      entityId: null,
      entityType: 'session',
      action: 'login_failed',
      summary: null,
      createdAt: new Date(20_000),
    });
    const nullable = await page({ from: isoDate(20_000), to: isoDate(20_000) });
    expect(nullable.items[0]).toMatchObject({
      id: failed.id,
      userId: null,
      entityId: null,
      summary: null,
      metadata: null,
    });
    const fixed = await insertAudit({
      entityType: 'site_settings',
      entityId: '1',
    });
    expect(
      (await page({ entityType: 'site_settings', entityId: '1' })).items.map(
        (item) => item.id,
      ),
    ).toContain(fixed.id);
  });

  it('keeps every row in a mixed page when metadata is malformed or not an object', async () => {
    const entityId = uuidv7();
    const metadata = { fields: ['title'], nested: { enabled: true } };
    const valid = await insertAudit({
      entityId,
      metadata: JSON.stringify(metadata),
      createdAt: new Date(30_002),
    });
    const malformed = await insertAudit({
      entityId,
      metadata: '{',
      createdAt: new Date(30_001),
    });
    const nonObject = await insertAudit({
      entityId,
      metadata: '[]',
      createdAt: new Date(30_000),
    });

    const result = await page({ entityId });
    expect(result.total).toBe(3);
    expect(result.items.map((item) => [item.id, item.metadata])).toEqual([
      [valid.id, metadata],
      [malformed.id, null],
      [nonObject.id, null],
    ]);
  });

  it('exposes the chained GET through the typed Hono client', async () => {
    const api = hc<AppType>('http://localhost', {
      fetch: (input: Parameters<typeof fetch>[0], init?: RequestInit) =>
        admin.request(
          new URL(String(input)).pathname + new URL(String(input)).search,
          init,
        ),
    });
    const response = await api.api.admin['audit-log'].$get({
      query: { page: '1', pageSize: '1' },
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.pageSize).toBe(1);
  });

  it('provides no creation, update or deletion routes and leaves all rows unchanged', async () => {
    const row = await insertAudit();
    const before = await deps.db.select().from(auditLog);
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      for (const target of [path, `${path}/${row.id}`]) {
        await expectCode(
          await admin.request(target, {
            method,
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              summary: 'Intento de cambio',
              metadata: {},
            }),
          }),
          404,
          'NOT_FOUND',
        );
      }
    }
    expect(await deps.db.select().from(auditLog)).toEqual(before);
  });
});

describe('audit input validation', () => {
  const invalid = [
    { action: 'restore' },
    { entityType: 'unknown' },
    { userId: '' },
    { entityId: ' ' },
    { userId: 'x'.repeat(201) },
    { from: 'ayer' },
    { to: 'invalid' },
    { from: isoDate(2000), to: isoDate(1000) },
    { from: isoDate(0).replace('01-01', '02-30') },
    { page: '0' },
    { page: '-1' },
    { page: '1.5' },
    { page: 'abc' },
    { pageSize: '0' },
    { pageSize: '51' },
    { pageSize: '1.5' },
    { unexpected: 'value' },
  ];
  for (const query of invalid) {
    it(`rejects ${JSON.stringify(query)} with the validation envelope`, async () => {
      const response = await admin.request(
        `${path}?${new URLSearchParams(query)}`,
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: {
          code: 'VALIDATION_ERROR',
          message: expect.any(String),
          details: expect.any(Array),
        },
      });
    });
  }
});
