import { env } from 'cloudflare:workers';
import { applyD1Migrations } from 'cloudflare:test';
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { createDb, post, user } from '../src/index.js';
import { executeSqlFile } from './setup.js';

const tables = [
  'account',
  'album',
  'album_photo',
  'audit_log',
  'category',
  'media',
  'post',
  'post_slug_redirect',
  'rate_limit',
  'session',
  'site_settings',
  'social_link',
  'two_factor',
  'user',
  'verification',
];

type Column = {
  name: string;
  type: string;
  notnull: number;
  dflt_value: string | null;
  pk: number;
};
type ForeignKey = {
  table: string;
  from: string;
  to: string;
  on_update: string;
  on_delete: string;
};
type Index = { name: string; unique: number; origin: string };
type IndexColumn = { name: string; desc: number; coll: string; key: number };

function checks(source: string) {
  const expressions: string[] = [];
  const matcher = /CHECK\s*\(/gi;
  for (const match of source.matchAll(matcher)) {
    const start = match.index + match[0].length;
    let end = start;
    let depth = 1;
    while (depth > 0 && end < source.length) {
      if (source[end] === '(') depth++;
      if (source[end] === ')') depth--;
      end++;
    }
    expressions.push(
      source
        .slice(start, end - 1)
        .replace(/"[^"]+"\./g, '')
        .replace(/["`\s]/g, '')
        .toLowerCase(),
    );
  }
  return expressions.sort();
}

async function columns(db: D1Database, table: string) {
  const result = await db
    .prepare('SELECT * FROM pragma_table_info(?)')
    .bind(table)
    .all<Column>();
  return result.results.map((column) => ({
    name: column.name,
    type: column.type.toLowerCase(),
    notnull: column.notnull,
    default:
      column.dflt_value?.replace(/^false$/i, '0').replace(/^true$/i, '1') ??
      null,
    pk: column.pk,
  }));
}

async function foreignKeys(db: D1Database, table: string) {
  const result = await db
    .prepare('SELECT * FROM pragma_foreign_key_list(?)')
    .bind(table)
    .all<ForeignKey>();
  return result.results
    .map(({ table, from, to, on_update, on_delete }) => ({
      table,
      from,
      to,
      on_update,
      on_delete,
    }))
    .sort((a, b) => a.from.localeCompare(b.from));
}

async function indexes(db: D1Database, table: string) {
  const result = await db
    .prepare('SELECT * FROM pragma_index_list(?)')
    .bind(table)
    .all<Index>();
  const definitions = [];
  for (const index of result.results.filter((index) => index.origin !== 'pk')) {
    const fields = await db
      .prepare('SELECT * FROM pragma_index_xinfo(?)')
      .bind(index.name)
      .all<IndexColumn>();
    definitions.push({
      // UNIQUE columns are named indexes in Drizzle and autoindexes in SQLite.
      name:
        index.name.startsWith('idx_') || index.name.startsWith('uq_')
          ? index.name
          : null,
      unique: index.unique,
      columns: fields.results
        .filter((field) => field.key)
        .map(({ name, desc, coll }) => ({ name, desc, coll })),
    });
  }
  return definitions.sort((a, b) =>
    JSON.stringify(a).localeCompare(JSON.stringify(b)),
  );
}

describe('migraciones equivalentes a database.sql + S-7', () => {
  it('crea exactamente las 15 tablas de aplicación', async () => {
    const result = await env.DB.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table'",
    ).all<{ name: string }>();
    expect(
      result.results
        .map(({ name }) => name)
        .filter(
          (name) =>
            !name.startsWith('_') &&
            !name.startsWith('sqlite_') &&
            name !== 'd1_migrations',
        )
        .sort(),
    ).toEqual(tables);
  });

  it.each(tables)(
    '%s conserva columnas, defaults, CHECK, índices y FKs',
    async (table) => {
      expect(await columns(env.DB, table)).toEqual(
        await columns(env.REFERENCE_DB, table),
      );
      expect(await foreignKeys(env.DB, table)).toEqual(
        await foreignKeys(env.REFERENCE_DB, table),
      );
      expect(await indexes(env.DB, table)).toEqual(
        await indexes(env.REFERENCE_DB, table),
      );
      const definition =
        'SELECT sql FROM sqlite_master WHERE type = ? AND name = ?';
      const actual = await env.DB.prepare(definition)
        .bind('table', table)
        .first<string>('sql');
      const reference = await env.REFERENCE_DB.prepare(definition)
        .bind('table', table)
        .first<string>('sql');
      expect(checks(actual ?? '')).toEqual(checks(reference ?? ''));
    },
  );

  it('incluye categorías y ajustes mediante migración de datos, sin usuarios', async () => {
    const categories = await env.DB.prepare(
      'SELECT id, slug, name, sort_order FROM category ORDER BY sort_order',
    ).all();
    expect(categories.results).toEqual([
      { id: 'cat_noticia', slug: 'noticias', name: 'Noticia', sort_order: 1 },
      {
        id: 'cat_comunicado',
        slug: 'comunicados',
        name: 'Comunicado',
        sort_order: 2,
      },
      {
        id: 'cat_actualizacion',
        slug: 'actualizaciones',
        name: 'Actualización',
        sort_order: 3,
      },
    ]);
    expect(
      await env.DB.prepare('SELECT id FROM site_settings').all(),
    ).toMatchObject({ results: [{ id: 1 }] });
    expect(
      await env.DB.prepare('SELECT count(*) AS count FROM user').first('count'),
    ).toBe(0);
    await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
    expect(
      await env.DB.prepare('SELECT count(*) AS count FROM category').first(
        'count',
      ),
    ).toBe(3);
  });

  it('carga demo repetible sin usuarios ni sobrescribir ediciones', async () => {
    await executeSqlFile(env.DB, env.TEST_SEED_SQL);
    await env.DB.prepare('UPDATE post SET title = ? WHERE id = ?')
      .bind('Título editado', '019afae4-0000-7000-8000-000000000001')
      .run();
    await executeSqlFile(env.DB, env.TEST_SEED_SQL);
    expect(await env.DB.prepare('SELECT title FROM post').first('title')).toBe(
      'Título editado',
    );
    for (const query of [
      'SELECT count(*) AS count FROM post',
      'SELECT count(*) AS count FROM album',
      'SELECT count(*) AS count FROM social_link',
    ]) {
      expect(await env.DB.prepare(query).first('count')).toBe(1);
    }
    expect(
      await env.DB.prepare('SELECT count(*) AS count FROM user').first('count'),
    ).toBe(0);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM post'),
      env.DB.prepare('DELETE FROM album'),
      env.DB.prepare('DELETE FROM social_link'),
    ]);
  });
});

