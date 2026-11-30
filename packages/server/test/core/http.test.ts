import { env } from 'cloudflare:workers';
import { createExecutionContext } from 'cloudflare:test';
import { z } from 'zod';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createErrorEnvelope,
  errorCodes,
  ERROR_STATUS,
} from '@fo/shared/errors';
import { uuidSchema } from '@fo/shared/ids';
import { createApp } from '../../src/app';
import { AppError } from '../../src/http/errors';
import { validator } from '../../src/http/validator';
import { request } from '../helpers/request';
import { asEditor, installTurnstileMock } from '../helpers/auth';
import { requireRole } from '../../src/auth/require-role';
import { Hono } from 'hono';
import { securityHeaders } from '../../src/http/security-headers';

function exampleApp() {
  return createApp()
    .post(
      '/api/example',
      validator('json', z.object({ title: z.string().min(1) })),
      (c) => c.json(c.req.valid('json'), 201),
    )
    .get(
      '/api/query/:id',
      validator('param', z.object({ id: z.uuid() })),
      validator('query', z.object({ count: z.coerce.number().int().min(1) })),
      (c) => c.json({ ...c.req.valid('param'), ...c.req.valid('query') }),
    )
    .get('/api/failure', () => {
      throw new Error('private-exception-message');
    })
    .get('/api/non-error', () => {
      throw 'private-thrown-value';
    })
    .get('/api/domain/:code', (c) => {
      const code = z.enum(errorCodes).parse(c.req.param('code'));
      throw new AppError(code, 'Mensaje público', { field: 'title' });
    })
    .get('/api/empty', (c) => c.body(null, 204))
    .get('/api/response', () => new Response('ok'))
    .get('/media/example.webp', (c) => {
      c.header('Cache-Control', 'public, max-age=31536000, immutable');
      return c.body('image');
    });
}

function expectHeaders(response: Response) {
  expect(response.headers.get('x-robots-tag')).toBe('noindex');
  expect(response.headers.get('x-request-id')).toBeTruthy();
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  expect(response.headers.get('x-frame-options')).toBe('DENY');
  expect(response.headers.get('strict-transport-security')).toContain(
    'max-age=',
  );
  expect(response.headers.get('referrer-policy')).toBe(
    'strict-origin-when-cross-origin',
  );
  expect(response.headers.get('permissions-policy')).toContain('camera=()');
  expect(response.headers.get('cross-origin-resource-policy')).toBe(
    'same-origin',
  );
}

afterEach(() => vi.restoreAllMocks());

