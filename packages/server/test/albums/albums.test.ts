import { album, albumPhoto, auditLog, media } from '@fo/db';
import { isoDate } from '@fo/shared/dto';
import { uuidv7, uuidSchema } from '@fo/shared/ids';
import type { PaginatedResponse } from '@fo/shared/pagination';
import type {
  AlbumDetail,
  AlbumSummary,
  AlbumTransition,
} from '@fo/shared/schemas/albums';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  asAnon,
  asEditor,
  asAdmin,
  asAdminWithout2FA,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia, testDeps } from '../helpers/db';
import * as repository from '../../src/modules/albums/repository';
import { getAlbumBySlug } from '../../src/modules/albums/public-service';
import { updateAlbum } from '../../src/modules/albums/service';

const deps = testDeps();
const base = '/api/admin/albums';
const anon = asAnon();
let editor: AuthFixture;
let admin: AuthFixture;
let unconfigured: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
const json = (method: string, body: unknown = {}): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
async function code(response: Response, status: number, error: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code: error } });
}
async function create(body: Record<string, unknown> = {}, actor = editor) {
  const response = await actor.request(base, json('POST', body));
  expect(response.status).toBe(201);
  return (await response.json()) as AlbumDetail;
}
async function change(
  id: string,
  method: string,
  suffix: string,
  body: unknown = {},
  actor = editor,
) {
  const response = await actor.request(
    `${base}/${id}${suffix}`,
    json(method, body),
  );
  expect(response.status).toBe(200);
  return (await response.json()) as AlbumDetail;
}
async function ready() {
  const row = await create({ title: 'Asamblea de la comunidad' });
  const photo = await insertMedia({ altText: 'Participantes en la asamblea' });
  const result = await change(row.id, 'POST', '/photos', {
    mediaIds: [photo.id],
  });
  return { row: result, photo };
}
async function entries(id: string) {
  return deps.db
    .select()
    .from(auditLog)
    .where(and(eq(auditLog.entityType, 'album'), eq(auditLog.entityId, id)));
}
beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  unconfigured = await asAdminWithout2FA();
}, 120_000);
afterAll(() => mock.mockRestore());

describe('albums permissions: every endpoint', () => {
  for (const role of [
    'anonymous',
    'editor',
    'admin',
    'adminWithout2FA',
  ] as const) {
    it(`${role}: all 13 endpoints`, async () => {
      const actor = {
        anonymous: anon,
        editor,
        admin,
        adminWithout2FA: unconfigured,
      }[role];
      const { row, photo } = await ready();
      const extra = await insertMedia({ altText: 'Segunda foto' });
      const path = `${base}/${row.id}`;
      const requests: [string, RequestInit | undefined, boolean][] = [
        [base, undefined, false],
        [base, json('POST', { title: 'Creado con permisos' }), false],
        [path, undefined, false],
        [
          path,
          json('PATCH', { title: 'Editado', updatedAt: row.updatedAt }),
          false,
        ],
        [`${path}/photos`, json('POST', { mediaIds: [extra.id] }), false],
        [
          `${path}/photos/order`,
          json('PATCH', { mediaIds: [extra.id, photo.id] }),
          false,
        ],
        [
          `${path}/photos/${photo.id}`,
          json('PATCH', { caption: 'Pie editado' }),
          false,
        ],
        [`${path}/publish`, json('POST'), false],
        [`${path}/unpublish`, json('POST'), false],
        [`${path}/archive`, json('POST'), false],
        [`${path}/restore`, json('POST'), false],
        [`${path}/photos/${photo.id}`, json('DELETE'), false],
        [path, json('DELETE'), true],
      ];
      for (const [url, init, adminOnly] of requests) {
        const response = await actor.request(url, init);
        if (role === 'anonymous') await code(response, 401, 'UNAUTHENTICATED');
        else if (role === 'adminWithout2FA')
          await code(response, 403, 'TWO_FACTOR_REQUIRED');
        else if (role === 'editor' && adminOnly)
          await code(response, 403, 'FORBIDDEN');
        else expect(response.ok, `${init?.method ?? 'GET'} ${url}`).toBe(true);
      }
    });
  }
});

