import { describe, expect, it } from 'vitest';
import { call, fieldErrors, mediaErrors, missingRequirements } from './index';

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