const invalidChecks = [
  ['email_verified', 'UPDATE user SET email_verified = 2'],
  ['role', "UPDATE user SET role = 'owner'"],
  ['banned', 'UPDATE user SET banned = -1'],
  ['two_factor_enabled', 'UPDATE user SET two_factor_enabled = 2'],
  ['must_change_password', 'UPDATE user SET must_change_password = 2'],
  ['mime_type', "UPDATE media SET mime_type = 'image/svg+xml'"],
  ['size_bytes', 'UPDATE media SET size_bytes = 0'],
  ['width', 'UPDATE media SET width = 0'],
  ['height', 'UPDATE media SET height = -1'],
  ['post.status', "UPDATE post SET status = 'pending'"],
  ['is_featured', 'UPDATE post SET is_featured = 2'],
  [
    'post.published_at',
    "UPDATE post SET status = 'published', published_at = NULL",
  ],
  ['album.status', "UPDATE album SET status = 'pending'"],
  [
    'album.published_at',
    "UPDATE album SET status = 'published', published_at = NULL",
  ],
  ['platform', "UPDATE social_link SET platform = 'unknown'"],
  ['url', "UPDATE social_link SET url = 'http://example.invalid'"],
  ['is_visible', 'UPDATE social_link SET is_visible = 2'],
  ['site_settings.id', 'UPDATE site_settings SET id = 2'],
  ['action', "UPDATE audit_log SET action = 'unknown'"],
  ['entity_type', "UPDATE audit_log SET entity_type = 'unknown'"],
];

