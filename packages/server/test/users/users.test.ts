import { account, auditLog, session, user } from '@fo/db';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { userItemSchema, type UserItem } from '@fo/shared/schemas/users';
import { banUser, changeUserRole } from '../../src/modules/users/service';
import {
  asAnon,
  asEditor,
  asAdmin,
  asAdminWithout2FA,
  cookieFrom,
  installTurnstileMock,
  TEST_CAPTCHA,
  TEST_PASSWORD,
  type AuthFixture,
} from '../helpers/auth';
import * as repository from '../../src/modules/users/repository';
import { insertUser, testDeps } from '../helpers/db';

const deps = testDeps();
const anon = asAnon();
let admin: AuthFixture;
let editor: AuthFixture;
let unconfigured: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
const newEmail = () => `${crypto.randomUUID()}@example.test`;
async function expectCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}
async function create(overrides: Record<string, unknown> = {}) {
  const response = await admin.request(
    '/api/admin/users',
    json('POST', {
      name: 'Cuenta de prueba',
      email: newEmail(),
      role: 'editor',
      password: TEST_PASSWORD,
      ...overrides,
    }),
  );
  expect(response.status).toBe(201);
  return userItemSchema.parse(await response.json());
}
let loginAttempt = 0;
async function login(email: string, password: string) {
  const client = asAnon();
  client.ip = `203.0.113.${++loginAttempt}`;
  return client.request('/api/auth/sign-in/email', {
    ...json('POST', { email, password }),
    headers: {
      'content-type': 'application/json',
      'x-captcha-response': TEST_CAPTCHA,
    },
  });
}
beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  unconfigured = await asAdminWithout2FA();
});
afterAll(() => mock.mockRestore());

describe('users: matriz de permisos por endpoint', () => {
  const endpoints = [
    ['GET', '', undefined],
    [
      'POST',
      '',
      {
        name: 'Creada por admin',
        email: 'placeholder',
        role: 'editor',
        password: TEST_PASSWORD,
      },
    ],
    ['PUT', '/role', { role: 'admin' }],
    ['POST', '/ban', {}],
    ['POST', '/unban', {}],
    ['POST', '/password', { password: TEST_PASSWORD }],
  ] as const;
  it.each(endpoints)(
    '%s %s exige sesión y admin con 2FA',
    async (method, suffix, body) => {
      const target = await create();
      const path = suffix
        ? `/api/admin/users/${target.id}${suffix}`
        : '/api/admin/users';
      const payload =
        method === 'POST' && !suffix ? { ...body, email: newEmail() } : body;
      const init = body === undefined ? { method } : json(method, payload);
      await expectCode(await anon.request(path, init), 401, 'UNAUTHENTICATED');
      await expectCode(await editor.request(path, init), 403, 'FORBIDDEN');
      await expectCode(
        await unconfigured.request(path, init),
        403,
        'TWO_FACTOR_REQUIRED',
      );
      const response = await admin.request(path, init);
      expect(response.status).toBe(method === 'POST' && !suffix ? 201 : 200);
    },
  );
});

it('crea contraseña temporal con hash y gate; DTO sin datos sensibles y fechas ISO', async () => {
  const row = await create({ name: 'Persona nueva' });
  expect(row.mustChangePassword).toBe(true);
  expect(Object.keys(row).sort()).toEqual(
    [
      'id',
      'name',
      'email',
      'role',
      'banned',
      'twoFactorEnabled',
      'mustChangePassword',
      'createdAt',
      'updatedAt',
    ].sort(),
  );
  expect(row.createdAt).toMatch(/\.\d{3}Z$/);
  const [credential] = await deps.db
    .select()
    .from(account)
    .where(eq(account.userId, row.id));
  expect(credential!.password).toBeTruthy();
  expect(credential!.password).not.toBe(TEST_PASSWORD);
  const signed = await login(row.email, TEST_PASSWORD);
  expect(signed.status).toBe(200);
  const cookie = cookieFrom(signed);
  await expectCode(
    await anon.request('/api/admin/users', { headers: { cookie } }),
    403,
    'PASSWORD_CHANGE_REQUIRED',
  );
});

