import { album, albumPhoto, auditLog, media } from '@fo/db';
import { isoDate } from '@fo/shared/dto';
import { uuidSchema, uuidv7 } from '@fo/shared/ids';
import type { AlbumDetail } from '@fo/shared/schemas/albums';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Deps } from '../../src/env';
import * as repository from '../../src/modules/albums/repository';
import {
  asAdmin,
  asEditor,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia, testDeps } from '../helpers/db';

const deps = testDeps();
const base = '/api/admin/albums';
let editor: AuthFixture;
let admin: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;
const actions = [
  'create',
  'update',
  'publish',
  'unpublish',
  'archive',
  'restore',
  'delete',
  'add',
  'order',
  'caption',
  'remove',
  'emptyOrder',
] as const;
type Action = (typeof actions)[number];

beforeAll(async () => {
  turnstile = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
}, 120_000);
afterAll(() => turnstile.mockRestore());

const json = (method: string, body: unknown = {}): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
async function code(response: Response, status: number, error: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code: error } });
}

async function fixture(action: Action) {
  const first = await insertMedia({ altText: 'Primera toma' });
  const second = await insertMedia({ altText: 'Segunda toma' });
  const extra = await insertMedia({ altText: 'Toma adicional' });
  const clock = deps.now();
  const [row] = await deps.db
    .insert(album)
    .values({
      id: uuidv7(),
      slug: `album-${uuidv7()}`,
      title: 'Asamblea original',
      description: 'Descripción original',
      eventDate: clock,
      location: 'Tabasco',
      coverMediaId: action === 'emptyOrder' ? null : first.id,
      status:
        action === 'restore'
          ? 'archived'
          : action === 'unpublish'
            ? 'published'
            : 'draft',
      publishedAt: action === 'unpublish' ? clock : null,
      createdBy: editor.user!.id,
      updatedBy: editor.user!.id,
      createdAt: clock,
      updatedAt: clock,
    })
    .returning();
  if (action !== 'emptyOrder') {
    await deps.db.insert(albumPhoto).values([
      {
        albumId: row!.id,
        mediaId: first.id,
        caption: 'Pie original',
        sortOrder: 0,
        createdAt: clock,
      },
      {
        albumId: row!.id,
        mediaId: second.id,
        caption: 'Otro pie',
        sortOrder: 1,
        createdAt: clock,
      },
    ]);
  }
  return { row: row!, first, second, extra, slug: `nuevo-${uuidv7()}` };
}
type Fixture = Awaited<ReturnType<typeof fixture>>;

function request(action: Action, f: Fixture) {
  const path = `${base}/${f.row.id}`;
  switch (action) {
    case 'create':
      return editor.request(
        base,
        json('POST', { title: 'Álbum nuevo', slug: f.slug }),
      );
    case 'update':
      return editor.request(
        path,
        json('PATCH', {
          title: 'Álbum editado',
          description: 'Descripción editada',
          slug: f.slug,
          coverMediaId: f.second.id,
          eventDate: null,
          location: 'Oaxaca',
          updatedAt: isoDate(f.row.updatedAt),
        }),
      );
    case 'delete':
      return admin.request(path, json('DELETE'));
    case 'add':
      return editor.request(
        `${path}/photos`,
        json('POST', { mediaIds: [f.extra.id] }),
      );
    case 'order':
      return editor.request(
        `${path}/photos/order`,
        json('PATCH', { mediaIds: [f.second.id, f.first.id] }),
      );
    case 'emptyOrder':
      return editor.request(
        `${path}/photos/order`,
        json('PATCH', { mediaIds: [] }),
      );
    case 'caption':
      return editor.request(
        `${path}/photos/${f.first.id}`,
        json('PATCH', { caption: 'Pie editado' }),
      );
    case 'remove':
      return editor.request(`${path}/photos/${f.first.id}`, json('DELETE'));
    default:
      return editor.request(`${path}/${action}`, json('POST'));
  }
}

