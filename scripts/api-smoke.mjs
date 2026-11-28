import { createHmac, randomUUID } from 'node:crypto';
import { deflateSync } from 'node:zlib';

// Disposable local data only. Cloudflare's public test token, never a real token:
// https://developers.cloudflare.com/turnstile/troubleshooting/testing/
const captcha = 'XXXX.DUMMY.TOKEN.XXXX';
const jar = new Map();
let step = 'configuración';
class SmokeError extends Error {}
function check(condition, message) {
  if (!condition) throw new SmokeError(message);
}

// RFC 6238: Base32, HMAC-SHA1, 30-second counter, six decimal digits.
function totp(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const char of secret.toUpperCase().replace(/=+$/, '')) {
    const index = alphabet.indexOf(char);
    check(index >= 0, 'El secreto TOTP no es Base32 válido.');
    bits += index.toString(2).padStart(5, '0');
  }
  const key = Buffer.alloc(Math.floor(bits.length / 8));
  for (let i = 0; i < key.length; i++)
    key[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  check(key.length > 0, 'Falta el secreto TOTP.');
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const hash = createHmac('sha1', key).update(counter).digest();
  const offset = hash[hash.length - 1] & 15;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(
    6,
    '0',
  );
}
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function png() {
  const chunk = (name, payload) => {
    const type = Buffer.from(name);
    const bytes = Buffer.alloc(12 + payload.length);
    bytes.writeUInt32BE(payload.length);
    type.copy(bytes, 4);
    payload.copy(bytes, 8);
    bytes.writeUInt32BE(
      crc32(Buffer.concat([type, payload])),
      8 + payload.length,
    );
    return bytes;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(1, 0);
  header.writeUInt32BE(1, 4);
  header[8] = 8;
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(Buffer.from([0, 144, 18, 47, 255]))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
async function main() {
  const base = new URL(process.env.API_BASE_URL ?? 'http://127.0.0.1:5316');
  check(
    ['http:', 'https:'].includes(base.protocol) &&
      !base.username &&
      !base.password &&
      base.pathname === '/' &&
      !base.search &&
      !base.hash,
    'API_BASE_URL debe ser un origen HTTP sin credenciales ni ruta.',
  );
  const email = process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;
  check(
    email && password,
    'Define ADMIN_EMAIL y ADMIN_PASSWORD; no se aceptan credenciales por argumentos.',
  );
  check(process.argv.length === 2, 'Usa variables de entorno, sin argumentos.');
  async function call(
    label,
    method,
    path,
    body,
    status = 200,
    withCaptcha = false,
  ) {
    step = label;
    const headers = new Headers({ origin: base.origin });
    if (jar.size)
      headers.set(
        'cookie',
        [...jar].map(([key, value]) => `${key}=${value}`).join('; '),
      );
    if (withCaptcha) headers.set('x-captcha-response', captcha);
    const init = {
      method,
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    };
    if (body instanceof FormData) init.body = body;
    else if (body !== undefined) {
      headers.set('content-type', 'application/json');
      init.body = JSON.stringify(body);
    }
    let response;
    try {
      response = await fetch(new URL(path, base), init);
    } catch {
      throw new SmokeError(
        'No se pudo completar la petición HTTP; revisa el servidor, el origen y la conexión.',
      );
    }
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(';', 1)[0];
      const index = pair.indexOf('=');
      const key = pair.slice(0, index);
      const value = pair.slice(index + 1);
      if (value) jar.set(key, value);
      else jar.delete(key);
    }
    check(
      response.status === status,
      `HTTP ${response.status}; se esperaba ${status}. Revisa la configuración local y los contratos de docs/api/.`,
    );
    check(response.headers.get('x-request-id'), 'Falta x-request-id.');
    if (path.startsWith('/api/'))
      check(
        response.headers.get('cache-control') === 'private, no-store',
        'Falta Cache-Control privado.',
      );
    if (status === 204) return null;
    try {
      return await response.json();
    } catch {
      throw new SmokeError('La respuesta no contiene JSON válido.');
    }
  }
  const login = await call(
    'login',
    'POST',
    '/api/auth/sign-in/email',
    { email, password },
    200,
    true,
  );
  let secret = process.env.SMOKE_TOTP_SECRET;
  if (login.twoFactorRedirect) {
    check(
      secret,
      'Esta cuenta ya tiene 2FA. Define SMOKE_TOTP_SECRET o usa un clon limpio con un admin nuevo.',
    );
    await call('2FA de login', 'POST', '/api/auth/two-factor/verify-totp', {
      code: totp(secret),
    });
  }
  let session = await call('sesión inicial', 'GET', '/api/auth/get-session');
  check(session?.user?.role === 'admin', 'La cuenta debe ser admin.');
  if (session.user.mustChangePassword) {
    const nextPassword = process.env.SMOKE_NEW_PASSWORD;
    check(
      nextPassword &&
        nextPassword !== password &&
        nextPassword.length >= 12 &&
        nextPassword.length <= 128,
      'Define SMOKE_NEW_PASSWORD distinta de ADMIN_PASSWORD, de 12–128 caracteres, para cambiar la temporal.',
    );
    await call(
      'cambiar contraseña temporal',
      'POST',
      '/api/auth/change-password',
      {
        currentPassword: password,
        newPassword: nextPassword,
        revokeOtherSessions: true,
      },
      200,
      true,
    );
    password = nextPassword;
  }
  if (!session.user.twoFactorEnabled) {
    const enrollment = await call(
      'activar 2FA',
      'POST',
      '/api/auth/two-factor/enable',
      { password },
    );
    secret = new URL(enrollment.totpURI).searchParams.get('secret');
    check(secret, 'La activación no devolvió el secreto TOTP.');
    await call('confirmar 2FA', 'POST', '/api/auth/two-factor/verify-totp', {
      code: totp(secret),
    });
    // Also prove a password-only login cannot bypass the second step.
    await call('cerrar sesión inicial', 'POST', '/api/auth/sign-out', {});
    const challenge = await call(
      'login con 2FA',
      'POST',
      '/api/auth/sign-in/email',
      { email, password },
      200,
      true,
    );
    check(challenge.twoFactorRedirect === true, 'Se esperaba un desafío 2FA.');
    await call(
      'verificar segundo factor',
      'POST',
      '/api/auth/two-factor/verify-totp',
      { code: totp(secret) },
    );
  }
  session = await call('sesión configurada', 'GET', '/api/auth/get-session');
  check(
    session?.user?.twoFactorEnabled === true &&
      session.user.mustChangePassword === false,
    'La cuenta sigue sin cumplir los gates.',
  );
  const categories = await call('categorías', 'GET', '/api/admin/categories');
  check(categories.length === 3, 'Se esperaban las tres categorías sembradas.');
  const suffix = randomUUID();
  let post = await call(
    'crear nota',
    'POST',
    '/api/admin/posts',
    {
      title: 'Nota de humo',
      slug: `smoke-${suffix}`,
      excerpt: 'Comprobación integrada local.',
      categoryId: categories[0].id,
      contentJson: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Contenido de prueba.' }],
          },
        ],
      },
    },
    201,
  );
  post = await call('editar nota', 'PATCH', `/api/admin/posts/${post.id}`, {
    title: 'Nota de humo editada',
    updatedAt: post.updatedAt,
  });
  const image = png();
  const form = new FormData();
  form.set('image', new Blob([image], { type: 'image/png' }), 'smoke.png');
  form.set(
    'thumbnail',
    new Blob([image], { type: 'image/png' }),
    'smoke-thumb.png',
  );
  form.set('altText', 'Píxel de prueba de la API');
  const media = await call(
    'subir medio',
    'POST',
    '/api/admin/media',
    form,
    201,
  );
  check(
    media.width === 1 && media.height === 1,
    'Dimensiones de imagen inesperadas.',
  );
  post = await call('asignar portada', 'PATCH', `/api/admin/posts/${post.id}`, {
    coverMediaId: media.id,
    updatedAt: post.updatedAt,
  });
  post = await call(
    'publicar nota',
    'POST',
    `/api/admin/posts/${post.id}/publish`,
    {},
  );
  check(post.status === 'published', 'La nota no se publicó.');
  let album = await call(
    'crear álbum',
    'POST',
    '/api/admin/albums',
    { title: 'Álbum de humo', slug: `smoke-${suffix}` },
    201,
  );
  album = await call(
    'agregar foto',
    'POST',
    `/api/admin/albums/${album.id}/photos`,
    { mediaIds: [media.id] },
  );
  album = await call(
    'publicar álbum',
    'POST',
    `/api/admin/albums/${album.id}/publish`,
    {},
  );
  check(
    album.status === 'published' && album.photos.length === 1,
    'El álbum no se publicó con su foto.',
  );
  let social = await call(
    'crear red',
    'POST',
    '/api/admin/social-links',
    {
      platform: 'facebook',
      url: 'https://facebook.com/example',
      label: 'Prueba local',
    },
    201,
  );
  social = await call(
    'editar red',
    'PATCH',
    `/api/admin/social-links/${social.id}`,
    { visible: false },
  );
  check(social.visible === false, 'La red no se actualizó.');
  const settings = await call('leer ajustes', 'GET', '/api/admin/settings');
  const { siteName, hero, about, contact, privacy, seo, updatedAt } = settings;
  const updated = await call('editar ajustes', 'PUT', '/api/admin/settings', {
    siteName,
    tagline: 'Comprobación local de la API',
    hero: {
      title: hero.title,
      subtitle: hero.subtitle,
      mediaId: hero.mediaId,
      ctaLabel: hero.ctaLabel,
      ctaUrl: hero.ctaUrl,
    },
    about: {
      title: about.title,
      contentJson: about.contentJson,
      mediaId: about.mediaId,
    },
    contact,
    privacy: { contentJson: privacy.contentJson },
    seo: {
      title: seo.title,
      description: seo.description,
      ogMediaId: seo.ogMediaId,
    },
    updatedAt,
  });
  check(
    updated.tagline === 'Comprobación local de la API',
    'Los ajustes no se guardaron.',
  );
  for (const [entityType, entityId, actions] of [
    ['post', post.id, ['create', 'update', 'publish']],
    ['media', media.id, ['create']],
    ['album', album.id, ['create', 'update', 'publish']],
    ['social_link', social.id, ['create', 'update']],
    ['site_settings', '1', ['update']],
  ]) {
    const page = await call(
      `bitácora de ${entityType}`,
      'GET',
      `/api/admin/audit-log?${new URLSearchParams({ entityType, entityId, userId: session.user.id, pageSize: '50' })}`,
    );
    for (const action of actions)
      check(
        page.items.some(
          (row) =>
            row.action === action &&
            row.entityId === entityId &&
            row.userId === session.user.id,
        ),
        `Falta la acción ${action} en la bitácora de ${entityType}.`,
      );
  }
  await call('cerrar sesión final', 'POST', '/api/auth/sign-out', {});
  console.log(
    'API smoke OK: login, contraseña temporal, 2FA, notas, medios, álbum, redes, ajustes y bitácora.',
  );
}
main().catch((error) => {
  // Never serialize raw fetch, auth or database exceptions/responses.
  console.error(
    `API smoke falló (${step}): ${error instanceof SmokeError ? error.message : 'Respuesta inesperada; revisa docs/api/ y el estado local.'}`,
  );
  process.exitCode = 1;
});