it('valida entradas completas, contraseña de 12–128, roles, query y campos desconocidos', async () => {
  for (const password of ['corta', 'x'.repeat(129)]) {
    await expectCode(
      await admin.request(
        '/api/admin/users',
        json('POST', {
          name: 'Cuenta',
          email: newEmail(),
          role: 'editor',
          password,
        }),
      ),
      400,
      'VALIDATION_ERROR',
    );
  }
  const target = await create({ password: 'x'.repeat(12) });
  for (const query of [
    'page=0',
    'pageSize=51',
    'banned=0',
    'role=owner',
    'other=1',
  ]) {
    await expectCode(
      await admin.request(`/api/admin/users?${query}`),
      400,
      'VALIDATION_ERROR',
    );
  }
  await expectCode(
    await admin.request(
      `/api/admin/users/${target.id}/role`,
      json('PUT', { role: 'owner' }),
    ),
    400,
    'VALIDATION_ERROR',
  );
  await expectCode(
    await admin.request(
      `/api/admin/users/${target.id}/ban`,
      json('POST', { token: 'forbidden-field' }),
    ),
    400,
    'VALIDATION_ERROR',
  );
  await expectCode(
    await admin.request(
      `/api/admin/users/${target.id}/password`,
      json('POST', { password: 'short' }),
    ),
    400,
    'VALIDATION_ERROR',
  );
  await expectCode(
    await admin.request(
      `/api/admin/users/${'x'.repeat(257)}/ban`,
      json('POST', {}),
    ),
    400,
    'VALIDATION_ERROR',
  );
});

it('filtra por nombre/correo, role y banned, con total y paginación', async () => {
  const key = crypto.randomUUID();
  const first = await create({ name: `Filtro ${key}`, role: 'admin' });
  const second = await create({ name: `Filtro ${key}`, role: 'admin' });
  await admin.request(`/api/admin/users/${first.id}/ban`, json('POST', {}));
  const response = await admin.request(
    `/api/admin/users?q=${key}&role=admin&pageSize=1&page=2`,
  );
  const page = (await response.json()) as {
    items: UserItem[];
    total: number;
    page: number;
    pageSize: number;
  };
  expect(page).toMatchObject({ total: 2, page: 2, pageSize: 1 });
  expect(page.items).toHaveLength(1);
  const banned = await admin.request(
    `/api/admin/users?q=${key}&role=admin&banned=true`,
  );
  expect(await banned.json()).toMatchObject({
    total: 1,
    items: [{ id: first.id, banned: true }],
  });
  const active = await admin.request(
    `/api/admin/users?q=${second.email.toUpperCase()}&banned=false`,
  );
  expect(await active.json()).toMatchObject({
    total: 1,
    items: [{ id: second.id }],
  });
  const empty = await admin.request(`/api/admin/users?q=${key}&page=5`);
  expect(await empty.json()).toMatchObject({ total: 2, items: [] });
});

it('bloquear revoca la cookie real y desbloquear permite login nuevo', async () => {
  const signed = await login(editor.email, editor.password);
  expect(signed.status).toBe(200);
  const cookie = cookieFrom(signed);
  const response = await admin.request(
    `/api/admin/users/${editor.user!.id}/ban`,
    json('POST', {}),
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ banned: true });
  expect(
    await deps.db
      .select()
      .from(session)
      .where(eq(session.userId, editor.user!.id)),
  ).toEqual([]);
  await expectCode(
    await anon.request('/api/admin/posts', { headers: { cookie } }),
    401,
    'UNAUTHENTICATED',
  );
  expect((await login(editor.email, editor.password)).status).toBe(403);
  const unbanned = await admin.request(
    `/api/admin/users/${editor.user!.id}/unban`,
    json('POST', {}),
  );
  expect(unbanned.status).toBe(200);
  const nextLogin = await login(editor.email, editor.password);
  expect(nextLogin.status).toBe(200);
  editor.cookie = cookieFrom(nextLogin);
});

