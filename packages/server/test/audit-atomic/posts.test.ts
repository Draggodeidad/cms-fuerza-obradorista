import { auditLog, category, media, post, postSlugRedirect } from '@fo/db';
import { isoDate } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import type { PostStatus } from '@fo/shared/enums';
import type { PostTransition } from '@fo/shared/schemas/posts';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  asAdmin,
  asEditor,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia, testDeps } from '../helpers/db';

const deps = testDeps();
let editor: AuthFixture;
let admin: AuthFixture;
let coverId: string;
let turnstile: ReturnType<typeof installTurnstileMock>;
const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
const doc = (text: string) => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

beforeAll(async () => {
  turnstile = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  coverId = (await insertMedia({ altText: 'Asamblea comunitaria' })).id;
});
afterAll(() => turnstile.mockRestore());

async function seedPost(status: PostStatus = 'draft') {
  const [row] = await deps.db
    .insert(post)
    .values({
      id: uuidv7(),
      slug: `nota-${uuidv7()}`,
      title: 'Nota completa',
      excerpt: 'Resumen de la nota',
      categoryId: 'cat_noticia',
      status,
      publishedAt: status === 'published' ? new Date(0) : null,
      coverMediaId: coverId,
      contentJson: JSON.stringify(doc('Texto original')),
      contentHtml: '<p>HTML anterior</p>',
      authorId: editor.user!.id,
      updatedBy: editor.user!.id,
      // A future version also checks that the service advances monotonically.
      updatedAt: new Date(4_000_000_000_000),
    })
    .returning();
  return row!;
}
async function seedRedirect(id: string) {
  await deps.db.insert(postSlugRedirect).values({
    oldSlug: `anterior-${uuidv7()}`,
    postId: id,
  });
}
async function snapshot() {
  return {
    posts: await deps.db.select().from(post).orderBy(post.id),
    redirects: await deps.db
      .select()
      .from(postSlugRedirect)
      .orderBy(postSlugRedirect.oldSlug),
    categories: await deps.db.select().from(category).orderBy(category.id),
    media: await deps.db.select().from(media).orderBy(media.id),
    audit: await deps.db.select().from(auditLog).orderBy(auditLog.id),
  };
}
async function expectCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}

const transitions = [
  ['publish', 'draft', 'published', 'Nota publicada.'],
  ['unpublish', 'published', 'draft', 'Nota devuelta a borrador.'],
  ['archive', 'published', 'archived', 'Nota archivada.'],
  ['restore', 'archived', 'draft', 'Nota restaurada como borrador.'],
] as const satisfies readonly (readonly [
  PostTransition,
  PostStatus,
  PostStatus,
  string,
])[];

type Operation =
  | 'create-generated'
  | 'create-explicit'
  | 'update-draft'
  | 'update-redirect'
  | PostTransition
  | 'delete'
  | 'rename';
const operations: Operation[] = [
  'create-generated',
  'create-explicit',
  'update-draft',
  'update-redirect',
  ...transitions.map(([transition]) => transition),
  'delete',
  'rename',
];

async function prepare(operation: Operation) {
  if (operation === 'create-generated' || operation === 'create-explicit') {
    const title = `Nueva nota ${uuidv7()}`;
    return {
      actor: editor,
      action: 'create',
      entityType: 'post',
      entityId: null,
      summary: 'Borrador de nota creado.',
      metadata: null,
      status: 201,
      request: () =>
        editor.request(
          '/api/admin/posts',
          json('POST', {
            title,
            ...(operation === 'create-explicit'
              ? { slug: `explicita-${uuidv7()}` }
              : {}),
            contentJson: doc('Texto nuevo'),
          }),
        ),
    };
  }
  if (operation === 'rename') {
    const [row] = await deps.db
      .select()
      .from(category)
      .where(eq(category.id, 'cat_noticia'));
    return {
      actor: admin,
      action: 'update',
      entityType: 'category',
      entityId: row!.id,
      summary: 'Categoría renombrada.',
      metadata: JSON.stringify({ fields: ['name'] }),
      status: 200,
      request: () =>
        admin.request(
          `/api/admin/categories/${row!.id}`,
          json('PATCH', {
            name: 'Comunidad',
            updatedAt: isoDate(row!.updatedAt),
          }),
        ),
    };
  }
  const transition = transitions.find(([name]) => name === operation);
  const row = await seedPost(
    transition?.[1] ?? (operation === 'update-draft' ? 'draft' : 'published'),
  );
  await seedRedirect(row.id);
  if (operation === 'delete') {
    return {
      actor: admin,
      action: 'delete',
      entityType: 'post',
      entityId: row.id,
      summary: 'Nota eliminada definitivamente.',
      metadata: null,
      status: 204,
      request: () =>
        admin.request(`/api/admin/posts/${row.id}`, { method: 'DELETE' }),
    };
  }
  if (transition) {
    return {
      actor: editor,
      action: transition[0] === 'restore' ? 'update' : transition[0],
      entityType: 'post',
      entityId: row.id,
      summary: transition[3],
      metadata: JSON.stringify({
        transition: transition[0],
        from: transition[1],
        to: transition[2],
      }),
      status: 200,
      request: () =>
        editor.request(
          `/api/admin/posts/${row.id}/${transition[0]}`,
          json('POST', {}),
        ),
    };
  }
  return {
    actor: editor,
    action: 'update',
    entityType: 'post',
    entityId: row.id,
    summary: 'Nota actualizada.',
    metadata: JSON.stringify({ fields: ['slug', 'contentJson'] }),
    status: 200,
    request: () =>
      editor.request(
        `/api/admin/posts/${row.id}`,
        json('PATCH', {
          updatedAt: isoDate(row.updatedAt),
          slug: `nuevo-${uuidv7()}`,
          contentJson: doc('Contenido cambiado'),
        }),
      ),
  };
}