/** Every D1 table this module can mutate, plus the referenced media rows. */
async function snapshot() {
  const [albums, photos, mediaRows, audit] = await Promise.all([
    deps.db.select().from(album).orderBy(album.id),
    deps.db
      .select()
      .from(albumPhoto)
      .orderBy(albumPhoto.albumId, albumPhoto.mediaId),
    deps.db.select().from(media).orderBy(media.id),
    deps.db.select().from(auditLog).orderBy(auditLog.id),
  ]);
  return { albums, photos, media: mediaRows, audit };
}

/** Instrument the request's DB during its initial read. The barrier runs only
 * when its batch is submitted, after every validation has completed. Competing
 * HTTP requests receive their own DB instance and use the original reads. */
function atBatch(action: Action, before: () => Promise<void> = async () => {}) {
  let calls = 0;
  function instrument(requestDeps: Deps) {
    const original = requestDeps.db.batch.bind(requestDeps.db);
    const wrapped: typeof requestDeps.db.batch = async (statements) => {
      calls++;
      if (calls === 1) await before();
      return original(statements);
    };
    vi.spyOn(requestDeps.db, 'batch').mockImplementation(wrapped);
  }
  if (action === 'create') {
    const original = repository.slugExists;
    vi.spyOn(repository, 'slugExists').mockImplementationOnce((...args) => {
      instrument(args[0]);
      return original(...args);
    });
  } else {
    const original = repository.get;
    vi.spyOn(repository, 'get').mockImplementationOnce((...args) => {
      instrument(args[0]);
      return original(...args);
    });
  }
  return (expectedCalls = 1) => expect(calls).toBe(expectedCalls);
}

function event(action: Action, f: Fixture) {
  switch (action) {
    case 'create':
      return {
        action: 'create',
        summary: 'Borrador de álbum creado.',
        metadata: null,
      };
    case 'update':
      return {
        action: 'update',
        summary: 'Álbum actualizado.',
        metadata: JSON.stringify({
          fields: [
            'title',
            'slug',
            'description',
            'coverMediaId',
            'eventDate',
            'location',
          ],
        }),
      };
    case 'delete':
      return {
        action: 'delete',
        summary: 'Álbum eliminado definitivamente.',
        metadata: null,
      };
    case 'add':
      return {
        action: 'update',
        summary: 'Fotos agregadas al álbum.',
        metadata: JSON.stringify({
          change: 'photos_add',
          mediaIds: [f.extra.id],
        }),
      };
    case 'order':
      return {
        action: 'update',
        summary: 'Fotos del álbum reordenadas.',
        metadata: JSON.stringify({
          change: 'photos_order',
          mediaIds: [f.second.id, f.first.id],
        }),
      };
    case 'emptyOrder':
      return {
        action: 'update',
        summary: 'Fotos del álbum reordenadas.',
        metadata: JSON.stringify({ change: 'photos_order', mediaIds: [] }),
      };
    case 'caption':
      return {
        action: 'update',
        summary: 'Pie de foto actualizado.',
        metadata: JSON.stringify({
          change: 'photo_caption',
          mediaId: f.first.id,
        }),
      };
    case 'remove':
      return {
        action: 'update',
        summary: 'Foto quitada del álbum.',
        metadata: JSON.stringify({
          change: 'photo_remove',
          mediaId: f.first.id,
        }),
      };
    default:
      return {
        action: action === 'restore' ? 'update' : action,
        summary: {
          publish: 'Álbum publicado.',
          unpublish: 'Álbum devuelto a borrador.',
          archive: 'Álbum archivado.',
          restore: 'Álbum restaurado como borrador.',
        }[action],
        metadata: JSON.stringify({ transition: action }),
      };
  }
}