async function fixtures() {
  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO user (id, name, email) VALUES ('u', 'Prueba', 'Prueba@example.invalid')",
    ),
    env.DB.prepare(
      "INSERT INTO media (id, r2_key, thumb_r2_key, mime_type, size_bytes, width, height, uploaded_by) VALUES ('m', 'original', 'thumb', 'image/webp', 1, 1, 1, 'u')",
    ),
    env.DB.prepare(
      "INSERT INTO post (id, slug, title, category_id, cover_media_id, author_id, updated_by) VALUES ('p', 'prueba', 'Prueba', 'cat_noticia', 'm', 'u', 'u')",
    ),
    env.DB.prepare(
      "INSERT INTO album (id, slug, title, cover_media_id, created_by, updated_by) VALUES ('a', 'prueba', 'Prueba', 'm', 'u', 'u')",
    ),
    env.DB.prepare(
      "INSERT INTO album_photo (album_id, media_id) VALUES ('a', 'm')",
    ),
    env.DB.prepare(
      "INSERT INTO post_slug_redirect (old_slug, post_id) VALUES ('anterior', 'p')",
    ),
    env.DB.prepare(
      "INSERT INTO social_link (id, platform, url) VALUES ('s', 'website', 'https://example.invalid')",
    ),
    env.DB.prepare(
      "INSERT INTO audit_log (id, user_id, user_email, action, entity_type) VALUES ('log', 'u', 'Prueba@example.invalid', 'create', 'post')",
    ),
    env.DB.prepare(
      "INSERT INTO session (id, user_id, token, expires_at, impersonated_by) VALUES ('session', 'u', 'token', 1000, 'u')",
    ),
    env.DB.prepare(
      "INSERT INTO account (id, user_id, account_id, provider_id) VALUES ('account', 'u', 'u', 'credential')",
    ),
    env.DB.prepare(
      "INSERT INTO two_factor (id, user_id, secret, backup_codes) VALUES ('2fa', 'u', 'test-only', '[]')",
    ),
    env.DB.prepare(
      "INSERT INTO rate_limit (id, key, count, last_request) VALUES ('limit', 'ip', 1, 1000)",
    ),
    env.DB.prepare(
      "UPDATE site_settings SET hero_media_id = 'm', about_media_id = 'm', default_og_media_id = 'm', updated_by = 'u'",
    ),
  ]);
}

// The installed pool shares storage between tests. Explicit cleanup preserves the
// migration seed while making every constraint probe independent.
async function cleanup() {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM post'),
    env.DB.prepare('DELETE FROM album'),
    env.DB.prepare('DELETE FROM media'),
    env.DB.prepare('DELETE FROM social_link'),
    env.DB.prepare('DELETE FROM audit_log'),
    env.DB.prepare('DELETE FROM user'),
    env.DB.prepare('DELETE FROM rate_limit'),
  ]);
}

