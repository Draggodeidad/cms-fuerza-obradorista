import { describe, expect, it, vi } from 'vitest';
import {
  call,
  callAuth,
  createAuth,
  fieldErrors,
  mediaErrors,
  missingRequirements,
} from './index';

describe('api-client', () => {
  it('maps network, malformed, rate limits and both envelopes', async () => {
    expect(await call(Promise.reject(new Error('offline')))).toEqual({
      ok: false,
      error: { kind: 'network' },
    });
    expect(
      await call(
        Promise.resolve(
          new Response('no', {
            status: 500,
            headers: { 'x-request-id': 'abc' },
          }),
        ),
      ),
    ).toEqual({ ok: false, error: { kind: 'unexpected', requestId: 'abc' } });
    expect(
      await call(Promise.resolve(new Response('{}', { status: 429 }))),
    ).toEqual({
      ok: false,
      error: { kind: 'rate-limited', retryAfterSeconds: 60 },
    });
    expect(
      await call(
        Promise.resolve(
          Response.json(
            { code: 'INVALID_CODE', message: 'Invalid' },
            { status: 400 },
          ),
        ),
      ),
    ).toMatchObject({
      ok: false,
      error: { kind: 'auth', message: 'El código no es correcto.' },
    });
    expect(
      await call(
        Promise.resolve(
          Response.json(
            { error: { code: 'PASSWORD_CHANGE_REQUIRED', message: 'Cambiar' } },
            { status: 403 },
          ),
        ),
      ),
    ).toEqual({
      ok: false,
      error: { kind: 'gate', code: 'PASSWORD_CHANGE_REQUIRED' },
    });
  });
  it('handles successful empty and malformed responses and auth errors', async () => {
    expect(
      await call(Promise.resolve(new Response(null, { status: 204 }))),
    ).toEqual({ ok: true, data: undefined });
    expect(
      await call(
        Promise.resolve(
          new Response('html', { headers: { 'x-request-id': 'r1' } }),
        ),
      ),
    ).toEqual({ ok: false, error: { kind: 'unexpected', requestId: 'r1' } });
    expect(
      await callAuth(async () => ({
        data: null,
        error: { status: 400, code: 'INVALID_CODE' },
      })),
    ).toMatchObject({
      ok: false,
      error: { kind: 'auth', message: 'El código no es correcto.' },
    });
  });
  it('accepts the official auth client result', async () => {
    const fetcher = vi.fn(async () =>
      Response.json(
        { code: 'INVALID_CODE', message: 'wrong' },
        { status: 400 },
      ),
    );
    vi.stubGlobal('fetch', fetcher);
    try {
      const auth = createAuth();
      const result = (fetchOptions: Parameters<typeof auth.signIn.email>[1]) =>
        auth.signIn.email(
          {
            email: 'editor@example.test',
            password: 'invalid',
          },
          fetchOptions,
        );
      expect(await callAuth(result)).toMatchObject({
        ok: false,
        error: { kind: 'auth', code: 'INVALID_CODE' },
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('captures rate limit headers from the official client', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json({}, { status: 429, headers: { 'x-retry-after': '12' } }),
      ),
    );
    try {
      const auth = createAuth();
      expect(
        await callAuth((fetchOptions) =>
          auth.signIn.email(
            { email: 'editor@example.test', password: 'invalid' },
            fetchOptions,
          ),
        ),
      ).toEqual({
        ok: false,
        error: { kind: 'rate-limited', retryAfterSeconds: 12 },
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('maps recognized authentication codes before 401 fallback', async () => {
    expect(
      await call(
        Promise.resolve(
          Response.json({ code: 'INVALID_EMAIL_OR_PASSWORD' }, { status: 401 }),
        ),
      ),
    ).toMatchObject({
      error: { kind: 'auth', code: 'INVALID_EMAIL_OR_PASSWORD' },
    });
  });
  it('treats an HTTP 401 as an expired session', async () => {
    expect(
      await call(Promise.resolve(new Response(null, { status: 401 }))),
    ).toEqual({ ok: false, error: { kind: 'session-expired' } });
  });
  it('normalizes validation details and publication requirements', () => {
    expect(fieldErrors([{ path: ['a', 0], message: 'Error' }])).toEqual({
      'a.0': 'Error',
    });
    expect(fieldErrors({ fields: { title: ['Requerido'] } })).toEqual({
      title: 'Requerido',
    });
    expect(fieldErrors({ fields: ['title'] }, 'Revisa el título')).toEqual({
      title: 'Revisa el título',
    });
    expect(mediaErrors({ mediaIds: ['foto'] })).toEqual(['foto']);
    expect(missingRequirements({ missing: [{ field: 'title' }] })).toEqual([
      { field: 'title' },
    ]);
  });
});

describe('gate notification', () => {
  it('notifies the panel after a gate response', async () => {
    let notified = false;
    const listener = () => {
      notified = true;
    };
    window.addEventListener('fo:session-gate', listener);
    try {
      await call(
        Promise.resolve(
          Response.json(
            { error: { code: 'TWO_FACTOR_REQUIRED', message: 'Activa 2FA' } },
            { status: 403 },
          ),
        ),
      );
      expect(notified).toBe(true);
    } finally {
      window.removeEventListener('fo:session-gate', listener);
    }
  });
});
