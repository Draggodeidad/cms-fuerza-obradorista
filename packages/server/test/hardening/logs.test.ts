import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import {
  asAdmin,
  installTurnstileMock,
  cookieFrom,
  totp,
  TEST_PASSWORD,
  TEST_CAPTCHA,
  type AuthFixture,
} from '../helpers/auth';
import { uploadForm } from '../media/fixtures';
import { json } from './routes';

// These are deliberately fake canaries, never deployment credentials.
const password = 'TEST_ONLY_hardening_new_password_123';
const token = 'TEST_ONLY_bearer_canary_456';
const cookie = 'TEST_ONLY_cookie_canary_789';
const lines: string[] = [];
const secrets = new Set([password, token, cookie, TEST_PASSWORD, TEST_CAPTCHA]);
let admin: AuthFixture;
let network: ReturnType<typeof installTurnstileMock>;
const spies: ReturnType<typeof vi.spyOn>[] = [];
function rememberCookies(value: string) {
  secrets.add(value);
  for (const pair of value.split('; ')) {
    const part = pair.slice(pair.indexOf('=') + 1);
    if (part) {
      secrets.add(part);
      secrets.add(decodeURIComponent(part));
    }
  }
}
beforeAll(async () => {
  for (const method of ['log', 'info', 'warn', 'error', 'debug'] as const) {
    spies.push(
      vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
        lines.push(JSON.stringify(args));
      }),
    );
  }
  network = installTurnstileMock();
  admin = await asAdmin();
  rememberCookies(admin.cookie);
  secrets.add(admin.totpSecret!);
  for (const code of admin.backupCodes!) secrets.add(code);
}, 120_000);
afterAll(() => {
  network.mockRestore();
  for (const spy of spies) spy.mockRestore();
});

it('never logs passwords, cookies, authorization, captcha, TOTP or backup codes across real flows', async () => {
  const sensitive = (method: string, body: unknown) => {
    const init = json(method, body);
    init.headers = {
      ...init.headers,
      authorization: `Bearer ${token}`,
      'x-captcha-response': TEST_CAPTCHA,
    };
    return init;
  };
  const changed = await admin.request(
    '/api/auth/change-password',
    sensitive('POST', {
      currentPassword: TEST_PASSWORD,
      newPassword: password,
      revokeOtherSessions: true,
    }),
  );
  expect(changed.status).toBe(200);
  admin.cookie = cookieFrom(changed, admin.cookie);
  rememberCookies(admin.cookie);
  expect(
    (
      await admin.request(
        '/api/admin/users',
        sensitive('POST', {
          name: 'Prueba de logs',
          email: `${crypto.randomUUID()}@example.test`,
          role: 'editor',
          password,
        }),
      )
    ).status,
  ).toBe(201);
  const form = uploadForm();
  form.set('altText', password);
  form.set('credit', token);
  expect(
    (
      await admin.request('/api/admin/media', {
        method: 'POST',
        body: form,
        headers: { authorization: `Bearer ${token}` },
      })
    ).status,
  ).toBe(201);
  expect((await admin.request('/api/auth/sign-out', json('POST'))).status).toBe(
    200,
  );
  admin.cookie = `hardening_canary=${cookie}`;
  const failed = await admin.request(
    `/api/auth/sign-in/email?token=${token}`,
    sensitive('POST', { email: admin.email, password: TEST_PASSWORD }),
  );
  expect(failed.status).toBe(401);
  const login = await admin.request(
    '/api/auth/sign-in/email',
    sensitive('POST', { email: admin.email, password }),
  );
  expect(login.status).toBe(200);
  expect(await login.json()).toMatchObject({ twoFactorRedirect: true });
  admin.cookie = cookieFrom(login);
  rememberCookies(admin.cookie);
  const code = await totp(admin.totpSecret!);
  secrets.add(code);
  const verified = await admin.request(
    '/api/auth/two-factor/verify-totp',
    sensitive('POST', { code }),
  );
  expect(verified.status).toBe(200);
  admin.cookie = cookieFrom(verified, admin.cookie);
  rememberCookies(admin.cookie);
  expect(
    (
      await admin.request('/api/auth/get-session', {
        headers: { authorization: `Bearer ${token}` },
      })
    ).status,
  ).toBe(200);
  // Negative routes must also keep submitted values out of diagnostics.
  expect(
    (
      await admin.request(
        '/api/auth/two-factor/disable',
        sensitive('POST', { password }),
      )
    ).status,
  ).toBe(403);
  expect(lines.length).toBeGreaterThanOrEqual(15);
  for (const line of lines)
    for (const secret of secrets)
      expect(
        line.includes(secret),
        'A sensitive canary appeared in console output',
      ).toBe(false);
});