describe('core HTTP conventions', () => {
  it('applies headers to successful, 204, raw Response, invalid, missing and failed routes', async () => {
    const app = exampleApp();
    for (const [path, status, init] of [
      ['/api/health', 200, {}],
      ['/api/empty', 204, {}],
      ['/api/response', 200, {}],
      ['/api/missing', 404, {}],
      ['/api/failure', 500, {}],
      ['/api/non-error', 500, {}],
      [
        '/api/example',
        400,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
        },
      ],
    ] as const) {
      const response = await request(path, init, app);
      expect(response.status, path).toBe(status);
      expectHeaders(response);
    }
  });

  it('reuses a valid request ID and generates UUID v7 for missing/invalid IDs', async () => {
    const response = await request('/api/health', {
      headers: { 'x-request-id': 'edge.req-42_test' },
    });
    expect(response.headers.get('x-request-id')).toBe('edge.req-42_test');
    const ids = new Set<string>();
    for (const value of [
      undefined,
      '',
      'with spaces',
      'a'.repeat(129),
      'unsafe,joined',
    ]) {
      const response = await request(
        '/api/health',
        value === undefined ? {} : { headers: { 'x-request-id': value } },
      );
      const id = uuidSchema.parse(response.headers.get('x-request-id'));
      expect(ids.has(id)).toBe(false);
      ids.add(id);
    }
  });

  it('returns the shared NOT_FOUND envelope for an unmatched API route', async () => {
    const response = await request('/api/__core_missing__');
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual(createErrorEnvelope('NOT_FOUND'));
  });

  it('uses the catalog HTTP status and preserves public AppError details', async () => {
    const app = exampleApp();
    for (const code of errorCodes) {
      const response = await request(`/api/domain/${code}`, {}, app);
      expect(response.status).toBe(ERROR_STATUS[code]);
      expect(await response.json()).toEqual(
        createErrorEnvelope(code, {
          message: 'Mensaje público',
          details: { field: 'title' },
        }),
      );
      expectHeaders(response);
    }
  });

  it('hides unknown exception messages and stack traces, including non-Error values', async () => {
    for (const path of ['/api/failure', '/api/non-error']) {
      const response = await request(path, {}, exampleApp());
      expect(response.status).toBe(500);
      expect(await response.json()).toEqual(
        createErrorEnvelope('INTERNAL_ERROR'),
      );
    }
  });

  it.each(['cookie', 'authorization'] as const)(
    'does not log %s data from a multiline exception message posing as a stack frame',
    async (header) => {
      const logs = (['log', 'error', 'warn', 'info', 'debug'] as const).map(
        (method) => vi.spyOn(console, method).mockImplementation(() => {}),
      );
      const marker = `TEST_ONLY_MULTILINE_${header.toUpperCase()}`;
      const app = createApp().get('/api/multiline-failure', (c) => {
        throw new Error(`private-detail\n    at ${c.req.header(header)}`);
      });
      const response = await request(
        '/api/multiline-failure',
        {
          headers: {
            [header]:
              header === 'cookie' ? `session=${marker}` : `Bearer ${marker}`,
          },
        },
        app,
      );
      expect(response.status).toBe(500);
      expectHeaders(response);
      const body = await response.text();
      expect(body).not.toContain(marker);
      expect(JSON.parse(body)).toEqual(createErrorEnvelope('INTERNAL_ERROR'));
      expect(logs[0]).toHaveBeenCalledTimes(1);
      for (const log of logs) {
        for (const line of log.mock.calls) {
          expect(JSON.stringify(line)).not.toContain(marker);
        }
      }
    },
  );

  it('validates JSON, params and query, returns details, and preserves parsed output', async () => {
    const app = exampleApp();
    const good = await request(
      '/api/example',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{"title":"Hola"}',
      },
      app,
    );
    expect(good.status).toBe(201);
    expect(await good.json()).toEqual({ title: 'Hola' });
    const id = crypto.randomUUID();
    const parsed = await request(`/api/query/${id}?count=2`, {}, app);
    expect(await parsed.json()).toEqual({ id, count: 2 });
    for (const [path, init] of [
      [
        '/api/example',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: '{"title":12}',
        },
      ],
      ['/api/query/invalid?count=2', {}],
      [`/api/query/${id}?count=0`, {}],
      [
        '/api/example',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: '{',
        },
      ],
    ] as const) {
      const response = await request(path, init, app);
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: { code: 'VALIDATION_ERROR', details: expect.any(Array) },
      });
    }
  });

  it('emits exactly one JSON line per request without cookie, authorization, body or query secrets', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
    const app = exampleApp();
    const secrets = [
      'COOKIE_SECRET',
      'BEARER_SECRET',
      'BODY_SECRET',
      'QUERY_SECRET',
    ];
    const response = await request(
      '/api/example?token=QUERY_SECRET',
      {
        method: 'POST',
        headers: {
          cookie: 'session=COOKIE_SECRET',
          authorization: 'Bearer BEARER_SECRET',
          'content-type': 'application/json',
          'x-request-id': 'log-test',
        },
        body: '{"title":"BODY_SECRET"}',
      },
      app,
    );
    expect(response.status).toBe(201);
    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls[0]).toHaveLength(1);
    expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toEqual({
      requestId: 'log-test',
      method: 'POST',
      path: '/api/example',
      status: 201,
      durationMs: expect.any(Number),
      userId: null,
    });
    const failed = await request('/api/failure', {}, app);
    const missing = await request('/api/missing', {}, app);
    expect(log).toHaveBeenCalledTimes(3);
    expect(errorLog).not.toHaveBeenCalled();
    const failureLog = JSON.parse(String(log.mock.calls[1]?.[0]));
    expect(failureLog).toMatchObject({
      requestId: failed.headers.get('x-request-id'),
      status: 500,
      error: { code: 'INTERNAL_ERROR' },
    });
    expect(failureLog.error).toEqual({ code: 'INTERNAL_ERROR' });
    expect(JSON.parse(String(log.mock.calls[2]?.[0]))).toMatchObject({
      requestId: missing.headers.get('x-request-id'),
      status: 404,
    });
    const output = JSON.stringify(log.mock.calls);
    for (const secret of [...secrets, 'private-exception-message'])
      expect(output).not.toContain(secret);
  });

  it('keeps public media caching outside API no-store', async () => {
    await env.MEDIA.put('media/example.webp', 'image', {
      httpMetadata: { contentType: 'image/webp' },
    });
    const response = await request('/media/example.webp', {}, createApp());
    expect(response.status).toBe(200);
    expect(response.headers.get('x-robots-tag')).toBe('noindex');
    expect(response.headers.get('cache-control')).toBe(
      'public, max-age=31536000, immutable',
    );
  });

  it('applies noindex to media 304 and 404 without changing status or body', async () => {
    // The current public media service always returns 200 for existing objects.
    // Exercise a downstream 304 directly through the same security middleware.
    const media = new Hono()
      .use('*', securityHeaders())
      .get('/media/not-modified.webp', (c) => c.body(null, 304));
    for (const [path, status] of [
      ['/media/not-modified.webp', 304],
      ['/media/__noindex_missing__.webp', 404],
    ] as const) {
      const response =
        status === 304 ? await media.request(path) : await request(path);
      expect(response.status).toBe(status);
      expect(response.headers.get('x-robots-tag')).toBe('noindex');
      if (status === 304) expect(await response.text()).toBe('');
      else
        expect(await response.json()).toEqual(createErrorEnvelope('NOT_FOUND'));
    }
  });

  it('preserves Better Auth responses and role failures with noindex', async () => {
    installTurnstileMock();
    const editor = await asEditor();
    const app = createApp().get(
      '/api/admin/noindex-admin',
      requireRole('admin'),
      (c) => c.json({ ok: true }),
    );
    const anonymous = await request('/api/admin/noindex-admin', {}, app);
    expect(anonymous.status).toBe(401);
    expectHeaders(anonymous);
    expect(await anonymous.json()).toEqual(
      createErrorEnvelope('UNAUTHENTICATED'),
    );
    const forbidden = await editor.request('/api/admin/noindex-admin', {}, app);
    expect(forbidden.status).toBe(403);
    expectHeaders(forbidden);
    expect(await forbidden.json()).toEqual(createErrorEnvelope('FORBIDDEN'));

    const session = await editor.request('/api/auth/get-session');
    expect(session.status).toBe(200);
    expectHeaders(session);
    expect(await session.json()).toMatchObject({ user: { role: 'editor' } });
    const rejected = await request('/api/auth/sign-in/email', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: env.BETTER_AUTH_URL,
      },
      body: JSON.stringify({ email: 'noindex-test@example.test' }),
    });
    expect(rejected.status).toBe(400);
    expectHeaders(rejected);
    expect(await rejected.json()).toEqual({
      code: 'MISSING_RESPONSE',
      message: 'Missing CAPTCHA response',
    });
    const closed = await request('/api/auth/__noindex_closed__');
    expect(closed.status).toBe(404);
    expectHeaders(closed);
    expect(await closed.json()).toEqual({
      code: 'NOT_FOUND',
      message: 'Not found',
    });
  });

  it('builds dependencies and anonymous user per request, including context-less app.request', async () => {
    const captured: unknown[] = [];
    const ctx = createExecutionContext();
    const app = createApp().get('/api/deps', (c) => {
      captured.push(c.var.deps);
      expect(c.var.user).toBeNull();
      expect(c.var.deps.media).toBe(c.env.MEDIA);
      expect(c.var.deps.now()).toBeInstanceOf(Date);
      return c.json({
        site: c.var.deps.env.PUBLIC_SITE_URL,
        ctx: c.var.deps.ctx !== undefined,
      });
    });
    const first = await app.fetch(
      new Request('https://example.test/api/deps'),
      env,
      ctx,
    );
    const otherEnv = {
      ...env,
      PUBLIC_SITE_URL: 'https://another.example.test',
    };
    const second = await app.request('/api/deps', {}, otherEnv);
    expect(await first.json()).toEqual({
      site: env.PUBLIC_SITE_URL,
      ctx: true,
    });
    expect(await second.json()).toEqual({
      site: otherEnv.PUBLIC_SITE_URL,
      ctx: false,
    });
    expect(captured[0]).not.toBe(captured[1]);
  });
});