function mutationResult(action: Action, f: Fixture, row: AlbumDetail) {
  switch (action) {
    case 'create':
      expect(row).toMatchObject({
        slug: f.slug,
        title: 'Álbum nuevo',
        status: 'draft',
        photos: [],
      });
      break;
    case 'update':
      expect(row).toMatchObject({
        title: 'Álbum editado',
        slug: f.slug,
        description: 'Descripción editada',
        coverMediaId: f.second.id,
        location: 'Oaxaca',
        eventDate: null,
      });
      break;
    case 'add':
      expect(row.photos.map((p) => p.id)).toEqual([
        f.first.id,
        f.second.id,
        f.extra.id,
      ]);
      break;
    case 'order':
      expect(row.photos.map((p) => p.id)).toEqual([f.second.id, f.first.id]);
      expect(row.photos.map((p) => p.sortOrder)).toEqual([0, 1]);
      break;
    case 'emptyOrder':
      expect(row.photos).toEqual([]);
      break;
    case 'caption':
      expect(row.photos[0]!.caption).toBe('Pie editado');
      break;
    case 'remove':
      expect(row.photos.map((p) => p.id)).toEqual([f.second.id]);
      expect(row.coverMediaId).toBeNull();
      expect(row.cover).toBeNull();
      break;
    case 'publish':
      expect(row.status).toBe('published');
      expect(row.publishedAt).not.toBeNull();
      break;
    case 'archive':
      expect(row.status).toBe('archived');
      break;
    default:
      expect(row.status).toBe('draft');
  }
  if (action !== 'create')
    expect(new Date(row.updatedAt).getTime()).toBeGreaterThan(
      f.row.updatedAt.getTime(),
    );
}