describe('posts/categories atomic HTTP audit (CA-19)', () => {
  it.each(operations)(
    '%s: audit failure returns 500 and rolls back all domain rows',
    async (operation) => {
      // Login, media, posts and child redirects exist before installing the trigger.
      const attempt = await prepare(operation);
      const before = await snapshot();
      const batch = vi.spyOn(deps.env.DB, 'batch');
      await deps.env.DB.exec(
        "CREATE TRIGGER TEST_ONLY_posts_audit_failure BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'TEST_ONLY_audit_failure'); END;",
      );
      try {
        await expectCode(await attempt.request(), 500, 'INTERNAL_ERROR');
        expect(await snapshot()).toEqual(before);
        // In particular, a failed create audit must not retry generated slugs.
        expect(batch).toHaveBeenCalledTimes(1);
      } finally {
        batch.mockRestore();
        await deps.env.DB.exec('DROP TRIGGER TEST_ONLY_posts_audit_failure');
      }
    },
  );

  it.each(operations)(
    '%s: commits one complete audit event with the mutation',
    async (operation) => {
      const attempt = await prepare(operation);
      const before = await snapshot();
      const started = Date.now();
      const response = await attempt.request();
      const finished = Date.now();
      expect(response.status).toBe(attempt.status);
      const id =
        attempt.entityId ?? ((await response.json()) as { id: string }).id;
      const after = await snapshot();
      const added = after.audit.filter(
        (row) => !before.audit.some((previous) => previous.id === row.id),
      );
      expect(added).toHaveLength(1);
      expect(added[0]).toEqual({
        id: expect.stringMatching(
          /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
        ),
        userId: attempt.actor.user!.id,
        userEmail: attempt.actor.email,
        action: attempt.action,
        entityType: attempt.entityType,
        entityId: id,
        summary: attempt.summary,
        metadata: attempt.metadata,
        ipAddress: null,
        createdAt: expect.any(Date),
      });
      expect(added[0]!.createdAt.getTime()).toBeGreaterThanOrEqual(started);
      expect(added[0]!.createdAt.getTime()).toBeLessThanOrEqual(finished);
      if (operation === 'delete') {
        expect(after.posts.some((row) => row.id === id)).toBe(false);
        expect(after.redirects.some((row) => row.postId === id)).toBe(false);
      } else if (operation === 'rename') {
        expect(after.categories.find((row) => row.id === id)?.name).toBe(
          'Comunidad',
        );
      } else {
        const saved = after.posts.find((row) => row.id === id)!;
        if (operation.startsWith('create'))
          expect(saved.contentHtml).toBe('<p>Texto nuevo</p>');
        else {
          const previous = before.posts.find((row) => row.id === id)!;
          expect(saved.updatedAt.getTime()).toBe(
            previous.updatedAt.getTime() + 1,
          );
          if (operation.startsWith('update')) {
            expect(saved.contentHtml).toBe('<p>Contenido cambiado</p>');
            expect(
              after.redirects.some((row) => row.oldSlug === previous.slug),
            ).toBe(operation === 'update-redirect');
          }
          if (operation === 'publish')
            expect(saved.contentHtml).toBe('<p>Texto original</p>');
        }
      }
    },
  );
});

/** The actual D1 batch is intercepted only after the HTTP service has validated
 * and built all statements. The competitor finishes before the original batch.
 * No result or error is mocked: D1 executes both real mutations and guards. */
function beforeNextBatch(compete: () => Promise<void>) {
  const original = deps.env.DB.batch.bind(deps.env.DB);
  return vi
    .spyOn(deps.env.DB, 'batch')
    .mockImplementationOnce(async (statements) => {
      await compete();
      return original(statements);
    });
}

