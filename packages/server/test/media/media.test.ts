import { env } from 'cloudflare:workers';
import { album, albumPhoto, auditLog, media, post, siteSettings } from '@fo/db';
import type { MediaItem } from '@fo/shared/dto';
import { MAX_UPLOAD_BYTES } from '@fo/shared/limits';
import { uuidv7 } from '@fo/shared/ids';
import type { PaginatedResponse } from '@fo/shared/pagination';
import type { MediaUsage } from '@fo/shared/schemas/media';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { inspectImage } from '../../src/modules/media/images';
import {
  asAdmin,
  asAdminWithout2FA,
  asAnon,
  asEditor,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia, testDeps } from '../helpers/db';
import { request } from '../helpers/request';
import { avif, file, formats, jpeg, png, uploadForm, webp } from './fixtures';

const base = '/api/admin/media';
let editor: AuthFixture;
let admin: AuthFixture;
let incompleteAdmin: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  turnstile = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  incompleteAdmin = await asAdminWithout2FA();
});
afterAll(() => turnstile.mockRestore());
const patch = (body: unknown): RequestInit => ({
  method: 'PATCH',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
async function upload(body = uploadForm(), actor = editor) {
  return actor.request(base, { method: 'POST', body });
}
async function uploaded() {
  const response = await upload();
  expect(response.status).toBe(201);
  return response.json() as Promise<MediaItem>;
}
async function errorCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({
    error: { code, message: expect.any(String) },
  });
}

describe('media permissions', () => {
  const endpoints = [
    ['GET', '', 200],
    ['POST', '', 201],
    ['GET', '/id', 200],
    ['PATCH', '/id', 200],
    ['GET', '/id/usage', 200],
    ['DELETE', '/id', 204],
  ] as const;
  for (const [method, suffix, success] of endpoints) {
    it(`${method} ${suffix || '/'} enforces anonymous/editor/admin and admin 2FA`, async () => {
      for (const [actor, expected] of [
        [asAnon(), 401],
        [editor, method === 'DELETE' ? 403 : success],
        [admin, success],
        [incompleteAdmin, 403],
      ] as const) {
        const row = await insertMedia();
        const path = base + suffix.replace('/id', `/${row.id}`);
        const init =
          method === 'POST'
            ? { method, body: uploadForm() }
            : method === 'PATCH'
              ? patch({ altText: 'Permisos' })
              : { method };
        const response = await actor.request(path, init);
        expect(response.status).toBe(expected);
        if (expected === 401)
          expect(await response.json()).toMatchObject({
            error: { code: 'UNAUTHENTICATED' },
          });
        if (actor === editor && method === 'DELETE')
          expect(await response.json()).toMatchObject({
            error: { code: 'FORBIDDEN' },
          });
        if (actor === incompleteAdmin)
          expect(await response.json()).toMatchObject({
            error: { code: 'TWO_FACTOR_REQUIRED' },
          });
      }
    });
  }
});

describe('media uploads and public delivery', () => {
  for (const format of formats) {
    it(`accepts ${format.mime}, detects dimensions, generates independent immutable keys and serves both objects`, async () => {
      const body = uploadForm(
        file(format.bytes(), format.mime),
        file(jpeg(100, 80), 'image/jpeg', 'thumb.fake'),
      );
      body.set('altText', 'Participantes en la asamblea');
      body.set('credit', 'Equipo local');
      const response = await upload(body);
      expect(response.status).toBe(201);
      const item = (await response.json()) as MediaItem;
      expect(item).toMatchObject({
        width: 640,
        height: 480,
        mimeType: format.mime,
        sizeBytes: format.bytes().length,
        originalName: '../../hostile.svg',
        altText: 'Participantes en la asamblea',
        credit: 'Equipo local',
        uploadedBy: editor.user?.id,
      });
      expect(item.id).toMatch(
        /^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/,
      );
      expect(item.r2Key).toMatch(
        new RegExp(`^media/\\d{4}/\\d{2}/${item.id}\\.${format.ext}$`),
      );
      expect(item.thumbR2Key).toBe(
        item.r2Key.replace(`.${format.ext}`, '_thumb.jpg'),
      );
      expect(item.createdAt).toMatch(/\.\d{3}Z$/);
      expect(item.updatedAt).toBe(item.createdAt);
      expect(item.url).toBe(`${env.MEDIA_BASE_URL}/${item.r2Key}`);
      for (const [key, mime, expectedBytes] of [
        [item.r2Key, format.mime, format.bytes()],
        [item.thumbR2Key, 'image/jpeg', jpeg(100, 80)],
      ] as const) {
        for (const actor of [asAnon(), editor, admin]) {
          const delivered = await actor.request(`/${key}`);
          expect(delivered.status).toBe(200);
          expect(delivered.headers.get('Content-Type')).toBe(mime);
          expect(delivered.headers.get('Cache-Control')).toBe(
            'public, max-age=31536000, immutable',
          );
          expect(delivered.headers.get('ETag')).toBe(
            (await env.MEDIA.head(key))?.httpEtag,
          );
          expect(new Uint8Array(await delivered.arrayBuffer())).toEqual(
            expectedBytes,
          );
        }
      }
      const audits = await testDeps()
        .db.select()
        .from(auditLog)
        .where(eq(auditLog.entityId, item.id));
      expect(audits).toMatchObject([
        {
          action: 'create',
          entityType: 'media',
          userId: editor.user?.id,
          userEmail: editor.email,
        },
      ]);
    });
  }

  it('detects all WebP header variants and compatible AVIF brands', async () => {
    for (const kind of ['VP8X', 'VP8L', 'VP8 '] as const) {
      expect(await inspectImage(file(webp(kind), 'image/webp'))).toMatchObject({
        dimensions: { width: 640, height: 480 },
      });
    }
    expect(await inspectImage(file(avif(true), 'image/avif'))).toMatchObject({
      dimensions: { width: 640, height: 480 },
    });
  });

  it('rejects invalid segment/box/chunk lengths, misplaced ispe and zero dimensions', async () => {
    const badPng = png();
    new DataView(badPng.buffer).setUint32(8, 12);
    const badJpegSegment = jpeg();
    new DataView(badJpegSegment.buffer).setUint16(4, 0xffff);
    const badJpegFrame = jpeg();
    badJpegFrame[17] = 2; // SOF length still only has one component.
    const badRiff = webp();
    new DataView(badRiff.buffer).setUint32(4, 100, true);
    const badChunk = webp('VP8L');
    new DataView(badChunk.buffer).setUint32(16, 4, true);
    const badBox = avif();
    new DataView(badBox.buffer).setUint32(40, 100);
    const outsideMeta = new Uint8Array(40);
    outsideMeta.set(avif().subarray(0, 20));
    outsideMeta.set(avif().subarray(48), 20); // Valid ispe, wrong location.
    const cases = [
      file(badPng),
      file(png().slice(0, 32)),
      file(png(0, 480)),
      file(badJpegSegment, 'image/jpeg'),
      file(badJpegFrame, 'image/jpeg'),
      file(jpeg(640, 0), 'image/jpeg'),
      file(jpeg().slice(0, 20), 'image/jpeg'),
      file(badRiff, 'image/webp'),
      file(badChunk, 'image/webp'),
      file(webp('VP8L').slice(0, 24), 'image/webp'),
      file(webp('VP8 ', 0), 'image/webp'),
      file(badBox, 'image/avif'),
      file(outsideMeta, 'image/avif'),
      file(avif(false, 640, 0), 'image/avif'),
    ];
    for (const image of cases) {
      await expect(inspectImage(image)).rejects.toMatchObject({
        code: 'UNSUPPORTED_MEDIA_TYPE',
      });
    }
    // A progressive SOF after a complete APP segment remains supported.
    const progressive = jpeg();
    progressive[9] = 0xc2;
    expect(await inspectImage(file(progressive, 'image/jpeg'))).toMatchObject({
      dimensions: { width: 640, height: 480 },
    });
  });

  it('ignores client dimensions and validates their optional input syntax', async () => {
    const body = uploadForm();
    body.set('width', '1920');
    body.set('height', '1080');
    const response = await upload(body);
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      width: 640,
      height: 480,
      altText: '',
      credit: null,
    });
    for (const invalid of ['0', '-1', '1.5', 'x']) {
      const invalidBody = uploadForm();
      invalidBody.set('width', invalid);
      await errorCode(await upload(invalidBody), 400, 'VALIDATION_ERROR');
    }
  });

  for (const part of ['image', 'thumbnail']) {
    for (const [name, bytes, mime] of [
      ['JPEG3', new Uint8Array([255, 216, 255]), 'image/jpeg'],
      ['PNG24', png().slice(0, 24), 'image/png'],
      ['WebP20', webp().slice(0, 20), 'image/webp'],
      ['AVIF-ftyp', avif().slice(0, 20), 'image/avif'],
      [
        'JPEG-SVG',
        new Uint8Array([255, 216, 255, ...new TextEncoder().encode('<svg/>')]),
        'image/jpeg',
      ],
    ] as const) {
      it(`rejects ${name} in ${part} even with client dimensions, without writing`, async () => {
        const keys = (await env.MEDIA.list()).objects.map(
          (object) => object.key,
        );
        const rows = await testDeps().db.select().from(media);
        for (const withDimensions of [false, true]) {
          const body = uploadForm();
          body.set(part, file(bytes, mime));
          if (withDimensions) {
            body.set('width', '1');
            body.set('height', '1');
          }
          await errorCode(await upload(body), 415, 'UNSUPPORTED_MEDIA_TYPE');
        }
        expect(
          (await env.MEDIA.list()).objects.map((object) => object.key),
        ).toEqual(keys);
        expect(await testDeps().db.select().from(media)).toEqual(rows);
      });
    }

    it(`rejects unsupported and mismatched bytes/MIME in ${part} before writing R2`, async () => {
      const before = (await env.MEDIA.list()).objects.map((o) => o.key);
      const invalid = [
        file(
          new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"/>'),
          'image/svg+xml',
        ),
        file(png(), 'text/plain'),
        file(png(), 'image/jpeg'),
        file(jpeg(), 'image/webp'),
        file(new TextEncoder().encode('<svg/>'), 'image/png'),
        file(new Uint8Array(), 'image/png'),
        file(new TextEncoder().encode('RIFFxxxxWAVEVP8X'), 'image/webp'),
        file(new TextEncoder().encode('0000ftypheic0000avif'), 'image/avif'),
      ];
      for (const image of invalid) {
        const body = uploadForm();
        body.set(part, image);
        await errorCode(await upload(body), 415, 'UNSUPPORTED_MEDIA_TYPE');
      }
      expect((await env.MEDIA.list()).objects.map((o) => o.key)).toEqual(
        before,
      );
    });

    it(`rejects ${part} > 5 MiB with 413`, async () => {
      const bytes = new Uint8Array(MAX_UPLOAD_BYTES + 1);
      bytes.set(png());
      const body = uploadForm();
      body.set(part, file(bytes));
      await errorCode(await upload(body), 413, 'PAYLOAD_TOO_LARGE');
    });
  }

  it('accepts exactly 5 MiB separately for both files', async () => {
    const bytes = new Uint8Array(MAX_UPLOAD_BYTES);
    bytes.set(png());
    const response = await upload(uploadForm(file(bytes), file(bytes)));
    expect(response.status).toBe(201);
    const item = (await response.json()) as MediaItem;
    expect(item.sizeBytes).toBe(MAX_UPLOAD_BYTES);
    expect((await env.MEDIA.head(item.thumbR2Key))?.size).toBe(
      MAX_UPLOAD_BYTES,
    );
  });

  it('bounds the entire multipart request including chunked bodies', async () => {
    const oversized = new Uint8Array(2 * MAX_UPLOAD_BYTES + 64 * 1024 + 1);
    const response = await editor.request(base, {
      method: 'POST',
      headers: { 'content-type': 'multipart/form-data; boundary=test' },
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(oversized);
          controller.close();
        },
      }),
    });
    await errorCode(response, 413, 'PAYLOAD_TOO_LARGE');
    const declared = await editor.request(base, {
      method: 'POST',
      headers: {
        'content-type': 'multipart/form-data; boundary=test',
        'content-length': String(oversized.length),
      },
      body: 'x',
    });
    await errorCode(declared, 413, 'PAYLOAD_TOO_LARGE');
  });

  it('rejects missing, repeated and unknown multipart fields', async () => {
    for (const mutation of [
      (body: FormData) => body.delete('thumbnail'),
      (body: FormData) => body.set('image', 'not a file'),
      (body: FormData) => body.append('image', file()),
      (body: FormData) => body.set('r2Key', 'client-chosen.png'),
    ]) {
      const body = uploadForm();
      mutation(body);
      await errorCode(await upload(body), 400, 'VALIDATION_ERROR');
    }
  });

  it('removes both R2 objects when the media insertion fails', async () => {
    const keysBefore = (await env.MEDIA.list()).objects.map(
      (object) => object.key,
    );
    await env.DB.exec(
      "CREATE TRIGGER media_test_fail_insert BEFORE INSERT ON media WHEN NEW.original_name = 'fail-db.png' BEGIN SELECT RAISE(ABORT, 'TEST_ONLY_failure'); END",
    );
    try {
      await errorCode(
        await upload(uploadForm(file(png(), 'image/png', 'fail-db.png'))),
        500,
        'INTERNAL_ERROR',
      );
      expect(
        (await env.MEDIA.list()).objects.map((object) => object.key),
      ).toEqual(keysBefore);
      expect(
        await testDeps()
          .db.select()
          .from(media)
          .where(eq(media.originalName, 'fail-db.png')),
      ).toEqual([]);
    } finally {
      await env.DB.exec('DROP TRIGGER media_test_fail_insert');
    }
  });

  it('compensates the media row and R2 objects when audit insertion fails', async () => {
    const keysBefore = (await env.MEDIA.list()).objects.map(
      (object) => object.key,
    );
    await env.DB.exec(
      "CREATE TRIGGER media_test_fail_audit BEFORE INSERT ON audit_log WHEN NEW.entity_type = 'media' AND NEW.action = 'create' BEGIN SELECT RAISE(ABORT, 'TEST_ONLY_failure'); END",
    );
    try {
      await errorCode(
        await upload(uploadForm(file(png(), 'image/png', 'fail-audit.png'))),
        500,
        'INTERNAL_ERROR',
      );
      expect(
        (await env.MEDIA.list()).objects.map((object) => object.key),
      ).toEqual(keysBefore);
      expect(
        await testDeps()
          .db.select()
          .from(media)
          .where(eq(media.originalName, 'fail-audit.png')),
      ).toEqual([]);
    } finally {
      await env.DB.exec('DROP TRIGGER media_test_fail_audit');
    }
  });

  it('returns the error envelope for missing public objects', async () => {
    await errorCode(
      await request(`/media/no-such/${uuidv7()}.webp`),
      404,
      'NOT_FOUND',
    );
  });
});

