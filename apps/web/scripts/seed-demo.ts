import { createHmac, randomBytes } from 'node:crypto';
import { readFile, writeFile, mkdir, chmod } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getPlatformProxy } from 'wrangler';
import { createDb } from '@fo/db';
import { parseEmbedUrl } from '@fo/shared/content/embeds';
import { createAuth } from '@fo/server/auth/better-auth';
import { createDeps } from '@fo/server/http/dependencies';
import { createApp, type Env } from '@fo/server';
import { eventDateToUtc } from '../src/lib/format/index';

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
    'editor-2fa',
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
  await chmod(accountPath, 0o600);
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
  async function enableTwoFactor(): Promise<void> {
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
    await chmod(accountPath, 0o600);
    if (process.env.FO_SEED_INTERRUPT === 'two-factor')
      throw new Error('Interrupción de prueba antes de verificar 2FA.');
    await request('/api/auth/two-factor/verify-totp', { code: totp(secret) });
  }
  if (!admin.totpSecret) {
    await enableTwoFactor();
  } else if (loginData.twoFactorRedirect) {
    await request('/api/auth/two-factor/verify-totp', {
      code: totp(admin.totpSecret),
    });
  } else {
    const state = await env.DB.prepare(
      'SELECT two_factor_enabled AS enabled FROM user WHERE email = ?',
    )
      .bind(admin.email)
      .first<{ enabled: number }>();
    if (!state?.enabled) {
      try {
        await request('/api/auth/two-factor/verify-totp', {
          code: totp(admin.totpSecret),
        });
      } catch {
        await enableTwoFactor();
      }
    }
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
  const links = [
    'https://www.youtube.com/watch?v=abcdefghijk',
    'https://x.com/demo/status/12345',
    'https://www.facebook.com/demo/posts/12345',
    'https://www.instagram.com/p/abc123/',
    'https://www.tiktok.com/@demo/video/12345',
  ];
  const subjects = [
    { name: 'encuentro vecinal', indefinite: 'un', definite: 'el' },
    { name: 'jornada comunitaria', indefinite: 'una', definite: 'la' },
    { name: 'asamblea abierta', indefinite: 'una', definite: 'la' },
    { name: 'recorrido por los barrios', indefinite: 'un', definite: 'el' },
    { name: 'conversatorio ciudadano', indefinite: 'un', definite: 'el' },
    { name: 'reunión de organización', indefinite: 'una', definite: 'la' },
  ];
  const details = [
    {
      paragraph:
        'Las personas asistentes compartieron inquietudes sobre sus colonias y propusieron mantener reuniones periódicas.',
      first: 'Abrir espacios de escucha en las colonias.',
      second: 'Compartir los acuerdos con la comunidad.',
      quote: 'Escuchar a las comunidades permite reconocer sus prioridades.',
    },
    {
      paragraph:
        'El intercambio permitió identificar temas comunes y organizar el seguimiento de las propuestas recibidas.',
      first: 'Recopilar las propuestas presentadas.',
      second: 'Informar los próximos pasos en una reunión abierta.',
      quote: 'Los acuerdos se construyen con participación y diálogo.',
    },
    {
      paragraph:
        'Durante la actividad se revisaron iniciativas locales y se acordó mantener comunicación entre las comunidades.',
      first: 'Dar seguimiento a las iniciativas locales.',
      second: 'Convocar a nuevos encuentros comunitarios.',
      quote: 'Cada comunidad conoce de cerca sus propias necesidades.',
    },
    {
      paragraph:
        'Las mesas de trabajo reunieron distintas perspectivas y señalaron asuntos que requieren atención continua.',
      first: 'Reunir las inquietudes por tema.',
      second: 'Presentar avances en el siguiente encuentro.',
      quote: 'La organización permite dar continuidad a las propuestas.',
    },
    {
      paragraph:
        'Las y los participantes conversaron sobre formas de colaborar y establecieron una agenda de trabajo compartida.',
      first: 'Mantener canales de comunicación abiertos.',
      second: 'Revisar en conjunto los compromisos adquiridos.',
      quote: 'Trabajar en conjunto ayuda a transformar las ideas en acuerdos.',
    },
  ];
  const shiftedDate = (createdAt: string, days: number) =>
    new Date(new Date(createdAt).getTime() - days * 86400000).toISOString();
  async function reconcileStatus(
    kind: 'posts' | 'albums',
    id: string,
    current: string,
    target: 'draft' | 'published' | 'archived',
  ): Promise<void> {
    if (current === target) return;
    if (current === 'archived') {
      await request(`/api/admin/${kind}/${id}/restore`, {});
      current = 'draft';
    }
    if (target === 'archived')
      await request(`/api/admin/${kind}/${id}/archive`, {});
    else if (target === 'published' && current === 'draft')
      await request(`/api/admin/${kind}/${id}/publish`, {});
    else if (target === 'draft' && current === 'published')
      await request(`/api/admin/${kind}/${id}/unpublish`, {});
  }
  for (let i = 0; i < 30; i++) {
    const slug = `actividad-demo-${i + 1}`;
    const existing = await env.DB.prepare(
      'SELECT id FROM post WHERE slug IN (?, ?)',
    )
      .bind(slug, i === 0 ? 'actividad-demo-1-actualizada' : slug)
      .first<{ id: string }>();
    const place = municipios[i % municipios.length]!;
    const subject = subjects[i % subjects.length]!;
    const detail = details[i % details.length]!;
    const title =
      i === 29
        ? 'Comunidades de Mérida, Oaxaca, Puebla, Toluca, Morelia y Durango acuerdan fortalecer los espacios de diálogo, dar seguimiento a las propuestas vecinales y mantener reuniones abiertas para compartir avances sobre las prioridades locales y el trabajo colectivo en cada municipio y sus colonias cercanas'
        : `${subject.name[0]!.toUpperCase()}${subject.name.slice(1)} en ${place} ${i + 1}`;
    const excerpt = `En ${place}, las comunidades compartieron propuestas durante ${subject.indefinite} ${subject.name}.`;
    const paragraph = text(
      `Durante ${subject.definite} ${subject.name} en ${place}, integrantes de la comunidad compartieron sus prioridades y conversaron sobre el trabajo colectivo.`,
    );
    const content = [
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: 'Un espacio para escuchar' }],
      },
      paragraph,
      text(
        `${detail.paragraph} La agenda comunitaria de ${place} recoge estas inquietudes.`,
      ),
      {
        type: 'bulletList',
        content: [
          {
            type: 'listItem',
            content: [
              text(`${detail.first} Propuesta presentada en ${place}.`),
            ],
          },
          {
            type: 'listItem',
            content: [
              text(
                `${detail.second} Acuerdo surgido durante ${subject.definite} ${subject.name}.`,
              ),
            ],
          },
        ],
      },
      {
        type: 'blockquote',
        content: [text(`${detail.quote} Así se expresó en ${place}.`)],
      },
      ...(i % 4 === 0
        ? [
            {
              type: 'image',
              attrs: {
                mediaId: photos[1],
                caption: `Actividad comunitaria en ${place}`,
              },
            },
          ]
        : []),
      ...(i === 0
        ? links.map((url) => ({ type: 'embed', attrs: parseEmbedUrl(url) }))
        : []),
    ];
    const created =
      existing ??
      ((await (
        await request('/api/admin/posts', {
          title,
          slug,
          excerpt,
          categoryId: categories[i % 3],
          coverMediaId: i === 28 ? null : photos[i % 10 === 9 ? i - 1 : i],
          isFeatured: i === 0,
          contentJson: { type: 'doc', content },
        })
      ).json()) as { id: string });
    if (!existing && i === 20 && process.env.FO_SEED_INTERRUPT === 'post')
      throw new Error('Interrupción de prueba antes de archivar.');
    const current = (await (
      await call(`/api/admin/posts/${created.id}`)
    ).json()) as {
      id: string;
      slug: string;
      title: string;
      excerpt: string;
      status: string;
      createdAt: string;
      updatedAt: string;
      publishedAt: string | null;
      coverMediaId: string | null;
      isFeatured: boolean;
      contentJson: unknown;
    };
    const cover = i === 28 ? null : photos[i % 10 === 9 ? i - 1 : i]!;
    const doc = { type: 'doc', content };
    const changes: Record<string, unknown> = {};
    if (current.title !== title) changes.title = title;
    if (current.excerpt !== excerpt) changes.excerpt = excerpt;
    if (current.coverMediaId !== cover) changes.coverMediaId = cover;
    if (current.isFeatured !== (i === 0)) changes.isFeatured = i === 0;
    if (JSON.stringify(current.contentJson) !== JSON.stringify(doc))
      changes.contentJson = doc;
    if (Object.keys(changes).length)
      await call(`/api/admin/posts/${current.id}`, {
        method: 'PATCH',
        body: { ...changes, updatedAt: current.updatedAt },
      });
    await reconcileStatus(
      'posts',
      current.id,
      current.status,
      i < 20 || i === 29 ? 'published' : i < 25 ? 'archived' : 'draft',
    );
    const latest = (await (
      await call(`/api/admin/posts/${current.id}`)
    ).json()) as {
      status: string;
      updatedAt: string;
      publishedAt: string | null;
      slug: string;
    };
    const date = shiftedDate(current.createdAt, (i + 1) * 4);
    const finalChanges: Record<string, unknown> = {};
    if (latest.publishedAt && latest.publishedAt !== date)
      finalChanges.publishedAt = date;
    if (
      i === 0 &&
      latest.status === 'published' &&
      latest.slug !== 'actividad-demo-1-actualizada'
    )
      finalChanges.slug = 'actividad-demo-1-actualizada';
    if (Object.keys(finalChanges).length)
      await call(`/api/admin/posts/${current.id}`, {
        method: 'PATCH',
        body: { ...finalChanges, updatedAt: latest.updatedAt },
      });
  }
  for (let i = 0; i < 14; i++) {
    const slug = `album-demo-${i + 1}`;
    const existing = await env.DB.prepare('SELECT id FROM album WHERE slug = ?')
      .bind(slug)
      .first<{ id: string }>();
    const created =
      existing ??
      ((await (
        await request('/api/admin/albums', {
          title: `Encuentro en ${municipios[i % municipios.length]} ${i + 1}`,
          slug,
          description:
            'Galería de actividades comunitarias y reuniones de trabajo.',
          location: municipios[i % municipios.length],
        })
      ).json()) as { id: string });
    if (!existing && i === 1 && process.env.FO_SEED_INTERRUPT === 'album')
      throw new Error('Interrupción de prueba antes de agregar fotos.');
    let album = (await (
      await call(`/api/admin/albums/${created.id}`)
    ).json()) as {
      id: string;
      status: string;
      createdAt: string;
      updatedAt: string;
      eventDate: string | null;
      coverMediaId: string | null;
      photos: Array<{ id: string }>;
    };
    const desired =
      i === 13
        ? []
        : i === 0
          ? photos.filter((_, index) => index % 10 !== 9).slice(0, 24)
          : [photos[i % 10 === 9 ? i - 1 : i]!];
    const missing = desired.filter(
      (id) => !album.photos.some((photo) => photo.id === id),
    );
    if (missing.length)
      await request(`/api/admin/albums/${album.id}/photos`, {
        mediaIds: missing,
      });
    album = (await (
      await call(`/api/admin/albums/${created.id}`)
    ).json()) as typeof album;
    const date = eventDateToUtc(
      shiftedDate(album.createdAt, (i + 1) * 7).slice(0, 10),
    );
    const changes: Record<string, unknown> = {};
    if (album.eventDate !== date) changes.eventDate = date;
    if (desired[0] && album.coverMediaId !== desired[0])
      changes.coverMediaId = desired[0];
    if (Object.keys(changes).length)
      await call(`/api/admin/albums/${album.id}`, {
        method: 'PATCH',
        body: { ...changes, updatedAt: album.updatedAt },
      });
    await reconcileStatus(
      'albums',
      album.id,
      album.status,
      i < 10 ? 'published' : i === 12 ? 'archived' : 'draft',
    );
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
            content: [
              text(
                'Fuerza Obradorista comparte información sobre las actividades de sus comunidades y promueve espacios de diálogo y participación.',
              ),
              text(
                'Este portal reúne noticias, comunicados y fotografías para facilitar el acceso a información pública sobre el trabajo comunitario.',
              ),
            ],
          },
        },
        contact: {
          email: 'contacto@demo.invalid',
          phone: '555 000 0000',
          address: 'Ciudad de México',
          mapUrl: 'https://maps.google.com/?q=Ciudad+de+Mexico',
        },
        privacy: {
          contentJson: {
            type: 'doc',
            content: [
              text(
                'Este aviso de demostración explica el uso de la información en el portal. No representa un documento legal definitivo.',
              ),
              text(
                'Las personas pueden comunicarse mediante los datos de contacto publicados para solicitar información sobre el tratamiento de sus datos.',
              ),
            ],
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