describe('albums CA-14: CRUD and concurrency', () => {
  it('creates incomplete drafts and round-trips event date, location and ISO timestamps', async () => {
    const eventDate = isoDate(0);
    const row = await create({
      title: 'Álbum en México',
      eventDate,
      location: ' Tabasco ',
      description: ' Asamblea ',
    });
    expect(uuidSchema.safeParse(row.id).success).toBe(true);
    expect(row).toMatchObject({
      title: 'Álbum en México',
      slug: 'album-en-mexico',
      status: 'draft',
      eventDate,
      location: 'Tabasco',
      description: 'Asamblea',
      cover: null,
      coverMediaId: null,
      photos: [],
      publishedAt: null,
      createdBy: editor.user!.id,
    });
    expect(row.updatedAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
    expect(await (await editor.request(`${base}/${row.id}`)).json()).toEqual(
      row,
    );
    const updated = await change(row.id, 'PATCH', '', {
      updatedAt: row.updatedAt,
      eventDate: null,
      location: null,
      description: 'Corregida',
    });
    expect(updated).toMatchObject({
      eventDate: null,
      location: null,
      description: 'Corregida',
    });
    const blank = await create();
    expect(blank).toMatchObject({
      title: '',
      description: '',
      eventDate: null,
      location: null,
    });
    expect(blank.slug).toMatch(/^album(?:-\d+)?$/);
  });

  it('generates unique slugs, handles simultaneous creation, and rejects explicit duplicates', async () => {
    const title = `Árbol y reunión ${uuidv7()}`;
    const first = await create({ title });
    expect(first.slug).toMatch(/^arbol-y-reunion-/);
    expect((await create({ title })).slug).toBe(`${first.slug}-2`);
    expect((await create({ title })).slug).toBe(`${first.slug}-3`);
    await code(
      await editor.request(base, json('POST', { slug: first.slug })),
      409,
      'SLUG_TAKEN',
    );
    const other = await create();
    await code(
      await editor.request(
        `${base}/${other.id}`,
        json('PATCH', { slug: first.slug, updatedAt: other.updatedAt }),
      ),
      409,
      'SLUG_TAKEN',
    );
    const simultaneous = await Promise.all(
      Array.from({ length: 3 }, () =>
        editor.request(base, json('POST', { title: `${title} paralelo` })),
      ),
    );
    expect(simultaneous.map((r) => r.status)).toEqual([201, 201, 201]);
    const rows = await Promise.all(
      simultaneous.map((r) => r.json() as Promise<AlbumDetail>),
    );
    expect(new Set(rows.map((r) => r.slug)).size).toBe(3);
    const renamed = await change(other.id, 'PATCH', '', {
      slug: `nuevo-${uuidv7()}`,
      updatedAt: other.updatedAt,
    });
    expect(renamed.slug).not.toBe(other.slug);
  });

  it('rejects explicit slugs longer than 200 on create and update', async () => {
    const slug = 'a'.repeat(201);
    await code(
      await editor.request(base, json('POST', { slug })),
      400,
      'VALIDATION_ERROR',
    );
    const row = await create();
    await code(
      await editor.request(
        `${base}/${row.id}`,
        json('PATCH', { slug, updatedAt: row.updatedAt }),
      ),
      400,
      'VALIDATION_ERROR',
    );
    expect(await (await editor.request(`${base}/${row.id}`)).json()).toEqual(
      row,
    );
    expect(await entries(row.id)).toHaveLength(1);
  });

  it('bounds generated slugs and reserves space as collision suffixes grow', async () => {
    const title = 'a'.repeat(300);
    const slugs: string[] = [];
    for (let count = 1; count <= 10; count++) {
      const row = await create({ title });
      const suffix = count === 1 ? '' : `-${count}`;
      expect(row.slug).toBe(`${'a'.repeat(200 - suffix.length)}${suffix}`);
      expect(row.slug.length).toBeLessThanOrEqual(200);
      slugs.push(row.slug);
    }
    expect(new Set(slugs).size).toBe(10);
  });

  it.each([197, 199])(
    'removes trailing hyphens when truncating a base or a suffixed slug (word length %i)',
    async (wordLength) => {
      const title = `${'b'.repeat(wordLength)} ${'c'.repeat(299 - wordLength)}`;
      const first = await create({ title });
      const second = await create({ title });
      expect(second.slug).not.toBe(first.slug);
      expect(second.slug).toMatch(/-2$/);
      for (const { slug } of [first, second]) {
        expect(slug.length).toBeLessThanOrEqual(200);
        expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      }
    },
  );

  it('publishes an album with a 200-character slug and reads it through the public reader', async () => {
    const row = await create({
      title: 'Álbum al límite',
      slug: 'd'.repeat(200),
    });
    const photo = await insertMedia({ altText: 'Asamblea comunitaria' });
    await change(row.id, 'POST', '/photos', { mediaIds: [photo.id] });
    const published = await change(row.id, 'POST', '/publish');
    expect(await getAlbumBySlug(deps, row.slug)).toMatchObject({
      slug: row.slug,
      title: row.title,
      publishedAt: published.publishedAt,
      photos: [{ media: { altText: photo.altText }, sortOrder: 0 }],
    });
  });

  it('filters title, description, location and status, and paginates with correct totals', async () => {
    const token = uuidv7();
    await create({ title: `${token} asamblea` });
    await create({ description: token });
    await create({ location: token });
    const archived = await create({ title: token });
    await change(archived.id, 'POST', '/archive');
    const page = (await (
      await editor.request(`${base}?q=${token}&status=draft&page=2&pageSize=2`)
    ).json()) as PaginatedResponse<AlbumSummary>;
    expect(page).toMatchObject({ total: 3, page: 2, pageSize: 2 });
    expect(page.items).toHaveLength(1);
    expect(page.items[0]!.status).toBe('draft');
    const full = (await (
      await editor.request(`${base}?q=${token}&pageSize=50`)
    ).json()) as PaginatedResponse<AlbumSummary>;
    expect(full.total).toBe(4);
    expect(full.items).toHaveLength(4);
    expect(
      (
        (await (
          await editor.request(`${base}?q=${token}&page=99`)
        ).json()) as PaginatedResponse<AlbumSummary>
      ).items,
    ).toEqual([]);
  });

  it('rejects missing/stale updatedAt and permits one concurrent writer with a fixed clock', async () => {
    const row = await create();
    await code(
      await editor.request(
        `${base}/${row.id}`,
        json('PATCH', { title: 'Sin token' }),
      ),
      409,
      'EDIT_CONFLICT',
    );
    const fixed = testDeps({ now: () => new Date(row.updatedAt) });
    const results = await Promise.allSettled(
      ['A', 'B'].map((title) =>
        updateAlbum(fixed, editor.user!, row.id, {
          title,
          updatedAt: row.updatedAt,
        }),
      ),
    );
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const failed = results.find((r) => r.status === 'rejected');
    expect(failed?.status === 'rejected' && failed.reason).toMatchObject({
      code: 'EDIT_CONFLICT',
    });
    expect((await repository.get(deps, row.id))!.updatedAt.getTime()).toBe(
      new Date(row.updatedAt).getTime() + 1,
    );
    await code(
      await editor.request(
        `${base}/${row.id}`,
        json('PATCH', { title: 'Viejo', updatedAt: row.updatedAt }),
      ),
      409,
      'EDIT_CONFLICT',
    );
    expect(await entries(row.id)).toHaveLength(2);
  });
});

describe('albums CA-14: photos and cover', () => {
  it('appends existing media, reorders exactly, edits captions, and clears the removed cover', async () => {
    const { row, photo } = await ready();
    const second = await insertMedia({ altText: 'Otra toma' });
    const third = await insertMedia({ altText: 'Tercera toma' });
    const added = await change(row.id, 'POST', '/photos', {
      mediaIds: [second.id, third.id],
    });
    expect(added.photos.map((p) => p.id)).toEqual([
      photo.id,
      second.id,
      third.id,
    ]);
    expect(added.photos[0]).toMatchObject({
      url: expect.stringContaining(photo.id),
      altText: photo.altText,
      caption: '',
      sortOrder: 0,
    });
    const ordered = await change(row.id, 'PATCH', '/photos/order', {
      mediaIds: [third.id, photo.id, second.id],
    });
    expect(ordered.photos.map((p) => p.id)).toEqual([
      third.id,
      photo.id,
      second.id,
    ]);
    expect(ordered.photos.map((p) => p.sortOrder)).toEqual([0, 1, 2]);
    const captioned = await change(row.id, 'PATCH', `/photos/${photo.id}`, {
      caption: ' Pie de foto ',
    });
    expect(captioned.photos[1]!.caption).toBe('Pie de foto');
    const covered = await change(row.id, 'PATCH', '', {
      coverMediaId: photo.id,
      updatedAt: captioned.updatedAt,
    });
    expect(covered.cover).toMatchObject({
      id: photo.id,
      altText: photo.altText,
    });
    const cleared = await change(row.id, 'PATCH', '', {
      coverMediaId: null,
      updatedAt: covered.updatedAt,
    });
    expect(cleared.cover).toBeNull();
    await change(row.id, 'PATCH', '', {
      coverMediaId: photo.id,
      updatedAt: cleared.updatedAt,
    });
    const removed = await change(row.id, 'DELETE', `/photos/${photo.id}`);
    expect(removed).toMatchObject({ cover: null, coverMediaId: null });
    expect(removed.photos.map((p) => p.id)).toEqual([third.id, second.id]);
    const extra = await insertMedia();
    const appended = await change(row.id, 'POST', '/photos', {
      mediaIds: [extra.id],
    });
    expect(appended.photos.map((p) => p.id)).toEqual([
      third.id,
      second.id,
      extra.id,
    ]);
    expect(appended.photos.map((p) => p.sortOrder)).toEqual([0, 2, 3]);
    expect(
      await deps.db.select().from(media).where(eq(media.id, photo.id)),
    ).toHaveLength(1);
  });

  it('rejects missing/duplicate media, foreign covers, partial orders and foreign photos without mutations', async () => {
    const { row, photo } = await ready();
    const foreign = await insertMedia();
    const missing = uuidv7();
    for (const mediaIds of [
      [missing],
      [foreign.id, missing],
      [photo.id],
      [foreign.id, foreign.id],
      [],
    ]) {
      await code(
        await editor.request(
          `${base}/${row.id}/photos`,
          json('POST', { mediaIds }),
        ),
        400,
        'VALIDATION_ERROR',
      );
    }
    for (const mediaIds of [
      [],
      [foreign.id],
      [photo.id, foreign.id],
      [photo.id, photo.id],
    ]) {
      await code(
        await editor.request(
          `${base}/${row.id}/photos/order`,
          json('PATCH', { mediaIds }),
        ),
        400,
        'VALIDATION_ERROR',
      );
    }
    for (const coverMediaId of [foreign.id, missing]) {
      await code(
        await editor.request(
          `${base}/${row.id}`,
          json('PATCH', { coverMediaId, updatedAt: row.updatedAt }),
        ),
        400,
        'VALIDATION_ERROR',
      );
      await code(
        await editor.request(base, json('POST', { coverMediaId })),
        400,
        'VALIDATION_ERROR',
      );
    }
    await code(
      await editor.request(
        `${base}/${row.id}/photos/${foreign.id}`,
        json('PATCH', { caption: 'Ajena' }),
      ),
      404,
      'NOT_FOUND',
    );
    await code(
      await editor.request(
        `${base}/${row.id}/photos/${foreign.id}`,
        json('DELETE'),
      ),
      404,
      'NOT_FOUND',
    );
    const result = (await (
      await editor.request(`${base}/${row.id}`)
    ).json()) as AlbumDetail;
    expect(result).toEqual(row);
    expect(await entries(row.id)).toHaveLength(2);
  });

  it('supports an exact empty order for an empty album', async () => {
    const row = await create();
    expect(
      (await change(row.id, 'PATCH', '/photos/order', { mediaIds: [] })).photos,
    ).toEqual([]);
  });

  it('a stale photo batch cannot change photos, order, captions or cover', async () => {
    const { row, photo } = await ready();
    const current = (await repository.get(deps, row.id))!;
    const extra = await insertMedia();
    await change(row.id, 'PATCH', '', {
      coverMediaId: photo.id,
      updatedAt: row.updatedAt,
    });
    const mutations = [
      {
        kind: 'add',
        mediaIds: [extra.id],
        startOrder: 1,
        createdAt: deps.now(),
      },
      { kind: 'order', mediaIds: [photo.id] },
      { kind: 'caption', mediaId: photo.id, caption: 'No debe guardarse' },
      { kind: 'remove', mediaId: photo.id },
    ] as const;
    for (const mutation of mutations) {
      // Keep the input arrays mutable as required by the repository contract.
      const input =
        mutation.kind === 'add' || mutation.kind === 'order'
          ? { ...mutation, mediaIds: [...mutation.mediaIds] }
          : mutation;
      const statements = repository.mutatePhotos(
        deps,
        current,
        {
          coverMediaId: null,
          updatedAt: new Date(current.updatedAt.getTime() + 10),
        },
        input,
      );
      const [first, ...rest] = statements;
      const results = await deps.db.batch([first!, ...rest]);
      expect(results[statements.length - 1]).toEqual([]);
    }
    const saved = (await (
      await editor.request(`${base}/${row.id}`)
    ).json()) as AlbumDetail;
    expect(saved.coverMediaId).toBe(photo.id);
    expect(saved.photos).toHaveLength(1);
    expect(saved.photos[0]).toMatchObject({
      id: photo.id,
      caption: '',
      sortOrder: 0,
    });
  });
});

describe('albums CA-14: states and audit', () => {
  it('publishing requires at least one photo and reports every missing alternative text', async () => {
    const row = await create();
    const empty = await editor.request(
      `${base}/${row.id}/publish`,
      json('POST'),
    );
    expect(empty.status).toBe(400);
    expect(await empty.json()).toMatchObject({
      error: {
        code: 'PUBLISH_REQUIREMENTS',
        details: { missing: [{ field: 'photos' }] },
      },
    });
    const one = await insertMedia({ altText: '' });
    const two = await insertMedia({ altText: '  ' });
    await change(row.id, 'POST', '/photos', { mediaIds: [one.id, two.id] });
    const invalid = await editor.request(
      `${base}/${row.id}/publish`,
      json('POST'),
    );
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toMatchObject({
      error: {
        code: 'PUBLISH_REQUIREMENTS',
        details: {
          missing: [
            { field: 'altText', mediaId: one.id },
            { field: 'altText', mediaId: two.id },
          ],
        },
      },
    });
    expect((await repository.get(deps, row.id))!.status).toBe('draft');
    expect((await entries(row.id)).map((e) => e.action)).toEqual([
      'create',
      'update',
    ]);
  });

  it('allows precisely the defined transition matrix', async () => {
    const targets = {
      publish: 'published',
      unpublish: 'draft',
      archive: 'archived',
      restore: 'draft',
    } as const;
    for (const state of ['draft', 'published', 'archived'] as const) {
      for (const transition of [
        'publish',
        'unpublish',
        'archive',
        'restore',
      ] as const) {
        const { row } = await ready();
        await deps.db
          .update(album)
          .set({
            status: state,
            publishedAt: state === 'published' ? new Date(0) : null,
          })
          .where(eq(album.id, row.id));
        const valid: Record<AlbumTransition, boolean> = {
          publish: state === 'draft',
          unpublish: state === 'published',
          archive: state !== 'archived',
          restore: state === 'archived',
        };
        const response = await editor.request(
          `${base}/${row.id}/${transition}`,
          json('POST'),
        );
        if (valid[transition]) {
          expect(response.status).toBe(200);
          expect(((await response.json()) as AlbumDetail).status).toBe(
            targets[transition],
          );
        } else {
          await code(response, 409, 'INVALID_TRANSITION');
          expect((await repository.get(deps, row.id))!.status).toBe(state);
          expect(await entries(row.id)).toHaveLength(2);
        }
      }
    }
  });

  it('preserves first publishedAt on republication and audits every successful mutation, including restore and delete', async () => {
    const { row, photo } = await ready();
    await change(row.id, 'PATCH', '', {
      title: 'Álbum auditado',
      updatedAt: row.updatedAt,
    });
    await change(row.id, 'PATCH', '/photos/order', {
      mediaIds: [photo.id],
    });
    await change(row.id, 'PATCH', `/photos/${photo.id}`, {
      caption: 'Encuentro',
    });
    const latest = await change(row.id, 'POST', '/publish');
    const firstPublishedAt = latest.publishedAt;
    expect(firstPublishedAt).not.toBeNull();
    await change(row.id, 'POST', '/unpublish');
    expect((await change(row.id, 'POST', '/publish')).publishedAt).toBe(
      firstPublishedAt,
    );
    await change(row.id, 'POST', '/archive');
    expect((await change(row.id, 'POST', '/restore')).publishedAt).toBe(
      firstPublishedAt,
    );
    await change(row.id, 'DELETE', `/photos/${photo.id}`);
    // Add a photo back to verify the album deletion cascades, not media deletion.
    await change(row.id, 'POST', '/photos', { mediaIds: [photo.id] });
    const deleted = await admin.request(`${base}/${row.id}`, {
      method: 'DELETE',
    });
    expect(deleted.status).toBe(204);
    expect(await deleted.text()).toBe('');
    expect(await repository.get(deps, row.id)).toBeNull();
    expect(await repository.photos(deps, row.id)).toEqual([]);
    expect(
      await deps.db.select().from(media).where(eq(media.id, photo.id)),
    ).toHaveLength(1);
    await code(await editor.request(`${base}/${row.id}`), 404, 'NOT_FOUND');
    const history = await entries(row.id);
    expect(history.map((e) => e.action)).toEqual([
      'create',
      'update',
      'update',
      'update',
      'update',
      'publish',
      'unpublish',
      'publish',
      'archive',
      'update',
      'update',
      'update',
      'delete',
    ]);
    expect(history.find((e) => e.metadata?.includes('restore'))).toMatchObject({
      action: 'update',
      metadata: JSON.stringify({ transition: 'restore' }),
    });
    expect(history.at(-1)).toMatchObject({
      userId: admin.user!.id,
      userEmail: admin.email,
      entityType: 'album',
      entityId: row.id,
    });
    expect(
      history
        .slice(0, -1)
        .every(
          (e) => e.userId === editor.user!.id && e.userEmail === editor.email,
        ),
    ).toBe(true);
    expect(history.some((e) => e.metadata?.includes('photos_order'))).toBe(
      true,
    );
    expect(history.some((e) => e.metadata?.includes('photo_caption'))).toBe(
      true,
    );
    expect(history.some((e) => e.metadata?.includes('photo_remove'))).toBe(
      true,
    );
  });
});

describe('albums validation', () => {
  it('validates params, query and JSON bodies without accepting server-owned fields', async () => {
    const { row, photo } = await ready();
    for (const query of [
      'page=0',
      'pageSize=51',
      'pageSize=1.5',
      'status=invalid',
      'unknown=yes',
    ]) {
      await code(
        await editor.request(`${base}?${query}`),
        400,
        'VALIDATION_ERROR',
      );
    }
    for (const body of [
      { eventDate: 'ayer' },
      { status: 'published' },
      { publishedAt: isoDate(0) },
      { createdBy: editor.user!.id },
      { slug: 'CON ACENTOS' },
      { title: 42 },
    ]) {
      await code(
        await editor.request(base, json('POST', body)),
        400,
        'VALIDATION_ERROR',
      );
    }
    await code(
      await editor.request(base, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{',
      }),
      400,
      'VALIDATION_ERROR',
    );
    await code(
      await editor.request(`${base}/no-uuid`),
      400,
      'VALIDATION_ERROR',
    );
    await code(
      await editor.request(
        `${base}/${row.id}/photos/no-uuid`,
        json('PATCH', { caption: 'Pie' }),
      ),
      400,
      'VALIDATION_ERROR',
    );
    await code(
      await editor.request(`${base}/${row.id}?extra=1`),
      400,
      'VALIDATION_ERROR',
    );
    await code(
      await editor.request(
        `${base}/${row.id}/publish`,
        json('POST', { status: 'published' }),
      ),
      400,
      'VALIDATION_ERROR',
    );
    await code(
      await editor.request(
        `${base}/${row.id}/photos/${photo.id}`,
        json('PATCH', { altText: 'No es un pie' }),
      ),
      400,
      'VALIDATION_ERROR',
    );
    await code(await editor.request(`${base}/${uuidv7()}`), 404, 'NOT_FOUND');
    for (const [suffix, method, body] of [
      ['', 'PATCH', { updatedAt: row.updatedAt }],
      ['', 'DELETE', {}],
      ['/publish', 'POST', {}],
      ['/unpublish', 'POST', {}],
      ['/archive', 'POST', {}],
      ['/restore', 'POST', {}],
      ['/photos', 'POST', { mediaIds: [photo.id] }],
      ['/photos/order', 'PATCH', { mediaIds: [] }],
      [`/photos/${photo.id}`, 'PATCH', { caption: 'Pie' }],
      [`/photos/${photo.id}`, 'DELETE', {}],
    ] as const) {
      await code(
        await admin.request(`${base}/${uuidv7()}${suffix}`, json(method, body)),
        404,
        'NOT_FOUND',
      );
    }
    expect(
      await deps.db
        .select()
        .from(albumPhoto)
        .where(eq(albumPhoto.albumId, row.id)),
    ).toHaveLength(1);
  });
});
