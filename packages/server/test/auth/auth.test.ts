import { env } from 'cloudflare:workers';
import {
  createDb,
  auditLog,
  user,
  rateLimit,
  twoFactor,
  session,
  verification,
} from '@fo/db';
import { eq, and } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../src/app';
import { createAuth } from '../../src/auth/better-auth';
import { requireRole } from '../../src/auth/require-role';
import { testDeps } from '../helpers/db';
import { request } from '../helpers/request';
import {
  asAnon,
  asEditor,
  asAdmin,
  asAdminWithout2FA,
  createSignedInUser,
  cookieFrom,
  installTurnstileMock,
  TEST_CAPTCHA,
  TEST_PASSWORD,
  totp,
  type AuthFixture,
} from '../helpers/auth';

const db = createDb(env.DB);
const json = (body: unknown, captcha = TEST_CAPTCHA): RequestInit => ({
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'x-captcha-response': captcha,
  },
  body: JSON.stringify(body),
});
const app = createApp()
  .get('/api/admin/test-editor', requireRole('editor'), (c) =>
    c.json({ user: c.var.user }),
  )
  .get('/api/admin/test-admin', requireRole('admin'), (c) =>
    c.json({ user: c.var.user }),
  );
let editor: AuthFixture;
let admin: AuthFixture;
let unconfiguredAdmin: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;

beforeAll(async () => {
  turnstile = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  unconfiguredAdmin = await asAdminWithout2FA();
}, 60_000);
afterAll(() => turnstile?.mockRestore());

