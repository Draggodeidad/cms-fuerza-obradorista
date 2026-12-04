import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const web = join(root, 'apps/web');
const requireWeb = createRequire(join(web, 'package.json'));
const { unstable_startWorker, unstable_splitSqlQuery } = requireWeb('wrangler');

function readBuild(webRoot) {
  const configPath = join(
    webRoot,
    '.svelte-kit/cloudflare/worker/wrangler.json',
  );
  const manifestPath = join(
    webRoot,
    '.svelte-kit/output/client/.vite/manifest.json',
  );
  const missing =
    'Falta el bundle construido. Ejecuta `pnpm build` antes de esta prueba.';
  assert.ok(existsSync(configPath) && existsSync(manifestPath), missing);
  const config = JSON.parse(readFileSync(configPath, 'utf8'));
  const entrypoint = resolve(dirname(configPath), config.main);
  const assets = resolve(dirname(configPath), config.assets.directory);
  assert.ok(existsSync(entrypoint) && existsSync(assets), missing);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const asset = Object.values(manifest).find(
    ({ file }) =>
      file?.startsWith('_app/immutable/') && existsSync(join(assets, file)),
  )?.file;
  assert.ok(asset, 'El manifiesto debe contener un asset real del build.');
  return { config, entrypoint, assets, asset };
}

function expectNoindex(response) {
  assert.ok(
    response.headers
      .get('x-robots-tag')
      ?.split(',')
      .some((value) => value.trim().toLowerCase() === 'noindex'),
    `Falta noindex en ${response.url || 'la respuesta'}`,
  );
}

