export {};

// The server's Workers pool also discovers *.test.ts. These checks require
// Node IPC and Wrangler; test:deploy runs the full suite with node --test.
if ('__vitest_worker__' in globalThis) {
  const { test } = await import('vitest');
  test.skip('seed-admin: suite Node ejecutada por test:deploy', () => {});
} else {
  const assert: typeof import('node:assert/strict') = (
    await import('node:assert/strict')
  ).default;
  const { EventEmitter } = await import('node:events');
  const { mkdtemp, readFile, readdir, rm, stat, writeFile } =
    await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { dirname, join } = await import('node:path');
  const { fileURLToPath, pathToFileURL, URL } = await import('node:url');
  const { after, before, test } = await import('node:test');
  const { fork, spawn } = await import('node:child_process');
  const { verifyPassword } = await import('better-auth/crypto');
  const { getPlatformProxy, unstable_readConfig, unstable_splitSqlQuery } =
    await import('wrangler');
  const { childEnvironment, main, runRemoteChild } =
    await import('./seed-admin');
  const { credentialsSchema, messages, parseTarget } =
    await import('./seed-admin-input');
  const { insertAdmin, runRemoteSeed } = await import('./seed-admin-remote');

  const canary = 'CANARY-private-quote\'"-12345';
  const input = { email: "o'brien@example.invalid", password: canary };
  let directory: string;
  let source: string;
  let d1: D1Database;
  let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database }>>>;
  const realId = 'e5b8e460-d752-4550-85b1-aa8d04a77957';

  before(async () => {
    directory = await mkdtemp(join(tmpdir(), 'fo-seed-test-'));
    source = join(directory, 'source.jsonc');
    await writeFile(
      source,
      JSON.stringify({
        name: 'seed-test-local',
        compatibility_date: '2026-08-22',
        compatibility_flags: ['nodejs_compat'],
        d1_databases: [
          {
            binding: 'DB',
            database_name: 'local',
            database_id: '00000000-0000-0000-0000-000000000001',
          },
        ],
        vars: { NOT_IN_REMOTE: canary },
        env: Object.fromEntries(
          ['staging', 'production'].map((target) => [
            target,
            {
              d1_databases: [
                { binding: 'DB', database_name: target, database_id: realId },
              ],
            },
          ]),
        ),
      }),
    );
    proxy = await getPlatformProxy<{ DB: D1Database }>({
      configPath: source,
      persist: { path: join(directory, 'state') },
      envFiles: [],
      remoteBindings: false,
    });
    d1 = proxy.env.DB;
    const migrations = fileURLToPath(
      new URL('../../db/migrations', import.meta.url),
    );
    for (const file of (await readdir(migrations))
      .filter((name) => name.endsWith('.sql'))
      .sort()) {
      for (const sql of unstable_splitSqlQuery(
        await readFile(join(migrations, file), 'utf8'),
      )) {
        await d1.prepare(sql).run();
      }
    }
  });

  after(async () => {
    try {
      await proxy?.dispose();
    } finally {
      if (directory) await rm(directory, { recursive: true, force: true });
    }
  });

  test('destinos explícitos y default local; rechazos sin eco', () => {
    assert.equal(parseTarget([], { CLOUDFLARE_ENV: 'production' }), 'local');
    for (const target of ['local', 'staging', 'production']) {
      assert.equal(parseTarget([], { DB_SEED_TARGET: target }), target);
    }
    for (const target of ['', 'preview', canary]) {
      assert.throws(() => parseTarget([], { DB_SEED_TARGET: target }), {
        message: messages.target,
      });
    }
    for (const arg of ['--email', '--password', '--env', canary]) {
      assert.throws(() => parseTarget([arg, canary], {}), {
        message: messages.arguments,
      });
    }
  });

  test('default usa solo local y muestra destino antes de leer credenciales', async () => {
    const events: string[] = [];
    const code = await main({
      args: [],
      env: { CLOUDFLARE_ENV: 'production' },
      log: (value) => events.push(value),
      readCredentials: async () => {
        events.push('credentials');
        return input;
      },
      local: async (received) => {
        assert.deepEqual(received, input);
        return 'created';
      },
      remote: async () => {
        assert.fail('no debe abrir remoto');
      },
    });
    assert.equal(code, 0);
    assert.deepEqual(events.slice(0, 2), ['Destino: local', 'credentials']);
  });

  test('mensajes del padre son cerrados ante errores y duplicados', async () => {
    for (const target of ['staging', 'production'] as const) {
      for (const status of [
        'created',
        'existing',
        'failed',
        'throw',
      ] as const) {
        const output: string[] = [];
        const code = await main({
          args: [],
          env: { DB_SEED_TARGET: target },
          readCredentials: async () => input,
          remote: async () => {
            if (status === 'throw') throw new Error(canary);
            return status;
          },
          log: (value) => output.push(value),
          error: (value) => output.push(value),
        });
        assert.equal(code, status === 'created' ? 0 : 1);
        assert.equal(output[0], `Destino: ${target}`);
        assert.ok(!output.join().includes(canary));
        if (status === 'existing') assert.equal(output[1], messages.existing);
        if (status === 'failed' || status === 'throw')
          assert.equal(
            output[1],
            `No se pudo crear el admin en ${target}. Verifica las migraciones, el destino y la autenticación de Wrangler`,
          );
      }
    }
  });

  test('datos finales, hash oficial, comillas parametrizadas y duplicado intacto', async () => {
    const queries: string[] = [];
    const params: unknown[][] = [];
    let batches = 0;
    const tracked = new Proxy(d1, {
      get(target, key) {
        if (key === 'prepare')
          return (sql: string) => {
            queries.push(sql);
            const statement = target.prepare(sql);
            return new Proxy(statement, {
              get(prepared, property) {
                if (property === 'bind')
                  return (...values: unknown[]) => {
                    params.push(values);
                    return prepared.bind(...values);
                  };
                const value = Reflect.get(prepared, property, prepared);
                return typeof value === 'function'
                  ? value.bind(prepared)
                  : value;
              },
            });
          };
        if (key === 'batch')
          return (statements: D1PreparedStatement[]) => {
            batches++;
            return target.batch(statements);
          };
        const value = Reflect.get(target, key, target);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
    assert.equal(
      await insertAdmin(tracked, {
        ...input,
        email: input.email.toUpperCase(),
      }),
      'created',
    );
    const row = await d1
      .prepare('SELECT * FROM user WHERE email = ?')
      .bind(input.email)
      .first();
    assert.ok(row);
    assert.equal(row.email, input.email);
    assert.equal(row.name, 'Administrador');
    assert.equal(row.role, 'admin');
    assert.equal(row.must_change_password, 1);
    assert.equal(row.two_factor_enabled, 0);
    assert.equal(row.email_verified, 0);
    assert.equal(typeof row.created_at, 'number');
    assert.equal(row.updated_at, row.created_at);
    const credential = await d1
      .prepare('SELECT * FROM account WHERE user_id = ?')
      .bind(row.id)
      .first();
    assert.ok(credential);
    assert.equal(credential.account_id, row.id);
    assert.equal(credential.provider_id, 'credential');
    assert.ok(
      await verifyPassword({
        hash: String(credential.password),
        password: canary,
      }),
    );
    assert.equal(batches, 1);
    assert.equal(queries.filter((sql) => sql.startsWith('insert')).length, 2);
    assert.ok(
      queries.every(
        (sql) => !sql.includes(input.email) && !sql.includes(canary),
      ),
    );
    assert.ok(params.flat().includes(input.email));
    await d1
      .prepare("UPDATE user SET role = 'editor' WHERE id = ?")
      .bind(row.id)
      .run();
    const before = await d1
      .prepare('SELECT * FROM user WHERE id = ?')
      .bind(row.id)
      .first();
    assert.equal(
      await insertAdmin(tracked, {
        ...input,
        password: 'another-fake-password',
      }),
      'existing',
    );
    assert.deepEqual(
      await d1.prepare('SELECT * FROM user WHERE id = ?').bind(row.id).first(),
      before,
    );
    assert.deepEqual(
      await d1
        .prepare('SELECT * FROM account WHERE user_id = ?')
        .bind(row.id)
        .first(),
      credential,
    );
    assert.equal(batches, 1);
  });

  test('fallo en el segundo INSERT revierte el batch en D1 local migrada', async () => {
    await d1
      .prepare(
        "CREATE TRIGGER fail_account BEFORE INSERT ON account BEGIN SELECT RAISE(ABORT, 'synthetic failure'); END",
      )
      .run();
    const email = 'rollback@example.invalid';
    try {
      await assert.rejects(insertAdmin(d1, { ...input, email }));
      assert.equal(
        await d1
          .prepare('SELECT id FROM user WHERE email = ?')
          .bind(email)
          .first(),
        null,
      );
      assert.equal(
        await d1
          .prepare(
            'SELECT id FROM account WHERE user_id NOT IN (SELECT id FROM user)',
          )
          .first(),
        null,
      );
    } finally {
      await d1.prepare('DROP TRIGGER fail_account').run();
    }
  });

  test('config fuente seleccionada, mínima, privada y remote:true; limpia y dispose', async () => {
    for (const target of ['staging', 'production'] as const) {
      let temporary = '';
      let disposed = 0;
      const status = await runRemoteSeed(
        target,
        { ...input, email: `factory-${target}@example.invalid` },
        {
          source,
          readConfig: (args, options) => {
            assert.deepEqual(args, { config: source, env: target });
            assert.deepEqual(options, {
              hideWarnings: true,
              useRedirectIfAvailable: false,
            });
            return unstable_readConfig(args, options);
          },
          proxyFactory: async (options) => {
            assert.deepEqual(
              { ...options, configPath: '' },
              {
                configPath: '',
                persist: false,
                envFiles: [],
                remoteBindings: true,
              },
            );
            temporary = dirname(options.configPath);
            assert.equal((await stat(temporary)).mode & 0o777, 0o700);
            assert.equal((await stat(options.configPath)).mode & 0o777, 0o600);
            const config = JSON.parse(
              await readFile(options.configPath, 'utf8'),
            );
            assert.deepEqual(Object.keys(config).sort(), [
              'compatibility_date',
              'compatibility_flags',
              'd1_databases',
              'name',
            ]);
            assert.deepEqual(config.d1_databases, [
              {
                binding: 'DB',
                database_name: target,
                database_id: realId,
                remote: true,
              },
            ]);
            return {
              env: { DB: d1 },
              dispose: async () => {
                disposed++;
              },
            };
          },
        },
      );
      assert.equal(status, 'created');
      assert.equal(disposed, 1);
      await assert.rejects(stat(temporary), { code: 'ENOENT' });
    }
  });

  test('relleno, binding ausente o duplicado se rechazan antes del proxy', async () => {
    for (const databases of [
      [],
      [
        {
          binding: 'DB',
          database_name: 'pending',
          database_id: '00000000-0000-0000-0000-000000000002',
        },
      ],
      [1, 2].map(() => ({
        binding: 'DB',
        database_name: 'duplicate',
        database_id: realId,
      })),
      [{ binding: 'DB', database_name: 'invalid', database_id: canary }],
    ]) {
      const invalidSource = join(directory, 'invalid.json');
      await writeFile(
        invalidSource,
        JSON.stringify({
          name: 'test',
          env: { staging: { d1_databases: databases } },
        }),
      );
      assert.equal(
        await runRemoteSeed('staging', input, {
          source: invalidSource,
          proxyFactory: async () => {
            assert.fail('no proxy');
          },
        }),
        'failed',
      );
    }
  });

  test('errores de proxy, SQL y dispose quedan cerrados y limpian temporales', async () => {
    for (const stage of ['proxy', 'sql', 'dispose']) {
      let temporary = '';
      let disposed = 0;
      const status = await runRemoteSeed('staging', input, {
        source,
        proxyFactory: async (options) => {
          temporary = dirname(options.configPath);
          if (stage === 'proxy') throw new Error(canary);
          const broken = new Proxy(d1, {
            get(target, key) {
              if (key === 'prepare')
                return () => {
                  throw new Error(canary);
                };
              return Reflect.get(target, key, target);
            },
          });
          return {
            env: { DB: stage === 'sql' ? broken : d1 },
            dispose: async () => {
              disposed++;
              if (stage === 'dispose') throw new Error(canary);
            },
          };
        },
      });
      assert.equal(status, 'failed');
      assert.equal(disposed, stage === 'proxy' ? 0 : 1);
      await assert.rejects(stat(temporary), { code: 'ENOENT' });
    }
  });

  test('señales esperan adquisición pendiente, dispose y limpieza sin escribir', async () => {
    for (const signal of ['SIGINT', 'SIGTERM']) {
      const signals = new EventEmitter();
      let temporary = '';
      let disposed = 0;
      let interrupted = false;
      const status = await runRemoteSeed('staging', input, {
        source,
        signals,
        onInterrupt: () => {
          interrupted = true;
        },
        proxyFactory: async (options) => {
          temporary = dirname(options.configPath);
          signals.emit(signal);
          return {
            env: { DB: d1 },
            dispose: async () => {
              disposed++;
            },
          };
        },
      });
      assert.equal(status, 'failed');
      assert.equal(disposed, 1);
      assert.equal(interrupted, true);
      assert.equal(signals.listenerCount(signal), 0);
      await assert.rejects(stat(temporary), { code: 'ENOENT' });
    }
  });

  test('hijo: IPC exclusivo y entorno mínimo; salida y errores privados', async () => {
    const env = {
      ...process.env,
      ADMIN_EMAIL: input.email,
      ADMIN_PASSWORD: canary,
      BETTER_AUTH_SECRET: canary,
      NODE_OPTIONS: canary,
      WRANGLER_LOG: 'debug',
      CLOUDFLARE_ENV: 'production',
    };
    const clean = childEnvironment(env);
    for (const key of [
      'ADMIN_EMAIL',
      'ADMIN_PASSWORD',
      'BETTER_AUTH_SECRET',
      'NODE_OPTIONS',
      'WRANGLER_LOG',
      'CLOUDFLARE_ENV',
    ])
      assert.equal(clean[key], undefined);
    assert.equal(clean.WRANGLER_WRITE_LOGS, 'false');
    assert.equal(clean.WRANGLER_SEND_METRICS, 'false');
    const entry = join(directory, 'noisy-child.mjs');
    await writeFile(
      entry,
      `process.once('message', (request) => {
    console.log(request.password); console.error(request.email);
    const valid = process.argv.length === 2 && !process.env.ADMIN_PASSWORD && !process.env.BETTER_AUTH_SECRET && request.target === 'staging';
    process.send(valid ? 'created' : 'failed', () => process.disconnect());
  });`,
    );
    assert.equal(
      await runRemoteChild('staging', input, {
        entry: pathToFileURL(entry),
        env,
      }),
      'created',
    );
    await writeFile(
      entry,
      `process.once('message', (request) => { console.error(request.password); throw new Error(request.password); });`,
    );
    assert.equal(
      await runRemoteChild('staging', input, {
        entry: pathToFileURL(entry),
        env,
      }),
      'failed',
    );
    await writeFile(
      entry,
      `process.once('message', (request) => { process.send({ error: request.password }, () => process.disconnect()); });`,
    );
    assert.equal(
      await runRemoteChild('staging', input, {
        entry: pathToFileURL(entry),
        env,
      }),
      'failed',
    );
  });

  test('un mensaje IPC inválido no puede ser seguido de un éxito', async () => {
    const entry = join(directory, 'invalid-protocol.mjs');
    await writeFile(
      entry,
      `process.once('message', () => {
      process.send({ error: 'private' });
      process.send('created', () => process.disconnect());
    });`,
    );
    assert.equal(
      await runRemoteChild('staging', input, { entry: pathToFileURL(entry) }),
      'failed',
    );
  });

  test('CLI real rechaza argumentos y credenciales inválidas sin filtrar stdout/stderr', async () => {
    for (const args of [[canary], []]) {
      const child = spawn(
        process.execPath,
        [
          '--import',
          'tsx',
          fileURLToPath(new URL('./seed-admin.ts', import.meta.url)),
          ...args,
        ],
        {
          env: {
            ...process.env,
            DB_SEED_TARGET: 'staging',
            ADMIN_EMAIL: canary,
            ADMIN_PASSWORD: canary,
          },
          stdio: ['ignore', 'pipe', 'pipe'],
        },
      );
      let output = '';
      child.stdout.on('data', (data) => {
        output += data;
      });
      child.stderr.on('data', (data) => {
        output += data;
      });
      const code = await new Promise((done) => child.once('close', done));
      assert.equal(code, 1);
      assert.ok(!output.includes(canary));
      assert.ok(
        output.includes(
          args.length ? messages.arguments : messages.credentials,
        ),
      );
    }
    assert.equal(
      credentialsSchema.parse({ ...input, email: 'UPPER@example.invalid' })
        .email,
      'upper@example.invalid',
    );
  });

  test('canarios del hijo no aparecen en stdout ni stderr del padre real', async () => {
    const entry = join(directory, 'canary-child.mjs');
    const harness = join(directory, 'parent-harness.mjs');
    await writeFile(
      entry,
      `process.once('message', (request) => {
    console.log(request.password); console.error(request.password);
    process.send('failed', () => process.disconnect());
  });`,
    );
    await writeFile(
      harness,
      `import { runRemoteChild } from ${JSON.stringify(new URL('./seed-admin.ts', import.meta.url).href)};
    process.once('message', async ({ input, entry }) => {
      const status = await runRemoteChild('staging', input, { entry: new URL(entry) });
      process.send(status, () => process.disconnect());
    });`,
    );
    const child = fork(harness, [], {
      execArgv: ['--import', 'tsx'],
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    });
    let output = '';
    let status: unknown;
    child.stdout?.on('data', (chunk) => {
      output += chunk;
    });
    child.stderr?.on('data', (chunk) => {
      output += chunk;
    });
    child.on('message', (message) => {
      status = message;
    });
    child.send({ input, entry: pathToFileURL(entry).href });
    const code = await new Promise((done) => child.once('close', done));
    assert.equal(code, 0);
    assert.equal(status, 'failed');
    assert.equal(output, '');
  });
}
