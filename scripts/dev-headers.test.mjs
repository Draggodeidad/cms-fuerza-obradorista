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
