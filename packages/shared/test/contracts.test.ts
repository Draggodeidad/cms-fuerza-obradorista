import { readFileSync } from 'node:fs';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import type { AuthUser } from '@fo/shared/auth';
import {
  isoDate,
  isoDateSchema,
  type MediaItem,
  type UserSummary,
} from '@fo/shared/dto';
import {
  albumStatuses,
  albumStatusSchema,
  auditActions,
  auditActionSchema,
  auditEntityTypes,
  auditEntityTypeSchema,
  embedProviders,
  embedProviderSchema,
  postStatuses,
  postStatusSchema,
  roles,
  roleSchema,
  socialPlatforms,
  socialPlatformSchema,
} from '@fo/shared/enums';
import {
  createErrorEnvelope,
  errorCodes,
  errorCodeSchema,
  errorEnvelopeSchema,
  ERROR_MESSAGES,
  ERROR_STATUS,
  type ErrorCode,
  type ErrorEnvelope,
} from '@fo/shared/errors';
import { uuidSchema, uuidv7 } from '@fo/shared/ids';
import {
  DEFAULT_PAGE_SIZE,
  LOGIN_RATE_LIMIT_ATTEMPTS,
  LOGIN_RATE_LIMIT_WINDOW_SECONDS,
  MAX_PAGE_SIZE,
  MAX_UPLOAD_BYTES,
  MIN_PASSWORD_LENGTH,
} from '@fo/shared/limits';
import {
  allowedImageMimeTypes,
  imageMimeTypeSchema,
  mediaUrl,
} from '@fo/shared/media';
import {
  paginatedResponseSchema,
  paginationQuerySchema,
  type PaginatedResponse,
} from '@fo/shared/pagination';
import { slugify } from '@fo/shared/slug';

describe('error contract', () => {
  it('exports every spec code with its exact HTTP status and a public Spanish message', () => {
    const expected = {
      VALIDATION_ERROR: 400,
      PUBLISH_REQUIREMENTS: 400,
      UNAUTHENTICATED: 401,
      FORBIDDEN: 403,
      TWO_FACTOR_REQUIRED: 403,
      PASSWORD_CHANGE_REQUIRED: 403,
      SELF_ACTION_FORBIDDEN: 403,
      NOT_FOUND: 404,
      CONFLICT: 409,
      SLUG_TAKEN: 409,
      EDIT_CONFLICT: 409,
      INVALID_TRANSITION: 409,
      MEDIA_IN_USE: 409,
      LAST_ADMIN: 409,
      PAYLOAD_TOO_LARGE: 413,
      UNSUPPORTED_MEDIA_TYPE: 415,
      RATE_LIMITED: 429,
      INTERNAL_ERROR: 500,
    };
    expect(ERROR_STATUS).toEqual(expected);
    expect([...errorCodes].sort()).toEqual(Object.keys(expected).sort());
    expect(Object.keys(ERROR_MESSAGES).sort()).toEqual(
      Object.keys(expected).sort(),
    );
    for (const code of errorCodes) {
      const envelope = createErrorEnvelope(code);
      expect(errorCodeSchema.parse(code)).toBe(code);
      expect(errorEnvelopeSchema.parse(envelope)).toEqual(envelope);
      expect(envelope.error.message.length).toBeGreaterThan(10);
      expect(envelope.error).not.toHaveProperty('details');
    }
    expect(createErrorEnvelope('UNAUTHENTICATED').error.message).toBe(
      'Inicia sesión para continuar.',
    );
    expect(createErrorEnvelope('INTERNAL_ERROR').error.message).toBe(
      'Ocurrió un error. Inténtalo de nuevo más tarde.',
    );
    expect(errorCodeSchema.safeParse('UNKNOWN').success).toBe(false);
  });

  it('preserves supplied public details and an explicit user-facing message', () => {
    const details = { fields: ['title'] };
    const envelope = createErrorEnvelope('VALIDATION_ERROR', {
      message: 'Escribe el título.',
      details,
    });
    expect(envelope).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Escribe el título.',
        details,
      },
    });
    expectTypeOf(envelope).toEqualTypeOf<ErrorEnvelope<typeof details>>();
    expectTypeOf<ErrorCode>().toEqualTypeOf<keyof typeof ERROR_STATUS>();
    expect(
      createErrorEnvelope('MEDIA_IN_USE', { details: [] }).error.details,
    ).toEqual([]);
    expect(
      createErrorEnvelope('CONFLICT', { details: null }).error.details,
    ).toBeNull();
  });
});

