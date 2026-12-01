import { createHmac, randomBytes } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getPlatformProxy } from 'wrangler';
import { createDb } from '@fo/db';
import { parseEmbedUrl } from '@fo/shared/content/embeds';
import { createAuth } from '@fo/server/auth/better-auth';
import { createDeps } from '@fo/server/http/dependencies';
import { createApp, type Env } from '@fo/server';

const root = fileURLToPath(new URL('../', import.meta.url));
const state = fileURLToPath(new URL('../.wrangler/state/v3', import.meta.url));
const accountPath = fileURLToPath(
  new URL('../.wrangler/demo-accounts.json', import.meta.url),
);
type Account = { email: string; password: string; totpSecret?: string };
type Accounts = Record<string, Account>;

if (process.argv.length > 2 || process.env.CLOUDFLARE_ENV)
  throw new Error('La semilla solo permite el destino local.');
const proxy = await getPlatformProxy<Env>({
  configPath: `${root}/wrangler.jsonc`,
  persist: { path: state },
  environment: '',
  remoteBindings: false,
  envFiles: [],
});
try {
  const env = proxy.env;
  for (const url of [
    env.BETTER_AUTH_URL,
    env.PUBLIC_SITE_URL,
    env.MEDIA_BASE_URL,
  ]) {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' || parsed.hostname !== '127.0.0.1')
      throw new Error('La semilla solo permite URLs locales.');
  }
  if (!env.BETTER_AUTH_SECRET || env.BETTER_AUTH_SECRET.length < 32)
    throw new Error('Falta configurar el secreto local.');
  await mkdir(`${root}/.wrangler`, { recursive: true });
  let accounts: Accounts = {};
  let missingAccounts = false;
  let invalidAccounts = false;
  try {
    accounts = JSON.parse(await readFile(accountPath, 'utf8')) as Accounts;
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
      missingAccounts = true;
    else invalidAccounts = true;
  }
  if (invalidAccounts)
    throw new Error('No se pudo leer el archivo local de cuentas.');
  if (missingAccounts) {
    const existing = await env.DB.prepare(
      "SELECT id FROM user WHERE email LIKE '%@demo.invalid' LIMIT 1",
    ).first();
    if (existing)
      throw new Error(
        'Falta el archivo de cuentas para una base ya sembrada; recupera el archivo o reinicia el entorno local.',
      );
  }
  const roles = [
    'admin',
    'admin-sin-2fa',
    'editor',
    'editor-temporal',
    'editor-bloqueado',
  ];
  for (const name of roles) {
    if (accounts[name]) continue;
    const email = `${name}@demo.invalid`;
    const existing = await env.DB.prepare('SELECT id FROM user WHERE email = ?')
      .bind(email)
      .first();
    if (existing)
      throw new Error(
        `Falta la cuenta local ${name}; recupera el archivo de cuentas o reinicia el entorno local.`,
      );
    accounts[name] = { email, password: randomBytes(24).toString('base64url') };
  }
  await writeFile(accountPath, JSON.stringify(accounts, null, 2), {
    mode: 0o600,
  });
  const db = createDb(env.DB);
  const auth = createAuth(
    createDeps({
      db,
      media: env.MEDIA,
      env,
      now: () => new Date(),
      ctx: undefined,
    }),
  );
  for (const name of roles) {
    const account = accounts[name]!;
    const existing = await env.DB.prepare('SELECT id FROM user WHERE email = ?')
      .bind(account.email)
      .first();
    if (!existing)
      await auth.api.createUser({
        body: {
          email: account.email,
          password: account.password,
          name: `Cuenta ${name}`,
          role: name.startsWith('admin') ? 'admin' : 'editor',
          data: {
            mustChangePassword: name === 'editor-temporal',
            banned: name === 'editor-bloqueado',
          },
        },
      });
  }
  const app = createApp();
  const admin = accounts.admin!;
  const cookies = new Map<string, string>();
  async function call(
    path: string,
    options: {
      method?: string;
      body?: Record<string, unknown> | FormData;
    } = {},
  ) {
    const headers = new Headers({
      origin: env.BETTER_AUTH_URL,
      'cf-connecting-ip': '192.0.2.2',
      'x-captcha-response': 'XXXX.DUMMY.TOKEN.XXXX',
      cookie: [...cookies].map(([key, value]) => `${key}=${value}`).join('; '),
    });
    let body: BodyInit | undefined;
    if (options.body instanceof FormData) body = options.body;
    else if (options.body) {
      headers.set('content-type', 'application/json');
      body = JSON.stringify(options.body);
    }
    const response = await app.request(
      `${env.BETTER_AUTH_URL}${path}`,
      { method: options.method ?? 'GET', headers, body },
      env,
    );
    for (const value of response.headers.getSetCookie()) {
      const part = value.split(';')[0]!;
      const index = part.indexOf('=');
      if (index >= 0) {
        const key = part.slice(0, index);
        const val = part.slice(index + 1);
        if (val) cookies.set(key, val);
        else cookies.delete(key);
      }
    }
    if (!response.ok) throw new Error(`Falló ${path}: HTTP ${response.status}`);
    return response;
  }
  const request = (path: string, body: Record<string, unknown>) =>
    call(path, { method: 'POST', body });
  const login = await request('/api/auth/sign-in/email', {
    email: admin.email,
    password: admin.password,
  });
  const loginData = (await login.json()) as { twoFactorRedirect?: boolean };
  function totp(secret: string): string {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const bits = [...secret.toUpperCase().replace(/=+$/, '')]
      .map((c) => alphabet.indexOf(c).toString(2).padStart(5, '0'))
      .join('');
    const key = Buffer.from(
      bits.match(/.{8}/g)?.map((v) => parseInt(v, 2)) ?? [],
    );
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
    const digest = createHmac('sha1', key).update(counter).digest();
    const offset = digest[digest.length - 1]! & 15;
    return String(
      (digest.readUInt32BE(offset) & 0x7fffffff) % 1000000,
    ).padStart(6, '0');
  }
  if (!admin.totpSecret) {
    const response = await request('/api/auth/two-factor/enable', {
      password: admin.password,
    });
    const data = (await response.json()) as { totpURI: string };
    const secret = new URL(data.totpURI).searchParams.get('secret');
    if (!secret) throw new Error('No se pudo activar 2FA.');
    admin.totpSecret = secret;
    await writeFile(accountPath, JSON.stringify(accounts, null, 2), {
      mode: 0o600,
    });
    await request('/api/auth/two-factor/verify-totp', { code: totp(secret) });
  } else if (loginData.twoFactorRedirect) {
    await request('/api/auth/two-factor/verify-totp', {
      code: totp(admin.totpSecret),
    });
  }
  const photos: string[] = [];
  for (let i = 0; i < 60; i++) {
    const name = `demo-foto-${String(i + 1).padStart(2, '0')}.png`;
    const existing = await env.DB.prepare(
      'SELECT id FROM media WHERE original_name = ?',
    )
      .bind(name)
      .first<{ id: string }>();
    if (existing) {
      photos.push(existing.id);
      continue;
    }
    const shape = ['horizontal', 'vertical', 'cuadrada'][i % 3]!;
    const image = await readFile(new URL(`./${shape}.png`, import.meta.url));
    const thumbnail = await readFile(
      new URL('./miniatura.png', import.meta.url),
    );
    const form = new FormData();
    form.set('image', new File([image], name, { type: 'image/png' }));
    form.set(
      'thumbnail',
      new File([thumbnail], 'miniatura.png', { type: 'image/png' }),
    );
    form.set(
      'altText',
      i % 10 === 9 ? '' : `Fotografía de demostración ${i + 1}`,
    );
    const item = (await (
      await call('/api/admin/media', { method: 'POST', body: form })
    ).json()) as { id: string };
    photos.push(item.id);
  }
  const text = (value: string) => ({
    type: 'paragraph',
    content: [{ type: 'text', text: value }],
  });
  const municipios = [
    'Mérida',
    'Oaxaca',
    'Puebla',
    'Toluca',
    'Morelia',
    'Durango',
  ];
  const categories = ['cat_noticia', 'cat_comunicado', 'cat_actualizacion'];
  for (let i = 0; i < 30; i++) {
    const slug = `actividad-demo-${i + 1}`;
    const existing =
      (await env.DB.prepare('SELECT id, status FROM post WHERE slug = ?')
        .bind(i === 0 ? 'actividad-demo-1-actualizada' : slug)
        .first<{ id: string; status: string }>()) ??
      (await env.DB.prepare('SELECT id, status FROM post WHERE slug = ?')
        .bind(slug)
        .first<{ id: string; status: string }>());
    if (existing) {
      if (i < 20 && existing.status === 'draft') {
        const current = (await (
          await call(`/api/admin/posts/${existing.id}`)
        ).json()) as { updatedAt: string };
        await call(`/api/admin/posts/${existing.id}`, {
          method: 'PATCH',
          body: {
            updatedAt: current.updatedAt,
            coverMediaId: photos[i % 10 === 9 ? i - 1 : i],
          },
        });
        await request(`/api/admin/posts/${existing.id}/publish`, {});
      }
      continue;
    }
    const title =
      i === 29
        ? 'Encuentro comunitario '.repeat(14).slice(0, 300)
        : `Actividad comunitaria en ${municipios[i % municipios.length]} ${i + 1}`;
    const post = (await (
      await request('/api/admin/posts', {
        title,
        slug,
        excerpt: 'Las comunidades comparten actividades e iniciativas locales.',
        categoryId: categories[i % 3],
        coverMediaId: i === 28 ? null : photos[i % 10 === 9 ? i - 1 : i],
        contentJson: {
          type: 'doc',
          content: [
            text(
              'Esta es una nota de demostración sobre actividades comunitarias.',
            ),
          ],
        },
      })
    ).json()) as { id: string };
    if (i < 20) await request(`/api/admin/posts/${post.id}/publish`, {});
    else if (i < 25) await request(`/api/admin/posts/${post.id}/archive`, {});
  }
  for (let i = 0; i < 14; i++) {
    const slug = `album-demo-${i + 1}`;
    const existing = await env.DB.prepare('SELECT id FROM album WHERE slug = ?')
      .bind(slug)
      .first();
    if (existing) continue;
    const album = (await (
      await request('/api/admin/albums', {
        title: `Encuentro en ${municipios[i % municipios.length]} ${i + 1}`,
        slug,
        description: 'Galería de demostración de actividades comunitarias.',
        location: municipios[i % municipios.length],
        eventDate: '2026-06-15T06:00:00.000Z',
      })
    ).json()) as { id: string };
    const images =
      i === 13
        ? []
        : i === 0
          ? photos.slice(0, 24).filter((_, index) => index % 10 !== 9)
          : [photos[i % 10 === 9 ? i - 1 : i]!];
    if (images.length)
      await request(`/api/admin/albums/${album.id}/photos`, {
        mediaIds: images,
      });
    if (i < 10 && images.length)
      await request(`/api/admin/albums/${album.id}/publish`, {});
    else if (i === 12)
      await request(`/api/admin/albums/${album.id}/archive`, {});
  }
  const firstPost = await env.DB.prepare(
    'SELECT id FROM post WHERE slug IN (?, ?)',
  )
    .bind('actividad-demo-1', 'actividad-demo-1-actualizada')
    .first<{ id: string }>();
  if (firstPost) {
    const current = (await (
      await call(`/api/admin/posts/${firstPost.id}`)
    ).json()) as {
      slug: string;
      updatedAt: string;
      contentJson: { type: string; content: Array<{ type: string }> };
    };
    if (
      current.slug === 'actividad-demo-1' &&
      current.contentJson.content.length === 1
    ) {
      const links = [
        'https://www.youtube.com/watch?v=abcdefghijk',
        'https://x.com/demo/status/12345',
        'https://www.facebook.com/demo/posts/12345',
        'https://www.instagram.com/p/abc123/',
        'https://www.tiktok.com/@demo/video/12345',
      ];
      const paragraph = text('Las comunidades comparten sus experiencias.');
      const contentJson = {
        type: 'doc',
        content: [
          paragraph,
          { type: 'blockquote', content: [paragraph] },
          {
            type: 'bulletList',
            content: [{ type: 'listItem', content: [paragraph] }],
          },
          ...links.map((url) => ({ type: 'embed', attrs: parseEmbedUrl(url) })),
        ],
      };
      await call(`/api/admin/posts/${firstPost.id}`, {
        method: 'PATCH',
        body: {
          updatedAt: current.updatedAt,
          slug: 'actividad-demo-1-actualizada',
          contentJson,
        },
      });
    }
  }
  const firstAlbum = await env.DB.prepare('SELECT id FROM album WHERE slug = ?')
    .bind('album-demo-1')
    .first<{ id: string }>();
  if (firstAlbum) {
    const album = (await (
      await call(`/api/admin/albums/${firstAlbum.id}`)
    ).json()) as { photos: Array<{ id: string }> };
    const desired = photos.filter((_, index) => index % 10 !== 9).slice(0, 24);
    const missing = desired.filter(
      (id) => !album.photos.some((photo) => photo.id === id),
    );
    if (missing.length)
      await request(`/api/admin/albums/${firstAlbum.id}/photos`, {
        mediaIds: missing,
      });
  }
  const platforms = [
    'facebook',
    'instagram',
    'x',
    'tiktok',
    'youtube',
    'threads',
    'whatsapp',
    'telegram',
    'linkedin',
    'website',
  ];
  for (const [index, platform] of platforms.entries()) {
    const label = `Red demo ${platform}`;
    const existing = await env.DB.prepare(
      'SELECT id FROM social_link WHERE label = ?',
    )
      .bind(label)
      .first();
    if (!existing)
      await request('/api/admin/social-links', {
        platform,
        label,
        url: `https://example.invalid/${platform}`,
        handle: `demo_${platform}`,
        visible: index !== platforms.length - 1,
      });
  }
  const settings = (await (await call('/api/admin/settings')).json()) as {
    updatedAt: string;
    tagline: string;
  };
  if (!settings.tagline) {
    await call('/api/admin/settings', {
      method: 'PUT',
      body: {
        updatedAt: settings.updatedAt,
        siteName: 'Fuerza Obradorista',
        tagline: 'Información y actividades de nuestras comunidades',
        hero: {
          title: 'Encuentros y actividades',
          subtitle: 'Conoce las iniciativas de nuestras comunidades.',
          mediaId: photos[0],
          ctaLabel: 'Ver notas',
          ctaUrl: '/notas',
        },
        about: {
          title: 'Quiénes somos',
          mediaId: photos[1],
          contentJson: {
            type: 'doc',
            content: [text('Este contenido es una demostración local.')],
          },
        },
        contact: {
          email: 'contacto@demo.invalid',
          phone: '555 000 0000',
          address: 'Ciudad de México',
          mapUrl: null,
        },
        privacy: {
          contentJson: {
            type: 'doc',
            content: [text('Aviso de privacidad de demostración.')],
          },
        },
        seo: {
          title: 'Fuerza Obradorista',
          description: 'Noticias y actividades de la comunidad.',
          ogMediaId: photos[0],
        },
      },
    });
  }
  console.log('Datos locales inicializados.');
} finally {
  await proxy.dispose();
}