describe('media library and metadata', () => {
  it('paginates and searches by filename, alternative text and credit literally', async () => {
    const token = `library-${uuidv7()}`;
    const rows = [];
    for (let i = 0; i < 3; i++)
      rows.push(
        await insertMedia({
          originalName: i === 0 ? `${token}.webp` : null,
          altText: i === 1 ? token : '',
          credit: i === 2 ? token : null,
          createdAt: new Date(1000 + i),
        }),
      );
    const response = await editor.request(
      `${base}?q=${token}&page=1&pageSize=2`,
    );
    expect(response.status).toBe(200);
    const page = (await response.json()) as PaginatedResponse<MediaItem>;
    expect(page).toMatchObject({ page: 1, pageSize: 2, total: 3 });
    expect(page.items.map((row) => row.id)).toEqual([rows[2]!.id, rows[1]!.id]);
    const next = await admin.request(`${base}?q=${token}&page=2&pageSize=2`);
    expect(
      ((await next.json()) as PaginatedResponse<MediaItem>).items.map(
        (row) => row.id,
      ),
    ).toEqual([rows[0]!.id]);
    const empty = await editor.request(`${base}?q=${token}&page=3&pageSize=2`);
    expect(await empty.json()).toMatchObject({ items: [], total: 3 });
    const literal = `${token}%_'`;
    const exact = await insertMedia({ altText: literal });
    const literalResponse = await editor.request(
      `${base}?q=${encodeURIComponent(literal)}`,
    );
    expect(await literalResponse.json()).toMatchObject({
      total: 1,
      page: 1,
      pageSize: 20,
      items: [{ id: exact.id }],
    });
    for (const query of [
      'page=0',
      'pageSize=51',
      'pageSize=1.5',
      `q=${'x'.repeat(201)}`,
    ]) {
      await errorCode(
        await editor.request(`${base}?${query}`),
        400,
        'VALIDATION_ERROR',
      );
    }
  });

  it('reads and patches only altText/credit and audits the update', async () => {
    const item = await uploaded();
    const updated = await admin.request(
      `${base}/${item.id}`,
      patch({ altText: 'Plaza llena', credit: 'Comité' }),
    );
    expect(updated.status).toBe(200);
    expect(await updated.json()).toMatchObject({
      id: item.id,
      altText: 'Plaza llena',
      credit: 'Comité',
      r2Key: item.r2Key,
      staleContent: [],
    });
    const cleared = await editor.request(
      `${base}/${item.id}`,
      patch({ credit: null }),
    );
    expect(cleared.status).toBe(200);
    expect(await cleared.json()).toMatchObject({
      staleContent: [],
      credit: null,
    });
    const read = await editor.request(`${base}/${item.id}`);
    expect(await read.json()).toMatchObject({
      altText: 'Plaza llena',
      credit: null,
    });
    const audits = await testDeps()
      .db.select()
      .from(auditLog)
      .where(eq(auditLog.entityId, item.id));
    expect(audits.filter((row) => row.action === 'update')).toHaveLength(2);
    for (const invalid of [
      {},
      { r2Key: 'new.png' },
      { altText: null },
      { credit: 1 },
      { altText: 'x'.repeat(1001) },
    ]) {
      await errorCode(
        await editor.request(`${base}/${item.id}`, patch(invalid)),
        400,
        'VALIDATION_ERROR',
      );
    }
  });

  it('validates UUID params and returns 404 for missing IDs in every item endpoint', async () => {
    for (const [method, suffix] of [
      ['GET', ''],
      ['PATCH', ''],
      ['GET', '/usage'],
      ['DELETE', ''],
    ] as const) {
      for (const [id, status, code] of [
        ['invalid', 400, 'VALIDATION_ERROR'],
        [uuidv7(), 404, 'NOT_FOUND'],
      ] as const) {
        const init =
          method === 'PATCH' ? patch({ altText: 'Hola' }) : { method };
        await errorCode(
          await admin.request(`${base}/${id}${suffix}`, init),
          status,
          code,
        );
      }
    }
  });
});

