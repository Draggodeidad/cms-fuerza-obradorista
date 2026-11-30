import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as authModule from '../../src/auth/better-auth';
import { createDeps } from '../../src/http/dependencies';
import { banUser, changeUserRole } from '../../src/modules/users/service';
import { insertUser, testDeps } from '../helpers/db';
import {
  asAdmin,
  asAnon,
  installTurnstileMock,
  TEST_CAPTCHA,
  TEST_PASSWORD,
  type AuthFixture,
} from '../helpers/auth';

let admin: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  turnstile = installTurnstileMock();
  admin = await asAdmin();
}, 60_000);
afterAll(() => turnstile.mockRestore());

describe('Better Auth por petición', () => {
  it('crea perezosamente una instancia por objeto deps', () => {
    const factory = vi.spyOn(authModule, 'createAuth');
    try {
      const deps = createDeps(testDeps());
      expect(factory).not.toHaveBeenCalled();
      expect(deps.getAuth()).toBe(deps.getAuth());
      expect(factory).toHaveBeenCalledTimes(1);
    } finally {
      factory.mockRestore();
    }
  });

  it('comparte una instancia durante el inicio de sesión', async () => {
    const factory = vi.spyOn(authModule, 'createAuth');
    try {
      const response = await asAnon().request('/api/auth/sign-in/email', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-captcha-response': TEST_CAPTCHA,
        },
        body: JSON.stringify({ email: admin.email, password: TEST_PASSWORD }),
      });
      expect(response.status).toBe(200);
      expect(factory).toHaveBeenCalledTimes(1);
    } finally {
      factory.mockRestore();
    }
  });

  it('construye instancias distintas en dos peticiones admin', async () => {
    const factory = vi.spyOn(authModule, 'createAuth');
    try {
      expect((await admin.request('/api/admin/users')).status).toBe(200);
      expect(factory).toHaveBeenCalledTimes(1);
      expect((await admin.request('/api/admin/users')).status).toBe(200);
      expect(factory).toHaveBeenCalledTimes(2);
      expect(factory.mock.results[0]?.value).not.toBe(
        factory.mock.results[1]?.value,
      );
    } finally {
      factory.mockRestore();
    }
  });

  it('comparte la instancia con la API interna al crear un usuario', async () => {
    const factory = vi.spyOn(authModule, 'createAuth');
    try {
      const response = await admin.request('/api/admin/users', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: 'Cuenta de prueba',
          email: `${crypto.randomUUID()}@example.test`,
          role: 'editor',
          password: TEST_PASSWORD,
        }),
      });
      expect(response.status).toBe(201);
      expect(factory).toHaveBeenCalledTimes(1);
    } finally {
      factory.mockRestore();
    }
  });
  it.each(['rol', 'bloqueo'] as const)(
    'aísla el adaptador de la instancia compartida tras %s',
    async (operation) => {
      const target = await insertUser({
        role: operation === 'rol' ? 'admin' : 'editor',
      });
      const deps = testDeps();
      const factory = vi.spyOn(authModule, 'createAuth');
      try {
        const shared = deps.getAuth();
        const originalUpdate = (await shared.$context).adapter.update;
        const headers = new Headers({ cookie: admin.cookie });
        if (operation === 'rol') {
          await changeUserRole(
            deps,
            admin.user!,
            target.id,
            { role: 'editor' },
            headers,
          );
        } else {
          await banUser(deps, admin.user!, target.id, headers);
        }
        expect(deps.getAuth()).toBe(shared);
        expect((await shared.$context).adapter.update).toBe(originalUpdate);
        expect(factory).toHaveBeenCalledTimes(2);
        const isolated = factory.mock.results[1]!.value;
        expect(isolated).not.toBe(shared);
        expect((await isolated.$context).adapter.update).not.toBe(
          originalUpdate,
        );
      } finally {
        factory.mockRestore();
      }
    },
  );
});