describe('posts/categories forced races immediately before D1 batch', () => {
  it.each([
    'update-draft',
    'update-redirect',
    ...transitions.map(([name]) => name),
    'rename',
  ] as const)(
    '%s: only the winner changes D1 and emits an event',
    async (operation) => {
      const loser = await prepare(operation);
      const before = await snapshot();
      const id = loser.entityId!;
      let winnerSnapshot: Awaited<ReturnType<typeof snapshot>> | undefined;
      const barrier = beforeNextBatch(async () => {
        let response: Response;
        if (operation === 'rename') {
          const row = before.categories.find((row) => row.id === id)!;
          response = await admin.request(
            `/api/admin/categories/${id}`,
            json('PATCH', {
              name: 'Nombre ganador',
              updatedAt: isoDate(row.updatedAt),
            }),
          );
        } else if (transitions.some(([name]) => name === operation)) {
          response = await editor.request(
            `/api/admin/posts/${id}/${operation}`,
            json('POST', {}),
          );
        } else {
          const row = before.posts.find((row) => row.id === id)!;
          response = await editor.request(
            `/api/admin/posts/${id}`,
            json('PATCH', {
              updatedAt: isoDate(row.updatedAt),
              slug: `ganador-${uuidv7()}`,
              title: 'Ganador',
            }),
          );
        }
        expect(response.status).toBe(200);
        winnerSnapshot = await snapshot();
      });
      try {
        const code = transitions.some(([name]) => name === operation)
          ? 'INVALID_TRANSITION'
          : 'EDIT_CONFLICT';
        await expectCode(await loser.request(), 409, code);
        expect(barrier).toHaveBeenCalledTimes(2);
        expect(winnerSnapshot).toBeDefined();
        expect(winnerSnapshot!.audit).toHaveLength(before.audit.length + 1);
        expect(await snapshot()).toEqual(winnerSnapshot);
      } finally {
        barrier.mockRestore();
      }
    },
  );

  it('DELETE of a row removed immediately before its batch returns 404 without another event', async () => {
    const attempt = await prepare('delete');
    const before = await snapshot();
    let winnerSnapshot: Awaited<ReturnType<typeof snapshot>> | undefined;
    const barrier = beforeNextBatch(async () => {
      expect((await attempt.request()).status).toBe(204);
      winnerSnapshot = await snapshot();
    });
    try {
      await expectCode(await attempt.request(), 404, 'NOT_FOUND');
      expect(barrier).toHaveBeenCalledTimes(2);
      expect(winnerSnapshot!.audit).toHaveLength(before.audit.length + 1);
      expect(await snapshot()).toEqual(winnerSnapshot);
    } finally {
      barrier.mockRestore();
    }
  });

  it.each([false, true])(
    'create slug race (explicit: %s) preserves SLUG_TAKEN or generated retry',
    async (explicit) => {
      const title = `Carrera ${uuidv7()}`;
      const body = {
        title,
        ...(explicit ? { slug: `carrera-${uuidv7()}` } : {}),
      };
      const create = () =>
        editor.request('/api/admin/posts', json('POST', body));
      const before = await snapshot();
      let winnerSnapshot: Awaited<ReturnType<typeof snapshot>> | undefined;
      const barrier = beforeNextBatch(async () => {
        expect((await create()).status).toBe(201);
        winnerSnapshot = await snapshot();
      });
      try {
        const response = await create();
        expect(winnerSnapshot!.audit).toHaveLength(before.audit.length + 1);
        if (explicit) {
          await expectCode(response, 409, 'SLUG_TAKEN');
          expect(await snapshot()).toEqual(winnerSnapshot);
          expect(barrier).toHaveBeenCalledTimes(2);
        } else {
          expect(response.status).toBe(201);
          const after = await snapshot();
          const created = after.posts.filter((row) => row.title === title);
          expect(created).toHaveLength(2);
          expect(created.map((row) => row.slug).sort()).toEqual(
            [
              title.toLowerCase().replaceAll(' ', '-'),
              `${title.toLowerCase().replaceAll(' ', '-')}-2`,
            ].sort(),
          );
          expect(after.audit).toHaveLength(before.audit.length + 2);
          expect(barrier).toHaveBeenCalledTimes(3);
        }
      } finally {
        barrier.mockRestore();
      }
    },
  );

  it.each(['version', 'state'] as const)(
    'publish guard rejects a changed %s after validation',
    async (field) => {
      const row = await seedPost();
      const before = await snapshot();
      let changed: Awaited<ReturnType<typeof snapshot>> | undefined;
      const barrier = beforeNextBatch(async () => {
        // Isolate each SQL predicate: state changes with the exact same version,
        // or content/version changes while state remains draft.
        await deps.db
          .update(post)
          .set(
            field === 'state'
              ? { status: 'archived', updatedAt: row.updatedAt }
              : { title: '', updatedAt: new Date(row.updatedAt.getTime() + 1) },
          )
          .where(eq(post.id, row.id));
        changed = await snapshot();
      });
      try {
        await expectCode(
          await editor.request(
            `/api/admin/posts/${row.id}/publish`,
            json('POST', {}),
          ),
          409,
          'INVALID_TRANSITION',
        );
        expect(barrier).toHaveBeenCalledTimes(1);
        if (field === 'state') {
          expect(
            changed!.posts.find((item) => item.id === row.id),
          ).toMatchObject({
            status: 'archived',
            updatedAt: row.updatedAt,
          });
        }
        expect(changed!.audit).toEqual(before.audit);
        expect(await snapshot()).toEqual(changed);
      } finally {
        barrier.mockRestore();
      }
    },
  );
});
