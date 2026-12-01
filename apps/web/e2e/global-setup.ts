import { createHmac, randomInt } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { request, type FullConfig } from '@playwright/test';

type Account = { email: string; password: string; totpSecret?: string };
function totp(secret: string): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...secret.toUpperCase().replace(/=+$/, '')]
    .map((c) => alphabet.indexOf(c).toString(2).padStart(5, '0'))
    .join('');
  const key = Buffer.from(
    bits.match(/.{8}/g)?.map((value) => parseInt(value, 2)) ?? [],
  );
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', key).update(counter).digest();
  return String(
    (digest.readUInt32BE(digest[digest.length - 1]! & 15) & 0x7fffffff) %
      1000000,
  ).padStart(6, '0');
}

export default async function globalSetup(config: FullConfig): Promise<void> {
  const accounts = JSON.parse(
    await readFile(
      fileURLToPath(
        new URL('../.wrangler/demo-accounts.json', import.meta.url),
      ),
      'utf8',
    ),
  ) as Record<string, Account>;
  const dir = fileURLToPath(new URL('./.auth/', import.meta.url));
  await mkdir(dir, { recursive: true });
  const baseURL = config.projects.find(
    (project) =>
      project.name ===
      (process.env.FO_PREVIEW === '1' ? 'preview' : 'chromium-desktop'),
  )?.use.baseURL;
  if (typeof baseURL !== 'string')
    throw new Error('Falta URL local para Playwright.');
  const origin =
    process.env.FO_PREVIEW === '1'
      ? `http://127.0.0.1:${5200 + Number((process.env.FO_TASK ?? 'T00').slice(1))}`
      : baseURL;
  let index = 0;
  const group = randomInt(0, 256);
  for (const [name, account] of Object.entries(accounts)) {
    const context = await request.newContext({
      baseURL,
      extraHTTPHeaders: {
        origin,
        'cf-connecting-ip': `198.18.${group}.${++index}`,
        'x-captcha-response': 'XXXX.DUMMY.TOKEN.XXXX',
      },
    });
    try {
      const response = await context.post('/api/auth/sign-in/email', {
        data: { email: account.email, password: account.password },
      });
      if (name === 'editor-bloqueado') {
        if (response.ok())
          throw new Error('La cuenta bloqueada pudo iniciar sesión.');
      } else {
        if (!response.ok())
          throw new Error(
            `No inició sesión la cuenta ${name}: HTTP ${response.status()}`,
          );
        const data = (await response.json()) as { twoFactorRedirect?: boolean };
        if (data.twoFactorRedirect) {
          if (!account.totpSecret) throw new Error('Falta secreto TOTP local.');
          const verified = await context.post(
            '/api/auth/two-factor/verify-totp',
            { data: { code: totp(account.totpSecret) } },
          );
          if (!verified.ok())
            throw new Error('Falló la verificación TOTP local.');
        }
      }
      await context.storageState({ path: `${dir}/${name}.json` });
    } finally {
      await context.dispose();
    }
  }
}
