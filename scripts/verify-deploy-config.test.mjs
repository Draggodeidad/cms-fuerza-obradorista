import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const script = fileURLToPath(
  new URL('./verify-deploy-config.mjs', import.meta.url),
);
const failure =
  'Configuración de despliegue inválida: revisa el entorno, el build y los rellenos pendientes.\n';
const canary = 'PRIVATE_CANARY_VALUE';

function config(env) {
  const worker =
    env === 'staging' ? 'fuerza-obradorista-staging' : 'fuerza-obradorista';
  const origin = `https://${worker}.test-account.workers.dev`;
  return {
    name: worker,
    workers_dev: true,
    preview_urls: false,
    main: 'index.js',
    assets: {
      binding: 'ASSETS',
      directory: '../client',
      run_worker_first: ['/api/*', '/media/*'],
    },
    d1_databases: [
      {
        binding: 'DB',
        database_name: worker,
        database_id:
          env === 'staging'
            ? '12345678-1234-4234-8234-123456789abc'
            : 'abcdef12-1234-4234-8234-123456789abc',
      },
    ],
    r2_buckets: [
      {
        binding: 'MEDIA',
        bucket_name:
          env === 'staging'
            ? 'fuerza-obradorista-media-staging'
            : 'fuerza-obradorista-media',
      },
    ],
    vars: {
      PUBLIC_SITE_URL: origin,
      BETTER_AUTH_URL: origin,
      TURNSTILE_SITE_KEY:
        env === 'staging'
          ? '1x00000000000000000000AA'
          : 'public-production-key',
      MEDIA_BASE_URL: origin,
    },
  };
}