describe('albums CA-19: atomic HTTP mutations on D1', () => {
  it.each(actions)(
    '%s: audit failure returns 500 and rolls back the whole mutation',
    async (action) => {
      const f = await fixture(action);
      const before = await snapshot();
      const assertBatch = atBatch(action);
      await deps.env.DB.exec(
        "CREATE TRIGGER TEST_ONLY_fail_album_audit BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'TEST_ONLY_audit_failure'); END;",
      );
      try {
        await code(await request(action, f), 500, 'INTERNAL_ERROR');
        assertBatch();
        expect(await snapshot()).toEqual(before);
      } finally {
        await deps.env.DB.exec('DROP TRIGGER TEST_ONLY_fail_album_audit');
        vi.restoreAllMocks();
        // restoreAllMocks also removes the fetch mock; no external calls occur in
        // these requests, but preserve the fixture setup contract for later tests.
        turnstile = installTurnstileMock();
      }
    },
  );

  it.each(actions)(
    '%s: one successful batch returns the album and every audit field',
    async (action) => {
      const f = await fixture(action);
      const before = await snapshot();
      const start = Date.now();
      const assertBatch = atBatch(action);
      try {
        const response = await request(action, f);
        expect(response.status).toBe(
          action === 'create' ? 201 : action === 'delete' ? 204 : 200,
        );
        assertBatch();
        let id = f.row.id;
        if (action === 'delete') {
          expect(await response.text()).toBe('');
          expect(await repository.get(deps, id)).toBeNull();
          expect(await repository.photos(deps, id)).toEqual([]);
          expect(
            await deps.db.select().from(media).where(eq(media.id, f.first.id)),
          ).toHaveLength(1);
        } else {
          const result = (await response.json()) as AlbumDetail;
          mutationResult(action, f, result);
          id = result.id;
        }
        const audit = await deps.db
          .select()
          .from(auditLog)
          .orderBy(auditLog.id);
        const added = audit.filter(
          (row) => !before.audit.some((old) => old.id === row.id),
        );
        expect(added).toHaveLength(1);
        const entry = added[0]!;
        const actor = action === 'delete' ? admin : editor;
        expect(entry).toEqual({
          id: expect.any(String),
          userId: actor.user!.id,
          userEmail: actor.email,
          entityType: 'album',
          entityId: id,
          ...event(action, f),
          ipAddress: null,
          createdAt: expect.any(Date),
        });
        expect(uuidSchema.parse(entry.id)).toBe(entry.id);
        expect(entry.id[14]).toBe('7');
        expect(entry.createdAt.getTime()).toBeGreaterThanOrEqual(start);
        expect(entry.createdAt.getTime()).toBeLessThanOrEqual(Date.now());
        expect(
          await deps.env.DB.prepare(
            'SELECT created_at FROM audit_log WHERE id = ?',
          )
            .bind(entry.id)
            .first('created_at'),
        ).toBe(entry.createdAt.getTime());
      } finally {
        vi.restoreAllMocks();
        turnstile = installTurnstileMock();
      }
    },
  );

  it.each(actions.filter((action) => action !== 'create'))(
    '%s: loses a forced race after validation, returning 409 with no audit or partial writes',
    async (action) => {
      const f = await fixture(action);
      let winner: Awaited<ReturnType<typeof snapshot>> | undefined;
      const initial = await snapshot();
      const assertBatch = atBatch(action, async () => {
        // The second request finishes after the loser has validated its snapshot.
        if (action === 'delete') {
          expect(
            (await admin.request(`${base}/${f.row.id}`, json('DELETE'))).status,
          ).toBe(204);
        } else {
          const response = await editor.request(
            `${base}/${f.row.id}`,
            json('PATCH', {
              title: 'Ganador de la carrera',
              updatedAt: isoDate(f.row.updatedAt),
            }),
          );
          expect(response.status).toBe(200);
        }
        winner = await snapshot();
        expect(winner.audit.length).toBe(initial.audit.length + 1);
      });
      try {
        await code(await request(action, f), 409, 'EDIT_CONFLICT');
        assertBatch();
        expect(winner).toBeDefined();
        expect(await snapshot()).toEqual(winner);
      } finally {
        vi.restoreAllMocks();
        turnstile = installTurnstileMock();
      }
    },
  );

  it('publish also guards the source state when updatedAt has not changed', async () => {
    const f = await fixture('publish');
    let winner: Awaited<ReturnType<typeof snapshot>> | undefined;
    const before = await snapshot();
    const assertBatch = atBatch('publish', async () => {
      await deps.db
        .update(album)
        .set({ status: 'archived', updatedAt: f.row.updatedAt })
        .where(eq(album.id, f.row.id));
      winner = await snapshot();
    });
    try {
      await code(await request('publish', f), 409, 'EDIT_CONFLICT');
      assertBatch();
      expect(await snapshot()).toEqual(winner);
      expect(winner!.audit).toEqual(before.audit);
    } finally {
      vi.restoreAllMocks();
      turnstile = installTurnstileMock();
    }
  });

  it('create: an explicit slug claimed after validation returns 409 without a losing audit', async () => {
    const f = await fixture('create');
    let winner: Awaited<ReturnType<typeof snapshot>> | undefined;
    const before = await snapshot();
    const assertBatch = atBatch('create', async () => {
      expect((await request('create', f)).status).toBe(201);
      winner = await snapshot();
      expect(winner.audit.length).toBe(before.audit.length + 1);
    });
    try {
      await code(await request('create', f), 409, 'SLUG_TAKEN');
      assertBatch();
      expect(await snapshot()).toEqual(winner);
    } finally {
      vi.restoreAllMocks();
      turnstile = installTurnstileMock();
    }
  });

  it('create: retries a generated slug collision without auditing the failed insert', async () => {
    const title = `Carrera ${uuidv7()}`;
    let winnerId = '';
    const before = await snapshot();
    const assertBatch = atBatch('create', async () => {
      const response = await editor.request(base, json('POST', { title }));
      expect(response.status).toBe(201);
      winnerId = ((await response.json()) as AlbumDetail).id;
    });
    try {
      const response = await editor.request(base, json('POST', { title }));
      expect(response.status).toBe(201);
      const result = (await response.json()) as AlbumDetail;
      expect(result.slug).toBe(`${title.toLowerCase().replaceAll(' ', '-')}-2`);
      assertBatch(2);
      const after = await snapshot();
      expect(after.albums.length).toBe(before.albums.length + 2);
      const added = after.audit.filter(
        (row) => !before.audit.some((old) => old.id === row.id),
      );
      expect(added).toHaveLength(2);
      expect(added.map((row) => row.entityId).sort()).toEqual(
        [winnerId, result.id].sort(),
      );
      for (const entry of added) {
        expect(entry).toMatchObject({
          action: 'create',
          entityType: 'album',
          userId: editor.user!.id,
          userEmail: editor.email,
          summary: 'Borrador de álbum creado.',
          metadata: null,
        });
      }
    } finally {
      vi.restoreAllMocks();
      turnstile = installTurnstileMock();
    }
  });
});