describe('restricciones ejecutadas en D1', () => {
  beforeEach(async () => {
    await cleanup();
    await fixtures();
  });

  it.each(invalidChecks)('rechaza CHECK %s', async (_name, query) => {
    await expect(env.DB.prepare(query!).run()).rejects.toThrow(
      /CHECK constraint failed/,
    );
  });

  it.each(tables)('rechaza referencias inexistentes en %s', async (table) => {
    for (const fk of await foreignKeys(env.DB, table)) {
      // Identifiers come only from our fixed schema; values remain parameterized.
      await expect(
        env.DB.prepare(`UPDATE "${table}" SET "${fk.from}" = ?`)
          .bind('missing-parent')
          .run(),
      ).rejects.toThrow(/FOREIGN KEY constraint failed/);
    }
  });

  it('aplica RESTRICT, CASCADE y SET NULL sin perder la bitácora', async () => {
    await expect(
      env.DB.prepare("DELETE FROM category WHERE id = 'cat_noticia'").run(),
    ).rejects.toThrow(/FOREIGN KEY constraint failed/);
    await env.DB.prepare("DELETE FROM user WHERE id = 'u'").run();
    for (const table of ['session', 'account', 'two_factor']) {
      expect(
        await env.DB.prepare(`SELECT count(*) AS count FROM "${table}"`).first(
          'count',
        ),
      ).toBe(0);
    }
    expect(
      await env.DB.prepare('SELECT author_id, updated_by FROM post').first(),
    ).toEqual({ author_id: null, updated_by: null });
    expect(
      await env.DB.prepare('SELECT uploaded_by FROM media').first(
        'uploaded_by',
      ),
    ).toBeNull();
    expect(
      await env.DB.prepare('SELECT user_id, user_email FROM audit_log').first(),
    ).toEqual({ user_id: null, user_email: 'Prueba@example.invalid' });
    await env.DB.prepare("DELETE FROM media WHERE id = 'm'").run();
    expect(
      await env.DB.prepare('SELECT cover_media_id FROM post').first(
        'cover_media_id',
      ),
    ).toBeNull();
    expect(
      await env.DB.prepare('SELECT cover_media_id FROM album').first(
        'cover_media_id',
      ),
    ).toBeNull();
    expect(
      await env.DB.prepare(
        'SELECT hero_media_id, about_media_id, default_og_media_id FROM site_settings',
      ).first(),
    ).toEqual({
      hero_media_id: null,
      about_media_id: null,
      default_og_media_id: null,
    });
    expect(
      await env.DB.prepare('SELECT count(*) AS count FROM album_photo').first(
        'count',
      ),
    ).toBe(0);
    await env.DB.prepare("DELETE FROM post WHERE id = 'p'").run();
    expect(
      await env.DB.prepare(
        'SELECT count(*) AS count FROM post_slug_redirect',
      ).first('count'),
    ).toBe(0);
  });

  it('valida unicidad de correo sin distinguir mayúsculas y claves compuestas', async () => {
    await expect(
      env.DB.prepare(
        "INSERT INTO user (id, name, email) VALUES ('other', 'Otro', 'prueba@EXAMPLE.invalid')",
      ).run(),
    ).rejects.toThrow(/UNIQUE constraint failed/);
    await expect(
      env.DB.prepare(
        "INSERT INTO account (id, user_id, account_id, provider_id) VALUES ('other', 'u', 'u', 'credential')",
      ).run(),
    ).rejects.toThrow(/UNIQUE constraint failed/);
    await expect(
      env.DB.prepare(
        "INSERT INTO album_photo (album_id, media_id) VALUES ('a', 'm')",
      ).run(),
    ).rejects.toThrow(/UNIQUE constraint failed/);
  });

  it('createDb convierte fechas a milisegundos y actualiza updated_at', async () => {
    const db = createDb(env.DB);
    const instant = new Date(1_700_000_000_123);
    await db
      .update(post)
      .set({
        publishedAt: instant,
        status: 'published',
        updatedAt: new Date(0),
      })
      .where(eq(post.id, 'p'));
    expect(
      await env.DB.prepare(
        "SELECT published_at FROM post WHERE id = 'p'",
      ).first('published_at'),
    ).toBe(instant.getTime());
    const result = await db.select().from(post).where(eq(post.id, 'p')).get();
    expect(result?.publishedAt).toEqual(instant);
    await db
      .update(post)
      .set({ title: 'Nuevo título' })
      .where(eq(post.id, 'p'));
    const updated = await db.select().from(post).where(eq(post.id, 'p')).get();
    expect(updated?.updatedAt.getTime()).toBeGreaterThan(0);
    const account = await db.select().from(user).where(eq(user.id, 'u')).get();
    expect(account?.mustChangePassword).toBe(false);
    expect(account?.createdAt).toBeInstanceOf(Date);
  });
});