describe('pagination', () => {
  it('defaults absent fields and coerces query strings', () => {
    expect(paginationQuerySchema.parse({})).toEqual({ page: 1, pageSize: 20 });
    expect(paginationQuerySchema.parse({ page: '2', pageSize: '50' })).toEqual({
      page: 2,
      pageSize: 50,
    });
    expect(paginationQuerySchema.parse({ page: 3, pageSize: 1 })).toEqual({
      page: 3,
      pageSize: 1,
    });
  });

  it.each([
    0,
    -1,
    1.5,
    'bad',
    '',
    ' ',
    null,
    true,
    false,
    [],
    ['2'],
    {},
    Infinity,
    NaN,
    Number.MAX_SAFE_INTEGER + 1,
  ])('rejects invalid query integers: %j', (value) => {
    expect(paginationQuerySchema.safeParse({ page: value }).success).toBe(
      false,
    );
    expect(paginationQuerySchema.safeParse({ pageSize: value }).success).toBe(
      false,
    );
  });

  it('rejects oversized pages instead of silently clamping them', () => {
    expect(paginationQuerySchema.safeParse({ pageSize: '51' }).success).toBe(
      false,
    );
    expect(paginationQuerySchema.parse({ page: '51' }).page).toBe(51);
  });

  it('validates generic items and numeric response metadata without query defaults', () => {
    const schema = paginatedResponseSchema(z.object({ title: z.string() }));
    const result = schema.parse({
      items: [{ title: 'Asamblea' }],
      page: 2,
      pageSize: 20,
      total: 21,
    });
    expectTypeOf(result).toEqualTypeOf<PaginatedResponse<{ title: string }>>();
    expect(
      schema.parse({ items: [], page: 5, pageSize: 20, total: 0 }).items,
    ).toEqual([]);
    for (const patch of [
      { items: [{ title: 1 }] },
      { page: '1' },
      { page: 0 },
      { pageSize: 51 },
      { total: -1 },
      { total: 1.5 },
      { total: '21' },
      { page: undefined },
    ]) {
      expect(schema.safeParse({ ...result, ...patch }).success).toBe(false);
    }
  });
});

describe('database CHECK parity', () => {
  const sql = readFileSync(
    new URL('../../../database.sql', import.meta.url),
    'utf8',
  );
  // Literal copies of the SQL CHECK lists; do not derive expectations from exports.
  const checks = [
    {
      table: 'user',
      column: 'role',
      values: ['admin', 'editor'],
      actual: roles,
      schema: roleSchema,
    },
    {
      table: 'post',
      column: 'status',
      values: ['draft', 'published', 'archived'],
      actual: postStatuses,
      schema: postStatusSchema,
    },
    {
      table: 'album',
      column: 'status',
      values: ['draft', 'published', 'archived'],
      actual: albumStatuses,
      schema: albumStatusSchema,
    },
    {
      table: 'social_link',
      column: 'platform',
      values: [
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
      ],
      actual: socialPlatforms,
      schema: socialPlatformSchema,
    },
    {
      table: 'audit_log',
      column: 'action',
      values: [
        'create',
        'update',
        'delete',
        'publish',
        'unpublish',
        'archive',
        'login',
        'login_failed',
        'logout',
        'role_change',
        'ban',
        'unban',
      ],
      actual: auditActions,
      schema: auditActionSchema,
    },
    {
      table: 'audit_log',
      column: 'entity_type',
      values: [
        'post',
        'album',
        'album_photo',
        'media',
        'social_link',
        'site_settings',
        'category',
        'user',
        'session',
      ],
      actual: auditEntityTypes,
      schema: auditEntityTypeSchema,
    },
    {
      table: 'media',
      column: 'mime_type',
      values: ['image/webp', 'image/jpeg', 'image/png', 'image/avif'],
      actual: allowedImageMimeTypes,
      schema: imageMimeTypeSchema,
    },
  ];

  it.each(checks)(
    '$table.$column matches the literal CHECK and Zod enum',
    ({ table, column, values, actual, schema }) => {
      const tableSql = sql.match(
        new RegExp(`CREATE TABLE ${table} \\(([\\s\\S]*?)\\n\\);`),
      )?.[1];
      expect(tableSql).toBeDefined();
      const list = tableSql?.match(
        new RegExp(`CHECK \\(${column} IN \\(([\\s\\S]*?)\\)\\)`),
      )?.[1];
      expect(list).toBeDefined();
      const sqlValues = [...(list ?? '').matchAll(/'([^']+)'/g)].map(
        (match) => match[1],
      );
      expect(sqlValues).toEqual(values);
      expect(actual).toEqual(values);
      expect(schema.options).toEqual(values);
      for (const value of values) expect(schema.parse(value)).toBe(value);
      expect(schema.safeParse('unknown').success).toBe(false);
    },
  );

  it('limits embeds to the five providers in the spec', () => {
    expect(embedProviders).toEqual([
      'youtube',
      'x',
      'facebook',
      'instagram',
      'tiktok',
    ]);
    for (const provider of embedProviders)
      expect(embedProviderSchema.parse(provider)).toBe(provider);
    expect(embedProviderSchema.safeParse('website').success).toBe(false);
    expect(auditActionSchema.safeParse('restore').success).toBe(false);
    expect(auditActionSchema.safeParse('password_reset').success).toBe(false);
  });
});

