import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const script = fileURLToPath(new URL('./deploy-smoke.mjs', import.meta.url));
const canary = 'PRIVATE_DEPLOY_SMOKE_CANARY';
const expected = [
  ['GET', '/api/health'],
  ['GET', '/'],
  ['GET', '/robots.txt'],
  ['POST', '/api/auth/sign-in/email'],
];

function run(url, args = []) {
  return new Promise((resolve, reject) => {
    // Minimal environment: the child cannot inherit real credentials or cookies.
    const env = url === undefined ? {} : { DEPLOY_BASE_URL: url };
    const child = spawn(process.execPath, [script, ...args], { env });
    let output = '';
    child.stdout.on('data', (data) => (output += data));
    child.stderr.on('data', (data) => (output += data));
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Smoke child exceeded test deadline'));
    }, 12_000);
    child.on('error', reject);
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      assert.equal(signal, null);
      assert.ok(
        !output.includes(canary),
        'must not expose response/error canaries',
      );
      resolve({ code, output });
    });
  });
}

async function fixture(t, mutate = () => {}) {
  const requests = [];
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    requests.push({
      method: req.method,
      path: req.url,
      headers: req.headers,
      body,
    });
    const index = requests.length - 1;
    const response = {
      status: index === 3 ? 400 : 200,
      headers: {
        'x-robots-tag': 'noindex, nofollow',
        'content-type':
          index === 1
            ? 'text/html; charset=utf-8'
            : index === 2
              ? 'text/plain'
              : 'application/json',
        'x-request-id': 'test-request-id',
      },
      body:
        [
          JSON.stringify({ status: 'ok', canary }),
          `<!doctype html><html><body>${canary}</body></html>`,
          `User-agent: *\nDisallow: /\n# ${canary}\n`,
          JSON.stringify({
            code: 'MISSING_RESPONSE',
            message: 'Missing CAPTCHA response',
            canary,
          }),
        ][index] ?? canary,
      hang: false,
      disconnect: false,
    };
    mutate(response, index);
    if (response.disconnect) return req.socket.destroy(new Error(canary));
    res.writeHead(response.status, response.headers);
    if (response.hang) {
      res.flushHeaders();
      return;
    }
    res.end(response.body);
  });
  // Destroying a socket with an error must not turn a fixture into an uncaught error.
  server.on('clientError', (_error, socket) => socket.destroy());
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });
  return { url: `http://127.0.0.1:${server.address().port}`, requests };
}

function assertSequence(requests, count = 4) {
  assert.deepEqual(
    requests.map(({ method, path }) => [method, path]),
    expected.slice(0, count),
  );
}

for (const status of [400, 429]) {
  test(`CA-6: four ordered requests and one credential-free POST (${status})`, async (t) => {
    const { url, requests } = await fixture(t, (response, index) => {
      if (index === 3) {
        response.status = status;
        if (status === 429) response.body = canary; // 429 need not be JSON.
      } else if (index === 0) {
        // A cookie offered by the server must never be replayed by the smoke.
        response.headers['set-cookie'] = `untrusted=${canary}`;
      }
    });
    const result = await run(url);
    assert.equal(result.code, 0, result.output);
    assert.match(
      result.output,
      status === 429 ? /rechazado por límite/ : /rechazado por CAPTCHA/,
    );
    assertSequence(requests);
    assert.equal(requests.filter(({ method }) => method === 'POST').length, 1);
    const post = requests[3];
    assert.equal(post.body, '{"email":"deploy-smoke@invalid"}');
    assert.equal(post.headers.origin, url);
    assert.equal(post.headers['content-type'], 'application/json');
    for (const item of requests) {
      for (const forbidden of [
        'cookie',
        'authorization',
        'x-captcha-response',
      ]) {
        assert.equal(item.headers[forbidden], undefined);
      }
      assert.ok(!item.body.includes('password'));
    }
  });
}

// This is the robots.txt introduced by T02; keep the fixture independent of
// the separate T02 worktree until the coordinator integrates both changes.
const repositoryRobots = 'User-agent: *\nDisallow: /\n';

for (const [name, body, accepted] of [
  [
    'specific Allow',
    `${repositoryRobots}User-agent: Googlebot\nAllow: /\n`,
    false,
  ],
  [
    'specific empty Disallow',
    `${repositoryRobots}User-agent: Googlebot\nDisallow:\n`,
    false,
  ],
  [
    'several agents in a closed group',
    'Sitemap: https://example.test/sitemap.xml\nUser-agent: *\nUser-agent: Googlebot\nDisallow: /\n',
    true,
  ],
  ['repository robots policy', repositoryRobots, true],
  [
    'specific group without wildcard',
    'User-agent: Googlebot\nDisallow: /\n',
    false,
  ],
  [
    'closed specific group',
    `${repositoryRobots}User-agent: Googlebot\nDisallow: /\n`,
    true,
  ],
]) {
  test(`CA-6 R1: robots ${name}`, async (t) => {
    const { url, requests } = await fixture(t, (response, index) => {
      if (index === 2) response.body = body;
    });
    const result = await run(url);
    assert.equal(result.code, accepted ? 0 : 1, result.output);
    assertSequence(requests, accepted ? 4 : 3);
  });
}