describe('auth CA-6 and CA-7', () => {
  it('has real role fixtures, a verified TOTP and HttpOnly/Lax cookies', async () => {
    const response = await editor.request('/api/auth/get-session');
    const session = (await response.json()) as {
      user: { role: string; mustChangePassword: boolean };
      session: { expiresAt: string };
    };
    expect(session.user.role).toBe('editor');
    expect(session.user.mustChangePassword).toBe(false);
    expect(
      new Date(session.session.expiresAt).getTime() - Date.now(),
    ).toBeGreaterThan(6 * 86_400_000);
    const [factor] = await db
      .select()
      .from(twoFactor)
      .where(eq(twoFactor.userId, admin.user!.id));
    expect(factor?.verified).toBe(true);
    const login = await asAnon().request(
      '/api/auth/sign-in/email',
      json({ email: editor.email, password: TEST_PASSWORD }),
    );
    expect(login.status).toBe(200);
    expect(login.headers.get('set-cookie')).toContain('HttpOnly');
    expect(login.headers.get('set-cookie')).toContain('SameSite=Lax');
    expect(login.headers.get('cache-control')).toBe('private, no-store');
    expect(login.headers.get('x-request-id')).toBeTruthy();
  });

  it('renews the session cookie during authenticated admin activity', async () => {
    await db
      .update(session)
      .set({
        expiresAt: new Date(Date.now() + 5 * 86_400_000),
        updatedAt: new Date(Date.now() - 2 * 86_400_000),
      })
      .where(eq(session.userId, editor.user!.id));
    const response = await editor.request('/api/admin/test-editor', {}, app);
    expect(response.status).toBe(200);
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    const [renewed] = await db
      .select()
      .from(session)
      .where(eq(session.userId, editor.user!.id));
    expect(renewed!.expiresAt.getTime() - Date.now()).toBeGreaterThan(
      6 * 86_400_000,
    );
  });

  it('rejects missing and invalid Turnstile and audits the attempted email', async () => {
    for (const captcha of ['', 'TEST_ONLY_invalid']) {
      const response = await asAnon().request(
        '/api/auth/sign-in/email',
        json({ email: editor.email, password: TEST_PASSWORD }, captcha),
      );
      expect([400, 403]).toContain(response.status);
      expect(response.headers.get('set-cookie')).toBeNull();
      expect(await response.json()).toHaveProperty(
        'code',
        captcha ? 'VERIFICATION_FAILED' : 'MISSING_RESPONSE',
      );
    }
    const failures = await db
      .select()
      .from(auditLog)
      .where(
        and(
          eq(auditLog.action, 'login_failed'),
          eq(auditLog.userEmail, editor.email),
        ),
      );
    expect(failures.length).toBeGreaterThanOrEqual(2);
    expect(JSON.stringify(failures)).not.toContain(TEST_PASSWORD);
  });

  it('requires trusted Origin on mutations', async () => {
    const init = json({ email: editor.email, password: TEST_PASSWORD });
    const response = await request('/api/auth/sign-in/email', {
      ...init,
      headers: {
        ...init.headers,
        origin: 'https://attacker.example',
        'cf-connecting-ip': '192.0.2.110',
      },
    });
    expect(response.status).toBe(403);
  });

  it('enforces 5 attempts/minute per trusted IP across fresh factory instances', async () => {
    const anon = asAnon();
    anon.ip = '192.0.2.20';
    for (let i = 0; i < 5; i++) {
      const response = await anon.request(
        '/api/auth/sign-in/email',
        json({ email: editor.email, password: 'TEST_ONLY_wrong_password' }),
      );
      expect(response.status).toBe(401);
    }
    const limited = await anon.request(
      '/api/auth/sign-in/email',
      json({ email: editor.email, password: TEST_PASSWORD }),
    );
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get('x-retry-after'))).toBeGreaterThan(0);
    expect(
      (await db.select().from(rateLimit)).some((row) => row.count === 5),
    ).toBe(true);
    anon.ip = '192.0.2.21';
    expect(
      (
        await anon.request(
          '/api/auth/sign-in/email',
          json({ email: editor.email, password: TEST_PASSWORD }),
        )
      ).status,
    ).toBe(200);
  }, 30_000);

  it('does not rate limit session reads from one IP', async () => {
    const actor = await asEditor();
    actor.ip = '192.0.2.23';
    for (let i = 0; i < 110; i++) {
      const response = await actor.request('/api/auth/get-session');
      expect(response.status).toBe(200);
      expect(
        ((await response.json()) as { user: { id: string } }).user.id,
      ).toBe(actor.user!.id);
    }
  }, 30_000);

  it('rate limits two-factor endpoints as well', async () => {
    const anon = asAnon();
    anon.ip = '192.0.2.22';
    for (let i = 0; i < 5; i++) {
      expect(
        (
          await anon.request(
            '/api/auth/two-factor/verify-totp',
            json({ code: '123456' }),
          )
        ).status,
      ).toBe(401);
    }
    expect(
      (
        await anon.request(
          '/api/auth/two-factor/verify-totp',
          json({ code: '123456' }),
        )
      ).status,
    ).toBe(429);
  });

  it('rejects HTTP signup, plugin admin and email recovery for every role', async () => {
    for (const actor of [asAnon(), editor, admin]) {
      for (const path of [
        'sign-up/email',
        'admin/create-user',
        'admin/set-user-password',
        'request-password-reset',
        'reset-password',
        'forget-password',
        'send-verification-email',
      ]) {
        const response = await actor.request(
          `/api/auth/${path}`,
          json({ email: editor.email, password: TEST_PASSWORD }),
        );
        expect(response.status).toBe(404);
        expect(await response.json()).toEqual({
          code: 'NOT_FOUND',
          message: 'Not found',
        });
      }
    }
  });

  it('keeps signup disabled even for direct API calls', async () => {
    await expect(
      createAuth(testDeps()).api.signUpEmail({
        body: {
          email: 'signup@example.test',
          password: TEST_PASSWORD,
          name: 'Sin permiso',
        },
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('requires session and the minimum route role', async () => {
    expect(
      (await asAnon().request('/api/admin/test-editor', {}, app)).status,
    ).toBe(401);
    const denied = await editor.request('/api/admin/test-admin', {}, app);
    expect(denied.status).toBe(403);
    expect(await denied.json()).toHaveProperty('error.code', 'FORBIDDEN');
    expect(
      (await editor.request('/api/admin/test-editor', {}, app)).status,
    ).toBe(200);
    expect((await admin.request('/api/admin/test-admin', {}, app)).status).toBe(
      200,
    );
    expect(
      (await admin.request('/api/admin/test-editor', {}, app)).status,
    ).toBe(200);
  });

  it('gates every admin path until 2FA is enabled but permits account setup', async () => {
    for (const path of [
      '/api/admin/test-editor',
      '/api/admin/users',
      '/api/admin/nonexistent',
    ]) {
      const response = await unconfiguredAdmin.request(path, {}, app);
      expect(response.status).toBe(403);
      expect(await response.json()).toHaveProperty(
        'error.code',
        'TWO_FACTOR_REQUIRED',
      );
    }
    expect(
      (await unconfiguredAdmin.request('/api/auth/get-session')).status,
    ).toBe(200);
  });

  it('blocks temporary passwords until a successful captcha-protected change', async () => {
    const temporary = await createSignedInUser('editor', {
      mustChangePassword: true,
    });
    const gated = await temporary.request('/api/admin/test-editor', {}, app);
    expect(await gated.json()).toHaveProperty(
      'error.code',
      'PASSWORD_CHANGE_REQUIRED',
    );
    const changeBody = {
      currentPassword: TEST_PASSWORD,
      newPassword: 'TEST_ONLY_changed_password_12345',
      revokeOtherSessions: true,
    };
    expect(
      (
        await temporary.request(
          '/api/auth/change-password',
          json(changeBody, ''),
        )
      ).status,
    ).toBe(400);
    expect(
      (await temporary.request('/api/admin/test-editor', {}, app)).status,
    ).toBe(403);
    const wrong = await temporary.request(
      '/api/auth/change-password',
      json({ ...changeBody, currentPassword: 'wrong_password' }),
    );
    expect(wrong.ok).toBe(false);
    expect(
      (await db.select().from(user).where(eq(user.id, temporary.user!.id)))[0]
        ?.mustChangePassword,
    ).toBe(true);
    const changed = await temporary.request(
      '/api/auth/change-password',
      json(changeBody),
    );
    expect(changed.status).toBe(200);
    temporary.cookie = cookieFrom(changed, temporary.cookie);
    expect(
      (await temporary.request('/api/admin/test-editor', {}, app)).status,
    ).toBe(200);
    expect(
      (await db.select().from(user).where(eq(user.id, temporary.user!.id)))[0]
        ?.mustChangePassword,
    ).toBe(false);
  }, 30_000);

  it('enforces password minimum on the self-service change', async () => {
    const response = await editor.request(
      '/api/auth/change-password',
      json({ currentPassword: TEST_PASSWORD, newPassword: 'short' }),
    );
    expect(response.ok).toBe(false);
  });

  it('rejects banned users and ignores a banned active session', async () => {
    const blocked = await createSignedInUser('editor');
    await db
      .update(user)
      .set({ banned: true })
      .where(eq(user.id, blocked.user!.id));
    const login = await blocked.request(
      '/api/auth/sign-in/email',
      json({ email: blocked.email, password: TEST_PASSWORD }),
    );
    expect(login.status).toBe(403);
    expect(await login.json()).toHaveProperty('code', 'BANNED_USER');
    expect(
      (await blocked.request('/api/admin/test-editor', {}, app)).status,
    ).toBe(401);
  });

  it('does not let admins disable their 2FA', async () => {
    admin.ip = '192.0.2.80';
    const disabled = await admin.request(
      '/api/auth/two-factor/disable',
      json({ password: TEST_PASSWORD }),
    );
    expect(disabled.status).toBe(403);
    expect(await disabled.json()).toHaveProperty('code', 'TWO_FACTOR_REQUIRED');
    expect(
      (await db.select().from(user).where(eq(user.id, admin.user!.id)))[0]
        ?.twoFactorEnabled,
    ).toBe(true);
  });

  it('allows an editor to enable, verify and disable optional 2FA', async () => {
    const optional = await asEditor();
    const failures = () =>
      db.select().from(auditLog).where(eq(auditLog.action, 'login_failed'));
    const before = await failures();
    expect(
      (
        await optional.request(
          '/api/auth/two-factor/enable',
          json({ password: 'TEST_ONLY_wrong_password' }),
        )
      ).ok,
    ).toBe(false);
    const enable = await optional.request(
      '/api/auth/two-factor/enable',
      json({ password: TEST_PASSWORD }),
    );
    expect(enable.status).toBe(200);
    const { totpURI } = (await enable.json()) as { totpURI: string };
    for (const path of ['verify-totp', 'verify-backup-code']) {
      expect(
        (
          await optional.request(
            `/api/auth/two-factor/${path}`,
            json({ code: 'TEST_ONLY_invalid_enrollment_code' }),
          )
        ).ok,
      ).toBe(false);
    }
    expect(await failures()).toHaveLength(before.length);
    const verify = await optional.request(
      '/api/auth/two-factor/verify-totp',
      json({ code: await totp(new URL(totpURI).searchParams.get('secret')!) }),
    );
    expect(verify.status).toBe(200);
    optional.cookie = cookieFrom(verify, optional.cookie);
    const disable = await optional.request(
      '/api/auth/two-factor/disable',
      json({ password: TEST_PASSWORD }),
    );
    expect(disable.status).toBe(200);
    expect(
      (await db.select().from(user).where(eq(user.id, optional.user!.id)))[0]
        ?.twoFactorEnabled,
    ).toBe(false);
  }, 30_000);

  it.each(['verify-totp', 'verify-backup-code'])(
    'audits exactly one pending-login failure for %s, including rate limits',
    async (endpoint) => {
      const pending = asAnon();
      pending.ip = endpoint === 'verify-totp' ? '192.0.2.83' : '192.0.2.84';
      const login = await pending.request(
        '/api/auth/sign-in/email',
        json({ email: admin.email, password: TEST_PASSWORD }),
      );
      expect(await login.json()).toHaveProperty('twoFactorRedirect', true);
      pending.cookie = cookieFrom(login);
      const failures = () =>
        db
          .select()
          .from(auditLog)
          .where(
            and(
              eq(auditLog.action, 'login_failed'),
              eq(auditLog.ipAddress, pending.ip),
            ),
          );
      expect(await failures()).toHaveLength(0);
      const invalidCode = 'TEST_ONLY_invalid_second_factor';
      const invalid = await pending.request(
        `/api/auth/two-factor/${endpoint}`,
        json({ code: invalidCode, email: editor.email }),
      );
      expect(invalid.status).toBe(401);
      expect(await invalid.json()).toHaveProperty(
        'code',
        endpoint === 'verify-totp' ? 'INVALID_CODE' : 'INVALID_BACKUP_CODE',
      );
      const rows = await failures();
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        userId: admin.user!.id,
        userEmail: admin.email,
        metadata: JSON.stringify({ step: 'two_factor' }),
      });
      expect(JSON.stringify(rows)).not.toContain(invalidCode);
      expect(JSON.stringify(rows)).not.toContain(pending.cookie);
      // Malformed bodies fill the IP bucket without locking the account.
      for (let i = 0; i < 4; i++) {
        expect(
          (await pending.request(`/api/auth/two-factor/${endpoint}`, json({})))
            .status,
        ).toBe(400);
      }
      expect(await failures()).toHaveLength(5);
      const limited = await pending.request(
        `/api/auth/two-factor/${endpoint}`,
        json({ code: invalidCode }),
      );
      expect(limited.status).toBe(429);
      const limitedRows = await failures();
      expect(limitedRows).toHaveLength(6);
      expect(limitedRows.every((row) => row.userEmail === admin.email)).toBe(
        true,
      );
      expect(
        limitedRows.every(
          (row) => row.metadata === JSON.stringify({ step: 'two_factor' }),
        ),
      ).toBe(true);
    },
  );

  it.each(['tampered', 'expired', 'missing'])(
    'does not attribute a %s two-factor challenge to a user',
    async (kind) => {
      const pending = asAnon();
      pending.ip = {
        tampered: '192.0.2.85',
        expired: '192.0.2.86',
        missing: '192.0.2.87',
      }[kind]!;
      if (kind !== 'missing') {
        const login = await pending.request(
          '/api/auth/sign-in/email',
          json({ email: admin.email, password: TEST_PASSWORD }),
        );
        expect(await login.json()).toHaveProperty('twoFactorRedirect', true);
        pending.cookie = cookieFrom(login);
        if (kind === 'tampered') {
          pending.cookie = pending.cookie.replace('=2fa-', '=2fa-tampered-');
        } else {
          await db
            .update(verification)
            .set({ expiresAt: new Date(0) })
            .where(eq(verification.value, admin.user!.id));
        }
      }
      const response = await pending.request(
        '/api/auth/two-factor/verify-totp',
        json({ code: 'TEST_ONLY_invalid_second_factor', email: admin.email }),
      );
      expect(response.status).toBe(401);
      const rows = await db
        .select()
        .from(auditLog)
        .where(
          and(
            eq(auditLog.action, 'login_failed'),
            eq(auditLog.ipAddress, pending.ip),
          ),
        );
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        userId: null,
        userEmail: null,
        metadata: JSON.stringify({ step: 'two_factor' }),
      });
    },
  );

  it('does not create a session or login audit until the second factor succeeds', async () => {
    const pending = asAnon();
    pending.ip = '192.0.2.81';
    const before = await db
      .select()
      .from(auditLog)
      .where(
        and(eq(auditLog.action, 'login'), eq(auditLog.userId, admin.user!.id)),
      );
    const login = await pending.request(
      '/api/auth/sign-in/email',
      json({ email: admin.email, password: TEST_PASSWORD }),
    );
    expect(await login.json()).toHaveProperty('twoFactorRedirect', true);
    pending.cookie = cookieFrom(login);
    expect(
      await (await pending.request('/api/auth/get-session')).json(),
    ).toBeNull();
    expect(
      await db
        .select()
        .from(auditLog)
        .where(
          and(
            eq(auditLog.action, 'login'),
            eq(auditLog.userId, admin.user!.id),
          ),
        ),
    ).toHaveLength(before.length);
    const verified = await pending.request(
      '/api/auth/two-factor/verify-backup-code',
      json({ code: admin.backupCodes![0] }),
    );
    expect(verified.status).toBe(200);
    pending.cookie = cookieFrom(verified, pending.cookie);
    expect(
      (await pending.request('/api/admin/test-admin', {}, app)).status,
    ).toBe(200);
    expect(
      await db
        .select()
        .from(auditLog)
        .where(
          and(
            eq(auditLog.action, 'login'),
            eq(auditLog.userId, admin.user!.id),
          ),
        ),
    ).toHaveLength(before.length + 1);
  });

  it('writes structured userId logs without credentials or cookies', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      await editor.request('/api/admin/test-editor', {}, app);
      const output = log.mock.calls.map(
        ([line]) => JSON.parse(String(line)) as { userId: string },
      );
      expect(output).toContainEqual(
        expect.objectContaining({ userId: editor.user!.id }),
      );
      const text = JSON.stringify(output);
      expect(text).not.toContain(TEST_PASSWORD);
      expect(text).not.toContain(editor.cookie);
    } finally {
      log.mockRestore();
    }
  });

  it('revokes other sessions and audits logout, invalidating its cookie', async () => {
    const extra = await editor.request(
      '/api/auth/sign-in/email',
      json({ email: editor.email, password: TEST_PASSWORD }),
    );
    expect(extra.status).toBe(200);
    const extraCookie = cookieFrom(extra);
    expect(
      (await editor.request('/api/auth/revoke-other-sessions', json({})))
        .status,
    ).toBe(200);
    expect(
      await (
        await request('/api/auth/get-session', {
          headers: { cookie: extraCookie },
        })
      ).json(),
    ).toBeNull();
    expect((await editor.request('/api/auth/sign-out', json({}))).status).toBe(
      200,
    );
    expect(
      await (await editor.request('/api/auth/get-session')).json(),
    ).toBeNull();
    const logouts = await db
      .select()
      .from(auditLog)
      .where(
        and(
          eq(auditLog.action, 'logout'),
          eq(auditLog.userId, editor.user!.id),
        ),
      );
    expect(logouts.length).toBeGreaterThan(0);
  });
});