describe('media usage and safe deletion', () => {
  for (const partial of [false, true]) {
    it(`retains the row and retries DELETE after ${partial ? 'partial' : 'total'} R2 failure`, async () => {
      const item = await uploaded();
      const remove = env.MEDIA.delete.bind(env.MEDIA);
      const deletion = vi
        .spyOn(env.MEDIA, 'delete')
        .mockImplementationOnce(async () => {
          if (partial) await remove(item.r2Key);
          throw new Error('TEST_ONLY_R2_failure');
        });
      try {
        await errorCode(
          await admin.request(`${base}/${item.id}`, { method: 'DELETE' }),
          500,
          'INTERNAL_ERROR',
        );
        expect(
          await testDeps().db.select().from(media).where(eq(media.id, item.id)),
        ).toHaveLength(1);
        expect(await env.MEDIA.head(item.thumbR2Key)).not.toBeNull();
        if (partial) expect(await env.MEDIA.head(item.r2Key)).toBeNull();
        else expect(await env.MEDIA.head(item.r2Key)).not.toBeNull();
        const audits = await testDeps()
          .db.select()
          .from(auditLog)
          .where(eq(auditLog.entityId, item.id));
        expect(audits.filter((row) => row.action === 'delete')).toHaveLength(0);
        const retry = await admin.request(`${base}/${item.id}`, {
          method: 'DELETE',
        });
        expect(retry.status).toBe(204);
        expect(await retry.text()).toBe('');
        expect(await env.MEDIA.head(item.r2Key)).toBeNull();
        expect(await env.MEDIA.head(item.thumbR2Key)).toBeNull();
        expect(
          await testDeps().db.select().from(media).where(eq(media.id, item.id)),
        ).toHaveLength(0);
        const after = await testDeps()
          .db.select()
          .from(auditLog)
          .where(eq(auditLog.entityId, item.id));
        expect(after.filter((row) => row.action === 'delete')).toHaveLength(1);
        expect(deletion).toHaveBeenCalledTimes(2);
        expect(deletion).toHaveBeenNthCalledWith(2, [
          item.r2Key,
          item.thumbR2Key,
        ]);
      } finally {
        deletion.mockRestore();
      }
    });
  }

  it('lists every reference, including archived content and both site texts; blocks each individual use', async () => {
    const item = await uploaded();
    const deps = testDeps();
    const postId = uuidv7();
    const albumId = uuidv7();
    const content = JSON.stringify({
      type: 'doc',
      content: [{ type: 'image', attrs: { mediaId: item.id } }],
    });
    await deps.db.insert(post).values({
      id: postId,
      slug: postId,
      title: 'Nota archivada',
      categoryId: 'cat_noticia',
      status: 'archived',
      coverMediaId: item.id,
      contentJson: content,
    });
    await deps.db.insert(album).values({
      id: albumId,
      slug: albumId,
      title: 'Álbum borrador',
      coverMediaId: item.id,
    });
    await deps.db.insert(albumPhoto).values({ albumId, mediaId: item.id });
    await deps.db
      .update(siteSettings)
      .set({
        heroMediaId: item.id,
        aboutMediaId: item.id,
        defaultOgMediaId: item.id,
        aboutContentJson: content,
        privacyContentJson: content,
      })
      .where(eq(siteSettings.id, 1));
    const response = await editor.request(`${base}/${item.id}/usage`);
    expect(response.status).toBe(200);
    const uses = (await response.json()) as MediaUsage[];
    expect(uses).toHaveLength(9);
    expect(uses.map((use) => use.type).sort()).toEqual(
      [
        'post_cover',
        'post_content',
        'album_photo',
        'album_cover',
        'settings_hero',
        'settings_about',
        'settings_og',
        'settings_about_content',
        'settings_privacy_content',
      ].sort(),
    );
    expect(uses).toContainEqual({
      type: 'post_cover',
      id: postId,
      title: 'Nota archivada',
    });
    const blocked = await admin.request(`${base}/${item.id}`, {
      method: 'DELETE',
    });
    expect(blocked.status).toBe(409);
    expect(await blocked.json()).toMatchObject({
      error: { code: 'MEDIA_IN_USE', details: uses },
    });
    expect(await env.MEDIA.head(item.r2Key)).not.toBeNull();
    expect(
      await deps.db.select().from(media).where(eq(media.id, item.id)),
    ).toHaveLength(1);

    const clear = [
      () =>
        deps.db
          .update(post)
          .set({ coverMediaId: null })
          .where(eq(post.id, postId)),
      () =>
        deps.db
          .update(post)
          .set({ contentJson: '{}' })
          .where(eq(post.id, postId)),
      () =>
        deps.db
          .update(album)
          .set({ coverMediaId: null })
          .where(eq(album.id, albumId)),
      () => deps.db.delete(albumPhoto).where(eq(albumPhoto.albumId, albumId)),
      () =>
        deps.db
          .update(siteSettings)
          .set({ heroMediaId: null })
          .where(eq(siteSettings.id, 1)),
      () =>
        deps.db
          .update(siteSettings)
          .set({ aboutMediaId: null })
          .where(eq(siteSettings.id, 1)),
      () =>
        deps.db
          .update(siteSettings)
          .set({ defaultOgMediaId: null })
          .where(eq(siteSettings.id, 1)),
      () =>
        deps.db
          .update(siteSettings)
          .set({ aboutContentJson: '{}' })
          .where(eq(siteSettings.id, 1)),
      () =>
        deps.db
          .update(siteSettings)
          .set({ privacyContentJson: '{}' })
          .where(eq(siteSettings.id, 1)),
    ];
    for (let i = 0; i < clear.length; i++) {
      // Keep blocking until even the final remaining reference has been cleared.
      await errorCode(
        await admin.request(`${base}/${item.id}`, { method: 'DELETE' }),
        409,
        'MEDIA_IN_USE',
      );
      await clear[i]!();
    }
    const empty = await admin.request(`${base}/${item.id}/usage`);
    expect(await empty.json()).toEqual([]);
    const deleted = await admin.request(`${base}/${item.id}`, {
      method: 'DELETE',
    });
    expect(deleted.status).toBe(204);
    expect(await deleted.text()).toBe('');
    expect(await env.MEDIA.head(item.r2Key)).toBeNull();
    expect(await env.MEDIA.head(item.thumbR2Key)).toBeNull();
    await errorCode(
      await editor.request(`${base}/${item.id}`),
      404,
      'NOT_FOUND',
    );
    await errorCode(await request(`/${item.r2Key}`), 404, 'NOT_FOUND');
    const audits = await deps.db
      .select()
      .from(auditLog)
      .where(eq(auditLog.entityId, item.id));
    expect(audits.filter((row) => row.action === 'delete')).toMatchObject([
      { entityType: 'media', userId: admin.user?.id, userEmail: admin.email },
    ]);
  });
});
