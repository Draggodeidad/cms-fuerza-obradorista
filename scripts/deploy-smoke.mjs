import { isIP } from 'node:net';

const REQUEST_TIMEOUT_MS = 5_000;
const steps = [
  ['salud', 'GET', '/api/health'],
  ['HTML', 'GET', '/'],
  ['robots', 'GET', '/robots.txt'],
  ['captcha', 'POST', '/api/auth/sign-in/email'],
];

function deployOrigin() {
  const value = process.env.DEPLOY_BASE_URL;
  if (
    process.argv.length !== 2 ||
    !value ||
    value.includes('@') ||
    !/^https?:\/\/[^/?#\s\\]+\/?$/i.test(value)
  )
    throw new Error('configuration');
  const url = new URL(value);
  const loopback =
    url.hostname === 'localhost' ||
    url.hostname === '[::1]' ||
    (isIP(url.hostname) === 4 && url.hostname.startsWith('127.'));
  if (
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback))
  )
    throw new Error('configuration');
  return url.origin;
}

function requireCheck(condition) {
  if (!condition) throw new Error('response');
}

function matchesRobotsPolicy(body) {
  const lines = body
    .split(/\r?\n/)
    .map((line) => line.split('#')[0].trim())
    .filter(Boolean);
  const expected = [
    ...['facebookexternalhit', 'Facebot', 'Twitterbot', 'WhatsApp'].flatMap(
      (agent) => [
        `user-agent:${agent.toLowerCase()}`,
        'disallow:/admin',
        'disallow:/api',
      ],
    ),
    'user-agent:*',
    'disallow:/',
  ];
  const actual = lines.map((line) => {
    const match = /^([\w-]+)\s*:\s*(.*?)\s*$/.exec(line);
    if (!match) return '';
    const name = match[1].toLowerCase();
    const value = name === 'user-agent' ? match[2].toLowerCase() : match[2];
    return `${name}:${value}`;
  });
  return (
    actual.length === expected.length &&
    actual.every((line, index) => line === expected[index])
  );
}

async function check(origin, method, path) {
  const response = await fetch(new URL(path, origin), {
    method,
    redirect: 'manual',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    credentials: 'omit',
    ...(method === 'POST'
      ? {
          headers: { 'content-type': 'application/json', origin },
          body: JSON.stringify({ email: 'deploy-smoke@invalid' }),
        }
      : {}),
  });
  // Keep the deadline active while consuming bodies, including streamed ones.
  const body = await response.text();
  requireCheck(
    (response.headers.get('x-robots-tag') ?? '')
      .split(',')
      .some((value) => value.trim().toLowerCase() === 'noindex'),
  );
  if (method === 'POST') {
    requireCheck(!response.headers.has('set-cookie'));
    if (response.status === 429) return 'rechazado por límite';
    requireCheck(response.status === 400);
    const error = JSON.parse(body);
    requireCheck(
      error?.code === 'MISSING_RESPONSE' &&
        error?.message === 'Missing CAPTCHA response',
    );
    return 'rechazado por CAPTCHA';
  }
  requireCheck(response.status === 200);
  if (path === '/api/health') {
    requireCheck(JSON.parse(body)?.status === 'ok');
    requireCheck(Boolean(response.headers.get('x-request-id')?.trim()));
  } else {
    const type = response.headers.get('content-type')?.split(';')[0].trim();
    if (path === '/') {
      requireCheck(
        type?.toLowerCase() === 'text/html' && /<html[\s>]/i.test(body),
      );
    } else {
      requireCheck(
        type?.toLowerCase() === 'text/plain' && matchesRobotsPolicy(body),
      );
    }
  }
  return 'OK';
}

let origin;
try {
  origin = deployOrigin();
} catch {
  console.error(
    'Smoke de deploy: DEPLOY_BASE_URL debe ser un origen seguro; no se aceptan argumentos.',
  );
  process.exitCode = 1;
}
if (origin) {
  for (const [name, method, path] of steps) {
    try {
      const result = await check(origin, method, path);
      console.log(`Smoke de deploy: ${name}: ${result}.`);
    } catch {
      // Never reflect URLs, response bodies, headers or network error messages.
      console.error(`Smoke de deploy: ${name}: falló la comprobación.`);
      process.exitCode = 1;
      break;
    }
  }
}
