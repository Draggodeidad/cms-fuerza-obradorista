import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const webRoot = resolve('apps/web');
const require = createRequire(resolve(webRoot, 'package.json'));
const { createServer } = await import(
  pathToFileURL(require.resolve('vite')).href
);

test('Vite dev adds noindex to static, HTML, and Vite responses', async () => {
  process.chdir(webRoot);
  const server = await createServer({
    root: webRoot,
    configFile: resolve(webRoot, 'vite.config.ts'),
    server: { host: '127.0.0.1', port: 0, strictPort: true },
    logLevel: 'silent',
  });
  try {
    await server.listen();
    const address = server.httpServer.address();
    assert.ok(address && typeof address !== 'string');
    const base = `http://127.0.0.1:${address.port}`;
    for (const path of ['/robots.txt', '/dev/ui', '/@vite/client']) {
      const response = await fetch(`${base}${path}`);
      assert.equal(response.status, 200, path);
      assert.match(
        response.headers.get('x-robots-tag') ?? '',
        /\bnoindex\b/i,
        path,
      );
      if (path === '/robots.txt') {
        assert.match(
          response.headers.get('content-type') ?? '',
          /^text\/plain\b/,
        );
        const body = await response.text();
        assert.match(body, /User-agent:\s*\*/i);
        assert.match(body, /Disallow:\s*\//i);
      } else {
        await response.arrayBuffer();
      }
    }
  } finally {
    await server.close();
  }
});

test('handleFetch forwards only a missing same-origin API client IP', async () => {
  const server = await createServer({
    configFile: false,
    root: webRoot,
    logLevel: 'silent',
    plugins: [
      {
        name: 'test-server-bindings',
        resolveId(id) {
          if (id === 'cloudflare:workers' || id === '@fo/server')
            return `\0${id}`;
        },
        load(id) {
          if (id === '\0cloudflare:workers')
            return 'export const env = {}; export const waitUntil = () => {};';
          if (id === '\0@fo/server') return 'export const getApp = () => ({});';
        },
      },
    ],
  });
  try {
    const { handleFetch } = await server.ssrLoadModule('/src/hooks.server.ts');
    for (const { url, incoming, outgoing, expected } of [
      {
        url: 'https://example.com/api/auth/get-session',
        incoming: '192.0.2.1',
        expected: '192.0.2.1',
      },
      {
        url: 'https://other.example/api/auth/get-session',
        incoming: '192.0.2.1',
        expected: null,
      },
      {
        url: 'https://example.com/admin',
        incoming: '192.0.2.1',
        expected: null,
      },
      {
        url: 'https://example.com/api/auth/get-session',
        incoming: '192.0.2.1',
        outgoing: '192.0.2.2',
        expected: '192.0.2.2',
      },
      { url: 'https://example.com/api/auth/get-session', expected: null },
    ]) {
      const event = {
        url: new URL('https://example.com/admin'),
        request: new Request('https://example.com/admin', {
          headers: incoming ? { 'cf-connecting-ip': incoming } : {},
        }),
      };
      const request = new Request(url, {
        headers: outgoing ? { 'cf-connecting-ip': outgoing } : {},
      });
      let calls = 0;
      const response = await handleFetch({
        event,
        request,
        fetch: async (sent) => {
          calls++;
          assert.equal(sent.headers.get('cf-connecting-ip'), expected);
          return new Response('ok');
        },
      });
      assert.equal(calls, 1);
      assert.equal(await response.text(), 'ok');
    }
  } finally {
    await server.close();
  }
});