function fixture(t, env = 'staging') {
  const root = mkdtempSync(join(tmpdir(), 'fo-deploy-config-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const web = join(root, 'apps/web');
  const redirectPath = join(web, '.wrangler/deploy/config.json');
  const outputPath = join(web, 'custom-output/worker/wrangler.json');
  const sourcePath = join(web, 'wrangler.jsonc');
  const source = {
    env: { staging: config('staging'), production: config('production') },
  };
  const output = structuredClone(source.env[env]);
  mkdirSync(dirname(redirectPath), { recursive: true });
  mkdirSync(dirname(outputPath), { recursive: true });
  mkdirSync(join(web, 'custom-output/client'), { recursive: true });
  writeFileSync(join(dirname(outputPath), 'index.js'), 'export default {};\n');
  writeFileSync(
    redirectPath,
    JSON.stringify({ configPath: '../../custom-output/worker/wrangler.json' }),
  );
  const save = () => {
    // The source is JSONC with comments and trailing commas; output is flattened JSON.
    writeFileSync(
      sourcePath,
      `// Public source config\n${JSON.stringify(source).replace(/}$/, ',}')}`,
    );
    writeFileSync(outputPath, JSON.stringify(output));
  };
  const run = (requestedEnv = env, extraEnv = {}, args = []) => {
    save();
    return spawnSync(process.execPath, [script, ...args], {
      cwd: root,
      env: {
        ...process.env,
        DEPLOY_ENV: requestedEnv,
        DEPLOY_ALLOW_PLACEHOLDERS: '',
        ...extraEnv,
      },
      encoding: 'utf8',
    });
  };
  return { root, web, source, output, outputPath, redirectPath, save, run };
}

function rejected(result) {
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, failure);
  assert.ok(!result.stderr.includes(canary));
}

for (const env of ['staging', 'production']) {
  test(`accepts the redirected ${env} build`, (t) => {
    const f = fixture(t, env);
    const result = f.run();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(
      result.stdout,
      `Configuración válida: ${env} (${f.output.name}).\n`,
    );
    assert.ok(!result.stdout.includes(f.output.vars.PUBLIC_SITE_URL));
  });

  test(`rejects a crossed ${env} build even when placeholders are allowed`, (t) => {
    const f = fixture(t, env);
    rejected(
      f.run(env === 'staging' ? 'production' : 'staging', {
        DEPLOY_ALLOW_PLACEHOLDERS: 'true',
      }),
    );
  });

  test(`rejects placeholders by default and explicitly reports ${env} as pending`, (t) => {
    const f = fixture(t, env);
    f.output.d1_databases[0].database_id =
      '00000000-0000-0000-0000-000000000002';
    for (const key of [
      'PUBLIC_SITE_URL',
      'BETTER_AUTH_URL',
      'MEDIA_BASE_URL',
    ]) {
      f.output.vars[key] = `https://${env}.example.invalid`;
    }
    if (env === 'production') f.output.vars.TURNSTILE_SITE_KEY = 'REEMPLAZAR';
    f.source.env[env] = structuredClone(f.output);
    rejected(f.run());
    rejected(f.run(env, { DEPLOY_ALLOW_PLACEHOLDERS: '1' }));
    const result = f.run(env, { DEPLOY_ALLOW_PLACEHOLDERS: 'true' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '');
    assert.equal(
      result.stderr,
      `Pendiente: ${env} (${f.output.name}) conserva rellenos.\n`,
    );
  });
}

for (const [name, mutate] of [
  [
    'wrong DB name',
    (c) => {
      c.d1_databases[0].database_name = canary;
    },
  ],
  [
    'wrong DB ID',
    (c) => {
      c.d1_databases[0].database_id = 'abcdef12-1234-4234-8234-123456789abc';
    },
  ],
  [
    'missing DB',
    (c) => {
      delete c.d1_databases;
    },
  ],
  [
    'wrong MEDIA bucket',
    (c) => {
      c.r2_buckets[0].bucket_name = canary;
    },
  ],
  [
    'missing MEDIA',
    (c) => {
      delete c.r2_buckets;
    },
  ],
  [
    'missing variable',
    (c) => {
      delete c.vars.MEDIA_BASE_URL;
    },
  ],
  [
    'changed variable',
    (c) => {
      c.vars.TURNSTILE_SITE_KEY = canary;
    },
  ],
  [
    'preview URLs enabled',
    (c) => {
      c.preview_urls = true;
    },
  ],
  [
    'missing worker routing',
    (c) => {
      c.assets.run_worker_first = [];
    },
  ],
  [
    'missing entry point',
    (c) => {
      c.main = 'missing.js';
    },
  ],
  [
    'missing assets',
    (c) => {
      c.assets.directory = '../missing';
    },
  ],
]) {
  test(`rejects ${name} without leaking values`, (t) => {
    const f = fixture(t);
    mutate(f.output);
    rejected(f.run('staging', { DEPLOY_ALLOW_PLACEHOLDERS: 'true' }));
  });
}

for (const suffix of [
  '/',
  '/private-path',
  '?query=private',
  '#fragment',
  ':443',
]) {
  test(`rejects a URL that is not an exact origin (${suffix})`, (t) => {
    const f = fixture(t);
    for (const key of [
      'PUBLIC_SITE_URL',
      'BETTER_AUTH_URL',
      'MEDIA_BASE_URL',
    ]) {
      f.output.vars[key] += suffix;
    }
    f.source.env.staging = structuredClone(f.output);
    rejected(f.run());
  });
}

for (const origin of [
  'http://insecure.test',
  'https://user:password@private.test',
  canary,
]) {
  test('rejects unsafe or malformed origins without echoing them', (t) => {
    const f = fixture(t);
    for (const key of ['PUBLIC_SITE_URL', 'BETTER_AUTH_URL', 'MEDIA_BASE_URL'])
      f.output.vars[key] = origin;
    f.source.env.staging = structuredClone(f.output);
    rejected(f.run());
  });
}

test('rejects different HTTPS origins even when they match the source', (t) => {
  const f = fixture(t);
  f.output.vars.MEDIA_BASE_URL = 'https://other.test';
  f.source.env.staging = structuredClone(f.output);
  rejected(f.run());
});

test('rejects missing or malformed redirect and output configs safely', (t) => {
  const f = fixture(t);
  for (const path of [f.redirectPath, f.outputPath]) {
    f.save();
    rmSync(path);
    rejected(
      spawnSync(process.execPath, [script], {
        cwd: f.root,
        env: { ...process.env, DEPLOY_ENV: 'staging' },
        encoding: 'utf8',
      }),
    );
    f.save();
    writeFileSync(path, `{${canary}`);
    rejected(
      spawnSync(process.execPath, [script], {
        cwd: f.root,
        env: { ...process.env, DEPLOY_ENV: 'staging' },
        encoding: 'utf8',
      }),
    );
  }
});

test('requires DEPLOY_ENV and rejects CLI arguments', (t) => {
  const f = fixture(t);
  for (const env of ['', 'local', canary]) rejected(f.run(env));
  rejected(f.run('staging', {}, [canary]));
});

test('never reads .dev.vars files', (t) => {
  const f = fixture(t);
  // A directory here makes any accidental read fail with EISDIR.
  mkdirSync(join(f.web, '.dev.vars'));
  mkdirSync(join(f.web, '.dev.vars.staging'));
  assert.equal(f.run().status, 0);
});

test('test:deploy discovers both test groups and handles zero matches without Node auto-discovery', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'fo-deploy-tests-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const pkg = JSON.parse(
    readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
  );
  const command = pkg.scripts['test:deploy'].split(' && ')[1];
  // The discovery command uses the repository's tsx when executed from a fixture.
  const repo = fileURLToPath(new URL('../', import.meta.url));
  const env = { ...process.env };
  // A nested Node test runner must not inherit the parent runner's IPC context.
  delete env.NODE_TEST_CONTEXT;
  const run = () =>
    spawnSync(command, { cwd: root, env, shell: true, encoding: 'utf8' });
  mkdirSync(join(root, 'scripts'), { recursive: true });
  mkdirSync(join(root, 'packages/server/scripts'), { recursive: true });
  symlinkSync(join(repo, 'node_modules'), join(root, 'node_modules'), 'dir');
  // This fails if Node is accidentally invoked with no paths and discovers unrelated tests.
  writeFileSync(
    join(root, 'unrelated.test.mjs'),
    'throw new Error("must not run");',
  );
  let result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Sin pruebas de despliegue/);
  writeFileSync(
    join(root, 'scripts/future.test.mjs'),
    'console.log("ROOT_TEST_RAN");',
  );
  result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /ROOT_TEST_RAN/);
  writeFileSync(
    join(root, 'packages/server/scripts/future.test.ts'),
    'const value: string = "SERVER_TEST_RAN"; console.log(value);',
  );
  result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /ROOT_TEST_RAN/);
  assert.match(result.stdout, /SERVER_TEST_RAN/);
  rmSync(join(root, 'scripts/future.test.mjs'));
  result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /SERVER_TEST_RAN/);
  writeFileSync(
    join(root, 'packages/server/scripts/future.test.ts'),
    'throw new Error("EXPECTED_TEST_FAILURE");',
  );
  result = run();
  assert.notEqual(result.status, 0);
});