it('restablecer cambia hash, marca gate, revoca sesiones y audita sin contraseña', async () => {
  const before = await create();
  const signed = await login(before.email, TEST_PASSWORD);
  expect(signed.status).toBe(200);
  const oldCookie = cookieFrom(signed);
  await deps.db
    .update(user)
    .set({ mustChangePassword: false })
    .where(eq(user.id, before.id));
  const password = 'TEST_ONLY_nueva_123456789';
  const response = await admin.request(
    `/api/admin/users/${before.id}/password`,
    json('POST', { password }),
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ mustChangePassword: true });
  await expectCode(
    await anon.request('/api/admin/posts', { headers: { cookie: oldCookie } }),
    401,
    'UNAUTHENTICATED',
  );
  expect((await login(before.email, TEST_PASSWORD)).status).toBe(401);
  expect((await login(before.email, password)).status).toBe(200);
  const rows = await deps.db
    .select()
    .from(auditLog)
    .where(
      and(
        eq(auditLog.entityType, 'user'),
        eq(auditLog.entityId, before.id),
        eq(auditLog.action, 'update'),
      ),
    );
  expect(rows).toHaveLength(1);
  expect(JSON.parse(rows[0]!.metadata!)).toEqual({ change: 'password_reset' });
  expect(rows[0]!.userEmail).toBe(admin.email);
  expect(JSON.stringify(rows)).not.toContain(password);
  expect(JSON.stringify(rows)).not.toContain(TEST_PASSWORD);
});

it('audita crear, cambiar rol, bloquear y desbloquear con correo del actor', async () => {
  const target = await create();
  for (const [suffix, method, body] of [
    ['role', 'PUT', { role: 'admin' }],
    ['ban', 'POST', {}],
    ['unban', 'POST', {}],
  ] as const) {
    const response = await admin.request(
      `/api/admin/users/${target.id}/${suffix}`,
      json(method, body),
    );
    expect(response.status).toBe(200);
  }
  const rows = await deps.db
    .select()
    .from(auditLog)
    .where(
      and(eq(auditLog.entityType, 'user'), eq(auditLog.entityId, target.id)),
    );
  expect(rows.map((row) => row.action).sort()).toEqual(
    ['create', 'role_change', 'ban', 'unban'].sort(),
  );
  expect(
    rows.every(
      (row) => row.userId === admin.user!.id && row.userEmail === admin.email,
    ),
  ).toBe(true);
  expect(JSON.stringify(rows)).not.toContain(TEST_PASSWORD);
});

it('cuenta propia: rol y bloqueo prohibidos, sin auditoría de acciones rechazadas', async () => {
  await expectCode(
    await admin.request(
      `/api/admin/users/${admin.user!.id}/role`,
      json('PUT', { role: 'editor' }),
    ),
    403,
    'SELF_ACTION_FORBIDDEN',
  );
  await expectCode(
    await admin.request(
      `/api/admin/users/${admin.user!.id}/ban`,
      json('POST', {}),
    ),
    403,
    'SELF_ACTION_FORBIDDEN',
  );
});

