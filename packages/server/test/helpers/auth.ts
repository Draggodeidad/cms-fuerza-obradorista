/**
 * Real Better Auth fixtures for T08–T16. In beforeAll: installTurnstileMock(),
 * then await asEditor()/asAdmin()/asAdminWithout2FA() ONCE per file; reuse the
 * returned fixture.request(path, init, optionalTestApp). In afterAll restore
 * the mock. These helpers do not insert sessions or bypass password/TOTP checks.
 * asAnon() has the same request interface. Never log fixture credentials/cookies.
 */
import { env } from 'cloudflare:workers';
import { vi } from 'vitest';
import type { AuthUser } from '@fo/shared/auth';
import type { Role } from '@fo/shared/enums';
import { createAuth, toAuthUser } from '../../src/auth/better-auth';
import { createApp } from '../../src/app';
import { testDeps } from './db';
import { request } from './request';

// Public, intentionally fake values used only by tests.
export const TEST_PASSWORD = 'TEST_ONLY_password_123456789';
export const TEST_CAPTCHA = 'TEST_ONLY_valid_turnstile';

/** The current Workers pool has no fetchMock; fail closed on any other fetch. */
export function installTurnstileMock() {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input, init) => {
      const url = input instanceof Request ? input.url : String(input);
      if (url !== 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
        throw new Error('Unexpected network request in auth tests');
      }
      const payload = JSON.parse(String(init?.body)) as { response?: string };
      return Response.json({ success: payload.response === TEST_CAPTCHA });
    });
}

export function cookieFrom(response: Response, previous = ''): string {
  const jar = new Map(
    previous
      .split('; ')
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        return [part.slice(0, index), part.slice(index + 1)];
      }),
  );
  for (const cookie of response.headers.getSetCookie()) {
    const part = cookie.split(';')[0]!;
    const index = part.indexOf('=');
    const key = part.slice(0, index);
    const value = part.slice(index + 1);
    if (value) jar.set(key, value);
    else jar.delete(key);
  }
  return [...jar].map(([key, value]) => `${key}=${value}`).join('; ');
}

/** RFC 6238, SHA-1 / 6 digits / 30 s; secret is the URI's Base32 secret. */
export async function totp(secret: string): Promise<string> {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const character of secret.toUpperCase().replace(/=+$/, '')) {
    const index = alphabet.indexOf(character);
    if (index < 0) throw new Error('Invalid Base32 secret');
    bits += index.toString(2).padStart(5, '0');
  }
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  const key = await crypto.subtle.importKey(
    'raw',
    bytes,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign'],
  );
  const counter = new ArrayBuffer(8);
  new DataView(counter).setBigUint64(
    0,
    BigInt(Math.floor(Date.now() / 30_000)),
  );
  const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', key, counter));
  const offset = hmac[hmac.length - 1]! & 15;
  const code = new DataView(hmac.buffer).getUint32(offset) & 0x7fffffff;
  return String(code % 1_000_000).padStart(6, '0');
}

export interface AuthFixture {
  cookie: string;
  user: AuthUser | null;
  email: string;
  password: string;
  ip: string;
  totpSecret?: string;
  backupCodes?: string[];
  request: (
    path: string,
    init?: RequestInit,
    app?: ReturnType<typeof createApp>,
  ) => Promise<Response>;
}

function fixture(
  cookie = '',
  user: AuthUser | null = null,
  ip = '192.0.2.1',
): AuthFixture {
  const result: AuthFixture = {
    cookie,
    user,
    email: user?.email ?? '',
    password: TEST_PASSWORD,
    ip,
    async request(path, init = {}, app = createApp()) {
      const headers = new Headers(init.headers);
      if (result.cookie) headers.set('cookie', result.cookie);
      headers.set('origin', env.BETTER_AUTH_URL);
      headers.set('cf-connecting-ip', result.ip);
      return request(path, { ...init, headers }, app);
    },
  };
  return result;
}

export function asAnon(): AuthFixture {
  return fixture();
}

export async function createSignedInUser(
  role: Role,
  options: { mustChangePassword?: boolean; banned?: boolean } = {},
): Promise<AuthFixture> {
  const email = `${crypto.randomUUID()}@example.test`;
  const auth = createAuth(testDeps());
  const created = await auth.api.createUser({
    body: {
      email,
      password: TEST_PASSWORD,
      name: 'Persona de prueba',
      role,
      data: options,
    },
  });
  const idBytes = crypto.getRandomValues(new Uint8Array(3));
  const ip = `198.51.${idBytes[0]}.${idBytes[1]}`;
  const result = fixture('', toAuthUser(created.user), ip);
  const response = await result.request('/api/auth/sign-in/email', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-captcha-response': TEST_CAPTCHA,
    },
    body: JSON.stringify({ email, password: TEST_PASSWORD }),
  });
  if (!response.ok)
    throw new Error(`Fixture sign-in failed (${response.status})`);
  result.cookie = cookieFrom(response);
  return result;
}

export function asEditor() {
  return createSignedInUser('editor');
}
export function asAdminWithout2FA() {
  return createSignedInUser('admin');
}

export async function asAdmin(): Promise<AuthFixture> {
  const result = await asAdminWithout2FA();
  const enabled = await result.request('/api/auth/two-factor/enable', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: TEST_PASSWORD }),
  });
  if (!enabled.ok)
    throw new Error(`Fixture 2FA enrollment failed (${enabled.status})`);
  const data = (await enabled.json()) as {
    totpURI: string;
    backupCodes: string[];
  };
  result.totpSecret = new URL(data.totpURI).searchParams.get('secret')!;
  result.backupCodes = data.backupCodes;
  const verified = await result.request('/api/auth/two-factor/verify-totp', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code: await totp(result.totpSecret) }),
  });
  if (!verified.ok)
    throw new Error(`Fixture TOTP verification failed (${verified.status})`);
  result.cookie = cookieFrom(verified, result.cookie);
  await result.request('/api/auth/sign-out', {
    method: 'POST',
    body: '{}',
    headers: { 'content-type': 'application/json' },
  });
  result.cookie = '';
  const login = await result.request('/api/auth/sign-in/email', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-captcha-response': TEST_CAPTCHA,
    },
    body: JSON.stringify({ email: result.email, password: TEST_PASSWORD }),
  });
  if (
    !login.ok ||
    !((await login.json()) as { twoFactorRedirect?: boolean }).twoFactorRedirect
  )
    throw new Error('Expected a two-factor challenge');
  result.cookie = cookieFrom(login);
  const secondFactor = await result.request(
    '/api/auth/two-factor/verify-totp',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code: await totp(result.totpSecret) }),
    },
  );
  if (!secondFactor.ok)
    throw new Error(
      `Fixture second-factor login failed (${secondFactor.status})`,
    );
  result.cookie = cookieFrom(secondFactor, result.cookie);
  if (result.user) result.user.twoFactorEnabled = true;
  return result;
}
