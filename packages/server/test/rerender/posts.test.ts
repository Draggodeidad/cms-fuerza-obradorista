import { auditLog, post } from '@fo/db';
import { isoDate } from '@fo/shared/dto';
import { ERROR_MESSAGES } from '@fo/shared/errors';
import { uuidv7 } from '@fo/shared/ids';
import type { RerenderPostsResult } from '@fo/shared/schemas/posts';
import { eq } from 'drizzle-orm';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import * as repository from '../../src/modules/posts/repository';
import { rerenderPosts } from '../../src/modules/posts/service';
import { getPostBySlug } from '../../src/modules/posts/public-service';
import {
  asAdmin,
  asEditor,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia } from '../helpers/db';
import {
  deps,
  json,
  imageDoc,
  seedPost,
  snapshot,
  expectError,
} from './helpers';

const path = '/api/admin/posts/rerender';
let editor: AuthFixture;
let admin: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
});
afterAll(() => mock.mockRestore());
beforeEach(async () => {
  await deps.db.delete(auditLog);
});

it('reuses the persisted JSON and current media, preserves fields and invalidates an open editor', async () => {
  const image = await insertMedia({ altText: 'Nuevo "alt" <&>' });
  const first = await seedPost(imageDoc(image.id));
  const second = await seedPost(imageDoc(image.id));
  const draft = await seedPost(imageDoc(image.id), 'draft');
  const archived = await seedPost(imageDoc(image.id), 'archived');
  const missing = uuidv7();
  const before = await getPostBySlug(deps, first.slug);
  expect(before?.kind).toBe('post');
  if (before?.kind === 'post')
    expect(before.post.contentHtml).toBe(first.contentHtml);
  const response = await editor.request(
    path,
    json({ ids: [second.id, missing, draft.id, first.id, archived.id] }),
  );
  expect(response.status).toBe(200);
  const result = (await response.json()) as RerenderPostsResult;
  expect(result).toEqual({
    updated: [second, first].map((row) => ({
      id: row.id,
      updatedAt: isoDate(new Date(row.updatedAt.getTime() + 1)),
    })),
    skipped: [missing, draft.id, archived.id],
  });
  for (const original of [first, second]) {
    const current = (await repository.get(deps, original.id))!;
    expect(current.contentHtml).toContain(
      'alt="Nuevo &quot;alt&quot; &lt;&amp;&gt;"',
    );
    expect(current.contentHtml).toContain('width="100"');
    expect(current.contentHtml).toContain(image.r2Key);
    expect(current).toEqual({
      ...original,
      contentHtml: current.contentHtml,
      updatedBy: editor.user!.id,
      updatedAt: new Date(original.updatedAt.getTime() + 1),
    });
  }
  expect(await repository.get(deps, draft.id)).toEqual(draft);
  expect(await repository.get(deps, archived.id)).toEqual(archived);
  const after = await getPostBySlug(deps, first.slug);
  if (after?.kind === 'post')
    expect(after.post.contentHtml).toContain('&quot;alt&quot;');
  else throw new Error('Expected published post');
  const entries = await deps.db
    .select()
    .from(auditLog)
    .orderBy(auditLog.createdAt);
  expect(entries).toHaveLength(2);
  expect(entries).toEqual(
    expect.arrayContaining(
      [first, second].map((row) =>
        expect.objectContaining({
          userId: editor.user!.id,
          userEmail: editor.email,
          action: 'update',
          entityType: 'post',
          entityId: row.id,
          metadata: JSON.stringify({ change: 'content_rerendered' }),
        }),
      ),
    ),
  );
  const stale = await editor.request(
    `/api/admin/posts/${first.id}`,
    json(
      { title: 'Editor viejo', updatedAt: isoDate(first.updatedAt) },
      'PATCH',
    ),
  );
  expect(stale.status).toBe(409);
  expect(await stale.json()).toEqual({
    error: { code: 'EDIT_CONFLICT', message: ERROR_MESSAGES.EDIT_CONFLICT },
  });
  expect(await deps.db.select().from(auditLog)).toHaveLength(2);
  // Repeating the list creates versions/events, never duplicate entities.
  const repeat = await admin.request(path, json({ ids: [first.id] }));
  expect(repeat.status).toBe(200);
  expect(await deps.db.select().from(auditLog)).toHaveLength(3);
});