describe('identifiers and slugs', () => {
  it('generates unique, time-ordered UUID v7 identifiers', () => {
    const ids = Array.from({ length: 100 }, () => uuidv7());
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([...ids].sort());
    for (const id of ids) expect(uuidSchema.parse(id)).toBe(id);
    expect(
      uuidSchema.safeParse('00000000-0000-4000-8000-000000000000').success,
    ).toBe(false);
    expect(uuidSchema.safeParse('better-auth-id').success).toBe(false);
  });

  it.each([
    ['Asamblea en Tabasco', 'asamblea-en-tabasco'],
    ['ÁÉÍÓÚ ü', 'aeiou-u'],
    ['Mañana: ¡Niñez y acción!', 'manana-ninez-y-accion'],
    ['  Espacios  dobles\t y\n saltos  ', 'espacios-dobles-y-saltos'],
    ['¿Qué / pasó? #2026', 'que-paso-2026'],
    ['cafe\u0301', 'cafe'],
    ['--Uno---dos--', 'uno-dos'],
    ['', ''],
    ['   ', ''],
    ['¡¿!?', ''],
  ])('slugifies %j into %j', (input, output) => {
    expect(slugify(input)).toBe(output);
  });
});

describe('media and limits', () => {
  it('builds URLs from an explicit serving root and full R2 key', () => {
    expect(mediaUrl('media/sample.webp', 'https://portal.example')).toBe(
      'https://portal.example/media/sample.webp',
    );
    expect(mediaUrl('/media/sample.webp', 'https://cdn.example///')).toBe(
      'https://cdn.example/media/sample.webp',
    );
    expect(mediaUrl('media/sample_thumb.webp', '/')).toBe(
      '/media/sample_thumb.webp',
    );
    expect(mediaUrl('media/sample.webp', '')).toBe('/media/sample.webp');
    expect(
      mediaUrl('media/mi foto#1?.png', 'https://cdn.example/assets/'),
    ).toBe('https://cdn.example/assets/media/mi%20foto%231%3F.png');
    expect(mediaUrl('media/100%.png', '')).toBe('/media/100%25.png');
  });

  it.each([
    'image/svg+xml',
    'image/gif',
    'text/html',
    'image/jpg',
    'IMAGE/PNG',
  ])('rejects non-allowlisted MIME %s', (mime) => {
    expect(imageMimeTypeSchema.safeParse(mime).success).toBe(false);
  });

  it('exports S-11 limits with explicit units', () => {
    expect(MAX_UPLOAD_BYTES).toBe(5_242_880);
    expect(LOGIN_RATE_LIMIT_ATTEMPTS).toBe(5);
    expect(LOGIN_RATE_LIMIT_WINDOW_SECONDS).toBe(60);
    expect(MAX_PAGE_SIZE).toBe(50);
    expect(DEFAULT_PAGE_SIZE).toBe(20);
    expect(MIN_PASSWORD_LENGTH).toBe(12);
  });
});

describe('common DTOs and S-5 dates', () => {
  it('serializes Date and Unix milliseconds as UTC with three decimal places', () => {
    const date = new Date(1234);
    expect(isoDate(date)).toBe('1970-01-01T00:00:01.234Z');
    expect(isoDate(date.getTime())).toBe('1970-01-01T00:00:01.234Z');
    expect(isoDate(0)).toBe('1970-01-01T00:00:00.000Z');
    expect(() => isoDate(new Date(NaN))).toThrow();
    expect(() => isoDate(Infinity)).toThrow();
  });

  it.each([
    '1970-01-01T00:00:00Z',
    '1970-01-01T00:00:00.0000Z',
    '1970-01-01T00:00:00.000+00:00',
    '1970-01-01T00:00:00.000',
    '1970-02-30T00:00:00.000Z',
  ])('rejects noncanonical date %s', (input) => {
    expect(isoDateSchema.safeParse(input).success).toBe(false);
  });

  it('exports JSON DTOs with nullable metadata and both auth gates', () => {
    const user: UserSummary = {
      id: 'better-auth-id',
      email: 'editora@example.test',
      name: 'Editora',
      role: 'editor',
    };
    const actor: AuthUser = {
      ...user,
      twoFactorEnabled: false,
      mustChangePassword: true,
    };
    expectTypeOf<AuthUser['twoFactorEnabled']>().toEqualTypeOf<boolean>();
    expectTypeOf<AuthUser['mustChangePassword']>().toEqualTypeOf<boolean>();
    expectTypeOf<AuthUser['role']>().toEqualTypeOf<'admin' | 'editor'>();
    const media: MediaItem = {
      id: uuidv7(),
      r2Key: 'media/sample.webp',
      thumbR2Key: 'media/sample_thumb.webp',
      url: mediaUrl('media/sample.webp', ''),
      thumbUrl: mediaUrl('media/sample_thumb.webp', ''),
      originalName: null,
      mimeType: 'image/webp',
      sizeBytes: 100,
      width: 640,
      height: 480,
      altText: 'Asamblea',
      credit: null,
      uploadedBy: null,
      createdAt: isoDate(0),
      updatedAt: isoDate(0),
    };
    expect(JSON.parse(JSON.stringify({ actor, media }))).toEqual({
      actor,
      media,
    });
    expectTypeOf<MediaItem['mimeType']>().toEqualTypeOf<
      'image/webp' | 'image/jpeg' | 'image/png' | 'image/avif'
    >();
  });
});