// Compile the actual hook with only its platform imports replaced. No Vite dev
// server or module mocking flags are needed in the shared Node test process.
function loadHook(
  getApp = () => {
    throw new Error('Unexpected API call');
  },
) {
  const source = readFileSync(join(web, 'src/hooks.server.ts'), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const exports = {};
  const env = { TEST_ONLY: true };
  const waitUntil = () => {};
  runInNewContext(outputText, {
    exports,
    Response,
    Headers,
    require(id) {
      if (id === '@fo/server') return { getApp };
      if (id === 'cloudflare:workers') return { env, waitUntil };
      throw new Error(`Unexpected hook import: ${id}`);
    },
  });
  return { handle: exports.handle, env, waitUntil };
}

test('hook preserves mutable responses, errors, redirects and immutable response bodies', async () => {
  const { handle } = loadHook();
  for (const response of [
    new Response('created', {
      status: 201,
      statusText: 'Created',
      headers: { 'x-test': 'retained', 'set-cookie': 'TEST_ONLY=value' },
    }),
    new Response('missing', {
      status: 404,
      headers: { 'content-type': 'text/plain' },
    }),
    Response.redirect('https://example.test/target', 307),
    await fetch('data:text/plain,immutable-body'),
  ]) {
    const expectedBody = await response.clone().text();
    const originalHeaders = [...response.headers];
    const output = await handle({
      event: { url: new URL('http://localhost/page') },
      resolve: async () => response,
    });
    assert.equal(output.status, response.status);
    assert.equal(output.statusText, response.statusText);
    assert.equal(await output.text(), expectedBody);
    for (const [name, value] of originalHeaders)
      assert.equal(output.headers.get(name), value);
    expectNoindex(output);
  }
});

test('hook delegates API and media responses to Hono with a fresh request context', async () => {
  const contexts = [];
  const response = new Response('Hono response');
  let platform;
  const { handle, env, waitUntil } = loadHook(() => ({
    fetch(request, bindings, ctx) {
      assert.ok(request instanceof Request);
      platform = bindings;
      assert.equal(ctx.waitUntil, waitUntil);
      contexts.push(ctx);
      return response;
    },
  }));
  for (const path of ['/api/health', '/media/test.webp']) {
    const request = new Request(`http://localhost${path}`);
    const output = await handle({
      event: { url: new URL(request.url), request },
      resolve: () => {
        throw new Error('Unexpected resolve');
      },
    });
    assert.equal(output, response);
  }
  assert.equal(platform, env);
  assert.notEqual(contexts[0], contexts[1]);
});

test('missing build has an actionable error', () => {
  assert.throws(
    () =>
      readBuild(
        join(tmpdir(), `fo-missing-build-${randomBytes(8).toString('hex')}`),
      ),
    /pnpm build/,
  );
});

test(
  'built Worker serves HTML, robots, assets, API and R2 with noindex',
  { timeout: 90_000 },
  async (t) => {
    const build = readBuild(web);
    const headers = readFileSync(join(build.assets, '_headers'), 'utf8');
    assert.match(headers, /^\/\*\r?\n\s+X-Robots-Tag: noindex$/m);
    assert.match(headers, /^\/_app\/\*\r?\n\s+X-Robots-Tag: noindex$/m);
    assert.match(headers, /^\/_app\/immutable\/\*$/m);
    const temp = mkdtempSync(join(tmpdir(), 'fo-noindex-'));
    let worker;
    t.after(async () => {
      try {
        await worker?.dispose();
      } finally {
        rmSync(temp, { recursive: true, force: true });
      }
    });

    // Only copy runtime/build fields. This temporary configuration cannot load
    // project .dev.vars, account IDs, remote bindings, or a custom build command.
    const configPath = join(temp, 'wrangler.json');
    writeFileSync(
      configPath,
      JSON.stringify({
        name: 'fo-noindex-test',
        main: build.entrypoint,
        compatibility_date: build.config.compatibility_date,
        compatibility_flags: build.config.compatibility_flags,
        rules: build.config.rules,
        no_bundle: true,
        find_additional_modules: true,
        assets: { ...build.config.assets, directory: build.assets },
        d1_databases: [
          {
            binding: 'DB',
            database_name: 'fo-noindex-test',
            database_id: '00000000-0000-0000-0000-000000000001',
            remote: false,
          },
        ],
        r2_buckets: [
          { binding: 'MEDIA', bucket_name: 'fo-noindex-test', remote: false },
        ],
        vars: {
          PUBLIC_SITE_URL: 'http://localhost',
          BETTER_AUTH_URL: 'http://localhost',
          MEDIA_BASE_URL: 'http://localhost',
          TURNSTILE_SITE_KEY: 'TEST_ONLY_site_key',
        },
      }),
    );
    worker = await unstable_startWorker({
      config: configPath,
      envFiles: [],
      sendMetrics: false,
      bindings: {
        BETTER_AUTH_SECRET: {
          type: 'secret_text',
          value: randomBytes(32).toString('hex'),
        },
        TURNSTILE_SECRET_KEY: {
          type: 'secret_text',
          value: 'TEST_ONLY_unused_turnstile',
        },
      },
      build: { bundle: false, custom: { command: undefined } },
      dev: {
        remote: false,
        auth: () => {
          throw new Error('Remote access is forbidden in deploy HTTP tests');
        },
        persist: join(temp, 'state'),
        registry: join(temp, 'registry'),
        server: { hostname: '127.0.0.1', port: 0 },
        inspector: false,
        watch: false,
        liveReload: false,
        logLevel: 'none',
        outboundService: () => {
          throw new Error('External fetch is forbidden in deploy HTTP tests');
        },
      },
    });
    await worker.ready;
    const url = await worker.url;
    assert.ok(Number(url.port) > 0);
    t.diagnostic(`Worker local: ${url.origin}; persistencia temporal aislada.`);

    // Wrangler exposes the local Miniflare runtime on its unstable Worker handle.
    // Seed its own bindings, without opening a second server or repository state.
    const mf = worker.raw.runtimes.find((runtime) => runtime.mf)?.mf;
    assert.ok(
      mf,
      'Wrangler debe exponer el runtime local para preparar D1 y R2.',
    );
    const db = await mf.getD1Database('DB', worker.config.name);
    for (const file of readdirSync(join(root, 'packages/db/migrations'))
      .filter((file) => file.endsWith('.sql'))
      .sort()) {
      const sql = readFileSync(
        join(root, 'packages/db/migrations', file),
        'utf8',
      );
      await db.batch(
        unstable_splitSqlQuery(sql).map((query) => db.prepare(query)),
      );
    }
    const mediaBody = 'TEST_ONLY_local_media';
    const r2 = await mf.getR2Bucket('MEDIA', worker.config.name);
    await r2.put('media/noindex-test.webp', mediaBody, {
      httpMetadata: { contentType: 'image/webp' },
    });

    const get = async (path, init = {}) => {
      const response = await worker.fetch(new URL(path, url), {
        redirect: 'manual',
        ...init,
      });
      expectNoindex(response);
      return response;
    };
    const html = await get('/');
    assert.equal(html.status, 200);
    assert.match(html.headers.get('content-type'), /^text\/html\b/);
    assert.match(await html.text(), /<html\b/i);
    const missingPage = await get('/__noindex_missing_page__');
    assert.equal(missingPage.status, 404);
    await missingPage.text();
    const robots = await get('/robots.txt');
    assert.equal(robots.status, 200);
    assert.match(robots.headers.get('content-type'), /^text\/plain\b/);
    assert.equal(
      await robots.text(),
      readFileSync(join(web, 'static/robots.txt'), 'utf8'),
    );

    const assetPath = `/${build.asset}`;
    const asset = await get(assetPath);
    assert.equal(asset.status, 200);
    assert.deepEqual(
      Buffer.from(await asset.arrayBuffer()),
      readFileSync(join(build.assets, build.asset)),
    );
    const etag = asset.headers.get('etag');
    assert.ok(etag);
    const head = await get(assetPath, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.headers.get('etag'), etag);
    assert.equal(await head.text(), '');
    const cached = await get(assetPath, { headers: { 'if-none-match': etag } });
    assert.equal(cached.status, 304);
    assert.equal(await cached.text(), '');

    const health = await get('/api/health');
    assert.equal(health.status, 200);
    assert.ok(health.headers.get('x-request-id'));
    assert.deepEqual(await health.json(), { status: 'ok' });
    const missingApi = await get('/api/__noindex_missing__');
    assert.equal(missingApi.status, 404);
    assert.equal((await missingApi.json()).error.code, 'NOT_FOUND');
    const missingMedia = await get('/media/__noindex_missing__.webp');
    assert.equal(missingMedia.status, 404);
    await missingMedia.text();
    const nextHealth = await get('/api/health');
    assert.equal(nextHealth.status, 200);
    assert.deepEqual(await nextHealth.json(), { status: 'ok' });
    const requestIds = [health, missingApi, missingMedia, nextHealth].map(
      (response) => response.headers.get('x-request-id'),
    );
    assert.ok(requestIds.every(Boolean));
    assert.equal(new Set(requestIds).size, requestIds.length);
    const media = await get('/media/noindex-test.webp');
    assert.equal(media.status, 200);
    assert.equal(media.headers.get('content-type'), 'image/webp');
    assert.equal(
      media.headers.get('cache-control'),
      'public, max-age=31536000, immutable',
    );
    assert.equal(await media.text(), mediaBody);
  },
);