it.each([
  {},
  { ids: [] },
  { ids: Array.from({ length: 51 }, () => uuidv7()) },
  { ids: ['bad'] },
  { ids: [uuidv7()], contentHtml: '<b>client</b>' },
  { ids: [uuidv7()], contentJson: {} },
])('rejects invalid body %j', async (body) => {
  await expectError(
    await editor.request(path, json(body)),
    400,
    'VALIDATION_ERROR',
  );
});
it('rejects duplicates and extra query parameters', async () => {
  const id = uuidv7();
  await expectError(
    await editor.request(path, json({ ids: [id, id] })),
    400,
    'VALIDATION_ERROR',
  );
  await expectError(
    await editor.request(`${path}?extra=1`, json({ ids: [id] })),
    400,
    'VALIDATION_ERROR',
  );
  expect(await deps.db.select().from(auditLog)).toEqual([]);
});
it('accepts fifty IDs and skips all absent notes without an event', async () => {
  const ids = Array.from({ length: 50 }, () => uuidv7());
  const response = await editor.request(path, json({ ids }));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ updated: [], skipped: ids });
  expect(await deps.db.select().from(auditLog)).toEqual([]);
});
it('fails missing media as validation rather than skipping and preserves earlier independent commits', async () => {
  const image = await insertMedia({ altText: 'Alt' });
  const first = await seedPost(imageDoc(image.id));
  const broken = await seedPost(imageDoc(uuidv7()));
  await expectError(
    await editor.request(path, json({ ids: [first.id, broken.id] })),
    400,
    'VALIDATION_ERROR',
  );
  expect(await repository.get(deps, broken.id)).toEqual(broken);
  expect((await repository.get(deps, first.id))!.updatedAt.getTime()).toBe(
    first.updatedAt.getTime() + 1,
  );
  expect(await deps.db.select().from(auditLog)).toMatchObject([
    { entityId: first.id },
  ]);
});

const operations = ['rerender-posts'];
describe('rerender atomic HTTP audit (CA-19)', () => {
  it.each(operations)(
    '%s: audit failure rolls back post rerender',
    async () => {
      const image = await insertMedia({ altText: 'Nuevo' });
      const row = await seedPost(imageDoc(image.id));
      const before = await snapshot();
      await deps.env.DB.exec(
        "CREATE TRIGGER rerender_audit_failure BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'TEST_ONLY_audit_failure'); END",
      );
      try {
        await expectError(
          await editor.request(path, json({ ids: [row.id] })),
          500,
          'INTERNAL_ERROR',
        );
        expect(await snapshot()).toEqual(before);
      } finally {
        await deps.env.DB.exec('DROP TRIGGER rerender_audit_failure');
      }
    },
  );
});

it.each(['draft', 'deleted'] as const)(
  'classifies a lost CAS as skipped after concurrent %s without a loser event',
  async (state) => {
    const row = await seedPost({ type: 'doc', content: [] });
    const mutationSpy = vi.spyOn(repository, 'rerender');
    const get = repository.get;
    let reads = 0;
    const readSpy = vi
      .spyOn(repository, 'get')
      .mockImplementation(async (...args) => {
        const snapshot = await get(...args);
        if (++reads === 1) {
          if (state === 'deleted')
            await deps.db.delete(post).where(eq(post.id, row.id));
          // Keep the version unchanged: this independently tests the status guard.
          else
            await deps.db
              .update(post)
              .set({ status: 'draft', updatedAt: row.updatedAt })
              .where(eq(post.id, row.id));
        }
        return snapshot;
      });
    try {
      expect(
        await rerenderPosts(deps, editor.user!, { ids: [row.id] }),
      ).toEqual({ updated: [], skipped: [row.id] });
      expect(mutationSpy).toHaveBeenCalledTimes(1);
      expect(await deps.db.select().from(auditLog)).toEqual([]);
      expect(await get(deps, row.id)).toEqual(
        state === 'deleted' ? null : { ...row, status: 'draft' },
      );
    } finally {
      mutationSpy.mockRestore();
      readSpy.mockRestore();
    }
  },
);
it.each([false, true])(
  'retries once from the new published JSON, conflict on repeated loss=%s',
  async (loseAgain) => {
    const row = await seedPost({ type: 'doc', content: [] });
    const mutationSpy = vi.spyOn(repository, 'rerender');
    const get = repository.get;
    let reads = 0;
    const readSpy = vi
      .spyOn(repository, 'get')
      .mockImplementation(async (...args) => {
        const snapshot = await get(...args);
        reads++;
        if (reads === 1 || (loseAgain && reads === 2))
          await deps.db
            .update(post)
            .set({
              contentJson: JSON.stringify({
                type: 'doc',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Competidor' }],
                  },
                ],
              }),
              updatedAt: new Date(row.updatedAt.getTime() + reads),
            })
            .where(eq(post.id, row.id));
        return snapshot;
      });
    try {
      const fixed = { ...deps, now: () => new Date(0) };
      if (loseAgain)
        await expect(
          rerenderPosts(fixed, editor.user!, { ids: [row.id] }),
        ).rejects.toMatchObject({ code: 'EDIT_CONFLICT' });
      else {
        const result = await rerenderPosts(fixed, editor.user!, {
          ids: [row.id],
        });
        expect(result.updated).toEqual([
          {
            id: row.id,
            updatedAt: isoDate(new Date(row.updatedAt.getTime() + 2)),
          },
        ]);
        expect((await get(deps, row.id))!.contentHtml).toBe(
          '<p>Competidor</p>',
        );
      }
      expect(mutationSpy).toHaveBeenCalledTimes(2);
      expect(await deps.db.select().from(auditLog)).toHaveLength(
        loseAgain ? 0 : 1,
      );
      if (loseAgain) {
        expect((await get(deps, row.id))!.contentHtml).toBe(row.contentHtml);
        expect((await get(deps, row.id))!.updatedAt.getTime()).toBe(
          row.updatedAt.getTime() + 2,
        );
      }
    } finally {
      mutationSpy.mockRestore();
      readSpy.mockRestore();
    }
  },
);