const failures = [
  [
    'health status',
    0,
    (r) => {
      r.status = 503;
    },
  ],
  [
    'health payload',
    0,
    (r) => {
      r.body = JSON.stringify({ status: 'bad', canary });
    },
  ],
  [
    'invalid health JSON',
    0,
    (r) => {
      r.body = canary;
    },
  ],
  [
    'missing request-id',
    0,
    (r) => {
      delete r.headers['x-request-id'];
    },
  ],
  [
    'empty request-id',
    0,
    (r) => {
      r.headers['x-request-id'] = '   ';
    },
  ],
  [
    'HTML status',
    1,
    (r) => {
      r.status = 404;
    },
  ],
  [
    'HTML content type',
    1,
    (r) => {
      r.headers['content-type'] = 'text/plain';
    },
  ],
  [
    'HTML body',
    1,
    (r) => {
      r.body = canary;
    },
  ],
  [
    'robots status',
    2,
    (r) => {
      r.status = 404;
    },
  ],
  [
    'robots content type',
    2,
    (r) => {
      r.headers['content-type'] = 'text/html';
    },
  ],
  [
    'permissive robots',
    2,
    (r) => {
      r.body = `User-agent: *\nDisallow:\n# ${canary}`;
    },
  ],
  [
    'robots allowing a path',
    2,
    (r) => {
      r.body = 'User-agent: *\nDisallow: /\nAllow: /public';
    },
  ],
  [
    'robots disallow in wrong group',
    2,
    (r) => {
      r.body = 'User-agent: *\nAllow: /\nUser-agent: bot\nDisallow: /';
    },
  ],
  ...[200, 401, 403, 500].map((status) => [
    `captcha ${status}`,
    3,
    (r) => {
      r.status = status;
    },
  ]),
  [
    'captcha code',
    3,
    (r) => {
      r.body = JSON.stringify({
        code: canary,
        message: 'Missing CAPTCHA response',
      });
    },
  ],
  [
    'captcha message',
    3,
    (r) => {
      r.body = JSON.stringify({ code: 'MISSING_RESPONSE', message: canary });
    },
  ],
  [
    'captcha invalid JSON',
    3,
    (r) => {
      r.body = canary;
    },
  ],
  ...[400, 429].map((status) => [
    `captcha cookie ${status}`,
    3,
    (r) => {
      r.status = status;
      r.headers['set-cookie'] = `session=${canary}`;
    },
  ]),
  ...expected.map((_, index) => [
    `missing noindex step ${index + 1}`,
    index,
    (r) => {
      delete r.headers['x-robots-tag'];
    },
  ]),
  [
    'wrong noindex token',
    0,
    (r) => {
      r.headers['x-robots-tag'] = 'noindex-fake';
    },
  ],
  ...expected.map((_, index) => [
    `redirect step ${index + 1}`,
    index,
    (r, url) => {
      r.status = 302;
      r.headers.location = `${url}/redirect-${canary}`;
    },
  ]),
];
for (const [name, step, mutate] of failures) {
  test(`CA-6: fails safely on ${name}`, async (t) => {
    let url;
    const fixtureResult = await fixture(t, (response, index) => {
      if (index === step) mutate(response, url);
    });
    url = fixtureResult.url;
    const result = await run(url);
    assert.equal(result.code, 1, result.output);
    assert.match(result.output, /falló la comprobación/);
    assertSequence(fixtureResult.requests, step + 1);
  });
}

for (const step of [0, 3]) {
  test(`CA-6: body timeout at step ${step + 1}, no retries`, async (t) => {
    const { url, requests } = await fixture(t, (r, index) => {
      if (index === step) r.hang = true;
    });
    assert.equal((await run(url)).code, 1);
    assertSequence(requests, step + 1);
  });
}

test('CA-6: network error is safe and is not retried', async (t) => {
  const { url, requests } = await fixture(t, (r) => {
    r.disconnect = true;
  });
  assert.equal((await run(url)).code, 1);
  assertSequence(requests, 1);
});

test('CA-6: refused connection fails without exposing the origin', async (t) => {
  const { url } = await fixture(t);
  // Reserve an ephemeral port, then close its listener before invoking the child.
  const closed = createServer();
  await new Promise((resolve) => closed.listen(0, '127.0.0.1', resolve));
  const unavailable = `http://127.0.0.1:${closed.address().port}`;
  await new Promise((resolve) => closed.close(resolve));
  const result = await run(unavailable);
  assert.equal(result.code, 1);
  assert.ok(!result.output.includes(unavailable));
  assert.ok(url);
});

const invalidUrls = [
  undefined,
  '',
  canary,
  'ftp://127.0.0.1',
  'http://example.test',
  'http://127.0.0.1.evil.test',
  'http://localhost.evil.test',
  `https://${canary}:password@example.test`,
  `https://user:${canary}@example.test`,
  'https://@example.test',
  'https://example.test/path',
  'https://example.test/../',
  `https://example.test/?token=${canary}`,
  'https://example.test?',
  `https://example.test/#${canary}`,
  'https://example.test#',
  ' https://example.test',
  'https://example.test\n',
  'https://example.test\\path',
];
for (const [index, url] of invalidUrls.entries()) {
  test(`CA-6: rejects invalid/missing origin ${index + 1}`, async () => {
    const result = await run(url);
    assert.equal(result.code, 1);
    assert.match(result.output, /DEPLOY_BASE_URL/);
    assert.doesNotMatch(result.output, /salud:/);
  });
}

test('CA-6: rejects every CLI argument before issuing requests', async (t) => {
  const { url, requests } = await fixture(t);
  for (const args of [['--help'], [canary], ['--url', url], ['']]) {
    const result = await run(url, args);
    assert.equal(result.code, 1);
    assert.match(result.output, /no se aceptan argumentos/);
  }
  assertSequence(requests, 0);
});

test('CA-6: accepts an origin with a root slash and normalizes Origin', async (t) => {
  const { url, requests } = await fixture(t);
  assert.equal((await run(`${url}/`)).code, 0);
  assertSequence(requests);
  assert.equal(requests[3].headers.origin, url);
});
