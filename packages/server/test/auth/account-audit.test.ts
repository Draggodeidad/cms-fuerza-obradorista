import { auditLog } from '@fo/db';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { testDeps } from '../helpers/db';
import {
  asAnon,
  asEditor,
  cookieFrom,
  installTurnstileMock,
  TEST_CAPTCHA,
  TEST_PASSWORD,
  totp,
  type AuthFixture,
} from '../helpers/auth';

const db = testDeps().db;
const json = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'x-captcha-response': TEST_CAPTCHA,
  },
  body: JSON.stringify(body),
});
let turnstile: ReturnType<typeof installTurnstileMock>;
beforeAll(() => {
  turnstile = installTurnstileMock();
});
afterAll(() => turnstile.mockRestore());

async function auditDelta(run: () => Promise<Response>) {
  const before = new Set(
    (await db.select().from(auditLog)).map(({ id }) => id),
  );
  const response = await run();
  const rows = (await db.select().from(auditLog)).filter(
    ({ id }) => !before.has(id),
  );
  return { response, rows };
}

async function expectUpdate(
  actor: AuthFixture,
  path: string,
  body: unknown,
  change: string,
) {
  const { response, rows } = await auditDelta(() =>
    actor.request(`/api/auth/${path}`, json(body)),
  );
  expect(response.status).toBe(200);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    userId: actor.user!.id,
    userEmail: actor.email,
    action: 'update',
    entityType: path === 'revoke-other-sessions' ? 'session' : 'user',
    ...(path === 'revoke-other-sessions' ? {} : { entityId: actor.user!.id }),
    ipAddress: actor.ip,
  });
  // Exact allowlist: never persist submitted credentials, codes or response secrets.
  expect(JSON.parse(rows[0]!.metadata!)).toEqual({ change });
  actor.cookie = cookieFrom(response, actor.cookie);
  return response;
}

async function startEnrollment(actor: AuthFixture) {
  const response = await actor.request(
    '/api/auth/two-factor/enable',
    json({ password: TEST_PASSWORD }),
  );
  expect(response.status).toBe(200);
  const { totpURI } = (await response.json()) as { totpURI: string };
  return new URL(totpURI).searchParams.get('secret')!;
}

async function finishEnrollment(actor: AuthFixture, secret: string) {
  const response = await actor.request(
    '/api/auth/two-factor/verify-totp',
    json({ code: await totp(secret) }),
  );
  expect(response.status).toBe(200);
  actor.cookie = cookieFrom(response, actor.cookie);
}

describe('account mutation audit (T18, CA-18)', () => {
  it('audits starting enrollment without retaining its TOTP URI or backup codes', async () => {
    const actor = await asEditor();
    await expectUpdate(
      actor,
      'two-factor/enable',
      { password: TEST_PASSWORD },
      'two_factor_enrollment_started',
    );
  });

  it('audits enrollment confirmation once and does not classify a repeated check as enrollment', async () => {
    const actor = await asEditor();
    const secret = await startEnrollment(actor);
    const code = await totp(secret);
    await expectUpdate(
      actor,
      'two-factor/verify-totp',
      { code },
      'two_factor_enabled',
    );
    const { response, rows } = await auditDelta(() =>
      actor.request('/api/auth/two-factor/verify-totp', json({ code })),
    );
    expect(response.status).toBe(200);
    expect(rows).toHaveLength(0);
  });

  it('audits disabling optional 2FA', async () => {
    const actor = await asEditor();
    await finishEnrollment(actor, await startEnrollment(actor));
    await expectUpdate(
      actor,
      'two-factor/disable',
      { password: TEST_PASSWORD },
      'two_factor_disabled',
    );
  });

  it('audits a password change even when it rotates the session', async () => {
    const actor = await asEditor();
    await expectUpdate(
      actor,
      'change-password',
      {
        currentPassword: TEST_PASSWORD,
        newPassword: 'TEST_ONLY_changed_password_123',
        revokeOtherSessions: true,
      },
      'password_changed',
    );
    expect(
      await (await actor.request('/api/auth/get-session')).json(),
    ).toHaveProperty('user.id', actor.user!.id);
  });

  it('audits revoking other sessions while retaining the actor session', async () => {
    const actor = await asEditor();
    const login = await actor.request(
      '/api/auth/sign-in/email',
      json({ email: actor.email, password: TEST_PASSWORD }),
    );
    expect(login.status).toBe(200);
    const other = asAnon();
    other.cookie = cookieFrom(login);
    await expectUpdate(
      actor,
      'revoke-other-sessions',
      {},
      'revoke_other_sessions',
    );
    expect(
      await (await other.request('/api/auth/get-session')).json(),
    ).toBeNull();
    expect(
      await (await actor.request('/api/auth/get-session')).json(),
    ).toHaveProperty('user.id', actor.user!.id);
  });

  it.each([
    'two-factor/enable',
    'two-factor/verify-totp',
    'two-factor/disable',
    'change-password',
    'revoke-other-sessions',
  ])('does not audit a rejected %s as an update', async (path) => {
    const actor = await asEditor();
    if (path === 'two-factor/verify-totp' || path === 'two-factor/disable') {
      const secret = await startEnrollment(actor);
      if (path === 'two-factor/disable') await finishEnrollment(actor, secret);
    }
    const requester = path === 'revoke-other-sessions' ? asAnon() : actor;
    const { response, rows } = await auditDelta(() =>
      requester.request(
        `/api/auth/${path}`,
        json({
          password: 'TEST_ONLY_wrong_password',
          currentPassword: 'TEST_ONLY_wrong_password',
          newPassword: 'TEST_ONLY_new_password_123',
          code: 'TEST_ONLY_invalid_enrollment_code',
        }),
      ),
    );
    expect(response.ok).toBe(false);
    expect(rows).toHaveLength(0);
  });

  it('records a pending TOTP login as login, without an enrollment update', async () => {
    const actor = await asEditor();
    const secret = await startEnrollment(actor);
    await finishEnrollment(actor, secret);
    const pending = asAnon();
    pending.ip = actor.ip;
    const login = await pending.request(
      '/api/auth/sign-in/email',
      json({ email: actor.email, password: TEST_PASSWORD }),
    );
    expect(await login.json()).toHaveProperty('twoFactorRedirect', true);
    pending.cookie = cookieFrom(login);
    const { response, rows } = await auditDelta(() =>
      pending.request(
        '/api/auth/two-factor/verify-totp',
        json({ code: 'TEST_ONLY_invalid_login_code' }),
      ),
    );
    expect(response.status).toBe(401);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      action: 'login_failed',
      userId: actor.user!.id,
      userEmail: actor.email,
      metadata: JSON.stringify({ step: 'two_factor' }),
    });
    const success = await auditDelta(async () =>
      pending.request(
        '/api/auth/two-factor/verify-totp',
        json({ code: await totp(secret) }),
      ),
    );
    expect(success.response.status).toBe(200);
    expect(success.rows).toHaveLength(1);
    expect(success.rows[0]).toMatchObject({
      action: 'login',
      userId: actor.user!.id,
    });
  });
});
