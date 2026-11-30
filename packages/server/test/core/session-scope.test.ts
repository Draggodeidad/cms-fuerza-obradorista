import { env } from 'cloudflare:workers';
import { createExecutionContext } from 'cloudflare:test';
import { createDb, session } from '@fo/db';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../src/app';
import * as authModule from '../../src/auth/better-auth';
import {
  asAdmin,
  asAnon,
  asEditor,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';

let admin: AuthFixture;
let editor: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;
const key = `scope/${crypto.randomUUID()}.webp`;
beforeAll(async () => {
  turnstile = installTurnstileMock();
  admin = await asAdmin();
  editor = await asEditor();
  await env.MEDIA.put(`media/${key}`, 'image');
}, 60_000);
afterAll(async () => {
  turnstile.mockRestore();
  await env.MEDIA.delete(`media/${key}`);
});

describe('alcance de sesión', () => {
  it.each([false, true])(
    'omite auth y consultas de sesión en rutas públicas (cookie: %s)',
    async (withCookie) => {
      const queries: string[] = [];
      const db = new Proxy(env.DB, {
        get(target, prop) {
          if (prop === 'prepare')
            return (sql: string) => {
              if (/\b(?:session|user)\b/i.test(sql)) queries.push(sql);
              return target.prepare(sql);
            };
          const value: unknown = Reflect.get(target, prop, target);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      });
      const factory = vi.spyOn(authModule, 'createAuth');
      try {
        const app = createApp();
        for (const [path, status] of [
          ['/api/health', 200],
          [`/media/${key}`, 200],
          ['/media/scope/no-existe.webp', 404],
          ['/api/no-existe', 404],
          ['/api/auth/update-user', 404],
        ] as const) {
          const response = await app.request(
            path,
            { headers: withCookie ? { cookie: admin.cookie } : {} },
            { ...env, DB: db },
            createExecutionContext(),
          );
          expect(response.status, path).toBe(status);
          expect(response.headers.get('set-cookie'), path).toBeNull();
        }
        expect(factory).not.toHaveBeenCalled();
        expect(queries).toEqual([]);
        // Positive control: the wrapper must observe real session queries.
        const control = await app.request(
          '/api/admin/users',
          { headers: { cookie: admin.cookie } },
          { ...env, DB: db },
          createExecutionContext(),
        );
        expect(control.status).toBe(200);
        expect(queries.length).toBeGreaterThan(0);
      } finally {
        factory.mockRestore();
      }
    },
  );

  it.each([
    ['/api/admin/users', 200],
    ['/api/admin/no-existe', 404],
    ['/api/auth/get-session', 200],
  ] as const)('construye auth una vez en %s', async (path, status) => {
    const factory = vi.spyOn(authModule, 'createAuth');
    try {
      expect((await admin.request(path)).status).toBe(status);
      expect(factory).toHaveBeenCalledTimes(1);
    } finally {
      factory.mockRestore();
    }
  });

  it('conserva permisos y gates en rutas existentes e inexistentes', async () => {
    expect((await asAnon().request('/api/admin/users')).status).toBe(401);
    expect((await editor.request('/api/admin/users')).status).toBe(403);
    expect((await admin.request('/api/admin/users')).status).toBe(200);
    expect((await asAnon().request('/api/admin/no-existe')).status).toBe(401);
    expect((await admin.request('/api/admin/no-existe')).status).toBe(404);
  });

  it.each(['GET', 'POST', 'DELETE'])(
    'protege variantes de admin con %s',
    async (method) => {
      const factory = vi.spyOn(authModule, 'createAuth');
      try {
        for (const path of [
          '/api/admin',
          '/api/admin/',
          '/api/admin/no-existe',
        ]) {
          factory.mockClear();
          expect((await asAnon().request(path, { method })).status, path).toBe(
            401,
          );
          expect(factory, path).toHaveBeenCalledTimes(1);
        }
        for (const path of ['/api/adminx', '/api/Admin/users']) {
          factory.mockClear();
          expect((await asAnon().request(path, { method })).status, path).toBe(
            404,
          );
          expect(factory, path).not.toHaveBeenCalled();
        }
      } finally {
        factory.mockRestore();
      }
    },
  );

  it('solo renueva la cookie en admin cuando corresponde', async () => {
    await createDb(env.DB)
      .update(session)
      .set({
        expiresAt: new Date(Date.now() + 5 * 86_400_000),
        updatedAt: new Date(Date.now() - 2 * 86_400_000),
      })
      .where(eq(session.userId, admin.user!.id));
    expect(
      (await admin.request('/api/health')).headers.get('set-cookie'),
    ).toBeNull();
    expect(
      (await admin.request('/api/no-existe')).headers.get('set-cookie'),
    ).toBeNull();
    const response = await admin.request('/api/admin/users');
    expect(response.status).toBe(200);
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
  });
});