it('último admin activo protegido en el servicio, sin depender de las rutas', async () => {
  const admins = await deps.db
    .select()
    .from(user)
    .where(eq(user.role, 'admin'));
  // Keep exactly one active admin; the synthetic actor only reaches the service
  // invariant. HTTP requests cannot target their own account (403 has priority).
  await deps.db
    .update(user)
    .set({ banned: true })
    .where(eq(user.role, 'admin'));
  const last = await insertUser({ role: 'admin' });
  const headers = new Headers({ cookie: admin.cookie });
  try {
    await expect(
      changeUserRole(deps, admin.user!, last.id, { role: 'editor' }, headers),
    ).rejects.toMatchObject({ code: 'LAST_ADMIN' });
    await expect(
      banUser(deps, admin.user!, last.id, headers),
    ).rejects.toMatchObject({ code: 'LAST_ADMIN' });
    const [unchanged] = await deps.db
      .select()
      .from(user)
      .where(eq(user.id, last.id));
    expect(unchanged).toMatchObject({ role: 'admin', banned: false });
  } finally {
    await deps.db.delete(user).where(eq(user.id, last.id));
    for (const row of admins)
      await deps.db
        .update(user)
        .set({ banned: row.banned })
        .where(eq(user.id, row.id));
  }
});

it('cuenta inexistente 404 y correo duplicado 409, con envelope propio', async () => {
  const target = await create();
  await expectCode(
    await admin.request(
      '/api/admin/users',
      json('POST', {
        name: 'Duplicada',
        email: target.email.toUpperCase(),
        role: 'editor',
        password: TEST_PASSWORD,
      }),
    ),
    409,
    'CONFLICT',
  );
  for (const [suffix, method, body] of [
    ['role', 'PUT', { role: 'editor' }],
    ['ban', 'POST', {}],
    ['unban', 'POST', {}],
    ['password', 'POST', { password: TEST_PASSWORD }],
  ] as const) {
    await expectCode(
      await admin.request(
        `/api/admin/users/missing/${suffix}`,
        json(method, body),
      ),
      404,
      'NOT_FOUND',
    );
  }
  expect((await admin.request('/api/auth/admin/list-users')).status).toBe(404);
});

it.each(['role', 'ban'] as const)(
  'carrera de dos admins: %s nunca deja cero activos',
  async (operation) => {
    const admins = await deps.db
      .select()
      .from(user)
      .where(eq(user.role, 'admin'));
    await deps.db
      .update(user)
      .set({ banned: true })
      .where(eq(user.role, 'admin'));
    await deps.db
      .update(user)
      .set({ banned: false })
      .where(eq(user.id, admin.user!.id));
    await deps.db
      .update(user)
      .set({ banned: false })
      .where(eq(user.id, unconfigured.user!.id));
    let arrivals = 0;
    let release!: () => void;
    const bothChecked = new Promise<void>((resolve) => {
      release = resolve;
    });
    const count = vi
      .spyOn(repository, 'activeAdminCount')
      .mockImplementation(async () => {
        if (++arrivals === 2) release();
        await bothChecked;
        return 2;
      });
    const actors = [admin, unconfigured];
    try {
      const outcomes = await Promise.allSettled(
        actors.map((actor, index) => {
          const target = actors[1 - index]!;
          const headers = new Headers({ cookie: actor.cookie });
          return operation === 'role'
            ? changeUserRole(
                deps,
                actor.user!,
                target.user!.id,
                { role: 'editor' },
                headers,
              )
            : banUser(deps, actor.user!, target.user!.id, headers);
        }),
      );
      expect(
        outcomes.filter((result) => result.status === 'fulfilled'),
      ).toHaveLength(1);
      const remaining = await deps.db
        .select()
        .from(user)
        .where(and(eq(user.role, 'admin'), eq(user.banned, false)));
      expect(remaining).toHaveLength(1);
      const rejected = outcomes.find((result) => result.status === 'rejected');
      expect(rejected?.status).toBe('rejected');
      if (rejected?.status === 'rejected') {
        expect(['LAST_ADMIN', 'FORBIDDEN', 'UNAUTHENTICATED']).toContain(
          (rejected.reason as { code: string }).code,
        );
      }
    } finally {
      count.mockRestore();
      for (const row of admins)
        await deps.db
          .update(user)
          .set({ role: row.role, banned: row.banned })
          .where(eq(user.id, row.id));
    }
  },
);
