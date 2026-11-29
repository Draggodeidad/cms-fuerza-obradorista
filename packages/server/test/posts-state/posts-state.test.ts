import { auditLog, media, post, postSlugRedirect } from '@fo/db';
import { isoDate } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import type { PostStatus } from '@fo/shared/enums';
import type { ContentDocument } from '@fo/shared/content/schema';
import {
  updatePostSchema,
  type PostDetail,
  type PostTransition,
} from '@fo/shared/schemas/posts';
import { eq } from 'drizzle-orm';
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
import * as repository from '../../src/modules/posts/repository';
import { transitionPost } from '../../src/modules/posts/service';
import { getPostBySlug } from '../../src/modules/posts/public-service';

const deps = testDeps();
const anon = asAnon();
let editor: AuthFixture;
let admin: AuthFixture;
let unconfigured: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
let coverId: string;
const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
async function create(body: Record<string, unknown> = {}) {
  const response = await editor.request('/api/admin/posts', json('POST', body));
  expect(response.status).toBe(201);
  return (await response.json()) as PostDetail;
}
async function ready(status: PostStatus = 'draft') {
  const row = await create({
    title: 'Nota completa',
    excerpt: 'Resumen',
    coverMediaId: coverId,
  });
  if (status !== 'draft') {
    await deps.db
      .update(post)
      .set({ status, publishedAt: status === 'published' ? new Date(0) : null })
      .where(eq(post.id, row.id));
  }
  return row;
}
async function action(id: string, transition: PostTransition, actor = editor) {
  return actor.request(
    `/api/admin/posts/${id}/${transition}`,
    json('POST', {}),
  );
}
async function expectCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}
async function entries(id: string) {
  return deps.db.select().from(auditLog).where(eq(auditLog.entityId, id));
}

beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  unconfigured = await asAdminWithout2FA();
  coverId = (await insertMedia({ altText: 'Asamblea de la comunidad' })).id;
});
afterAll(() => mock.mockRestore());

describe('posts-state permissions per endpoint', () => {
  for (const role of [
    'anonymous',
    'editor',
    'admin',
    'adminWithout2FA',
  ] as const) {
    it(`${role}: publish, unpublish, archive, restore, delete and PATCH publishedAt`, async () => {
      const actor = {
        anonymous: anon,
        editor,
        admin,
        adminWithout2FA: unconfigured,
      }[role];
      for (const [transition, status] of [
        ['publish', 'draft'],
        ['unpublish', 'published'],
        ['archive', 'draft'],
        ['restore', 'archived'],
      ] as const) {
        const row = await ready(status);
        const response = await action(row.id, transition, actor);
        if (role === 'anonymous')
          await expectCode(response, 401, 'UNAUTHENTICATED');
        else if (role === 'adminWithout2FA')
          await expectCode(response, 403, 'TWO_FACTOR_REQUIRED');
        else {
          expect(response.status).toBe(200);
          expect(await response.json()).toMatchObject({
            id: row.id,
            updatedBy: actor.user!.id,
          });
        }
      }
      const row = await ready('published');
      const stored = (await repository.get(deps, row.id))!;
      const corrected = await actor.request(
        `/api/admin/posts/${row.id}`,
        json('PATCH', {
          updatedAt: isoDate(stored.updatedAt),
          publishedAt: isoDate(1),
        }),
      );
      const removed = await actor.request(`/api/admin/posts/${row.id}`, {
        method: 'DELETE',
      });
      if (role === 'anonymous') {
        await expectCode(corrected, 401, 'UNAUTHENTICATED');
        await expectCode(removed, 401, 'UNAUTHENTICATED');
      } else if (role === 'adminWithout2FA') {
        await expectCode(corrected, 403, 'TWO_FACTOR_REQUIRED');
        await expectCode(removed, 403, 'TWO_FACTOR_REQUIRED');
      } else {
        expect(corrected.status).toBe(200);
        expect(await corrected.json()).toMatchObject({
          publishedAt: isoDate(1),
        });
        if (role === 'editor') await expectCode(removed, 403, 'FORBIDDEN');
        else expect(removed.status).toBe(204);
      }
    });
  }
});

describe('posts-state transitions and publication requirements', () => {
  const destinations: Record<
    PostTransition,
    Partial<Record<PostStatus, PostStatus>>
  > = {
    publish: { draft: 'published' },
    unpublish: { published: 'draft' },
    archive: { draft: 'archived', published: 'archived' },
    restore: { archived: 'draft' },
  };
  for (const status of ['draft', 'published', 'archived'] as const) {
    for (const transition of [
      'publish',
      'unpublish',
      'archive',
      'restore',
    ] as const) {
      it(`${status} + ${transition}`, async () => {
        const row = await ready(status);
        const before = (await repository.get(deps, row.id))!;
        const response = await action(row.id, transition);
        const destination = destinations[transition][status];
        if (!destination) {
          await expectCode(response, 409, 'INVALID_TRANSITION');
          expect(await repository.get(deps, row.id)).toEqual(before);
          expect(await entries(row.id)).toHaveLength(1); // create only
        } else {
          expect(response.status).toBe(200);
          const saved = (await response.json()) as PostDetail;
          expect(saved.status).toBe(destination);
          expect(new Date(saved.updatedAt).getTime()).toBeGreaterThan(
            before.updatedAt.getTime(),
          );
          if (transition === 'publish')
            expect(saved.publishedAt).not.toBeNull();
          else
            expect(saved.publishedAt).toBe(
              before.publishedAt && isoDate(before.publishedAt),
            );
          const logs = await entries(row.id);
          const log = logs.find(
            (e) =>
              e.action === (transition === 'restore' ? 'update' : transition),
          );
          expect(log).toMatchObject({
            userId: editor.user!.id,
            userEmail: editor.email,
            entityType: 'post',
          });
          expect(JSON.parse(log!.metadata!)).toEqual({
            transition,
            from: status,
            to: destination,
          });
        }
      });
    }
  }

  it('returns every missing requirement in a stable list without changing or auditing the note', async () => {
    const row = await create();
    const response = await action(row.id, 'publish');
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: {
        code: 'PUBLISH_REQUIREMENTS',
        details: {
          missing: [
            { field: 'title' },
            { field: 'excerpt' },
            { field: 'coverMediaId' },
          ],
        },
      },
    });
    expect((await repository.get(deps, row.id))!.status).toBe('draft');
    expect((await repository.get(deps, row.id))!.publishedAt).toBeNull();
    expect(await entries(row.id)).toHaveLength(1);
  });

  it('checks whitespace alt text in the cover and ALL nested body images, deduplicated in document order', async () => {
    const blank = await insertMedia({ altText: '   ' });
    const absent = await insertMedia({ altText: '' });
    const valid = await insertMedia({ altText: 'Texto correcto' });
    const contentJson: ContentDocument = {
      type: 'doc',
      content: [
        { type: 'image', attrs: { mediaId: blank.id } },
        {
          type: 'blockquote',
          content: [
            {
              type: 'bulletList',
              content: [
                {
                  type: 'listItem',
                  content: [
                    { type: 'paragraph' },
                    { type: 'image', attrs: { mediaId: absent.id } },
                    { type: 'image', attrs: { mediaId: blank.id } },
                    { type: 'image', attrs: { mediaId: valid.id } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };
    const row = await create({
      title: 'Con imágenes',
      excerpt: 'Resumen',
      coverMediaId: blank.id,
      contentJson,
    });
    const response = await action(row.id, 'publish');
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: {
        code: 'PUBLISH_REQUIREMENTS',
        details: {
          missing: [
            { field: 'cover.altText', mediaId: blank.id },
            { field: 'contentJson.images.altText', mediaId: blank.id },
            { field: 'contentJson.images.altText', mediaId: absent.id },
          ],
        },
      },
    });
    await deps.db
      .update(media)
      .set({ altText: 'Texto corregido' })
      .where(eq(media.id, blank.id));
    await deps.db
      .update(media)
      .set({ altText: 'Otra imagen' })
      .where(eq(media.id, absent.id));
    const published = await action(row.id, 'publish');
    expect(published.status).toBe(200);
    const saved = (await published.json()) as PostDetail;
    const detail = await editor.request(`/api/admin/posts/${row.id}`);
    expect(detail.status).toBe(200);
    const stored = (await detail.json()) as PostDetail;
    const publicResult = await getPostBySlug(deps, row.slug);
    expect(publicResult?.kind).toBe('post');
    if (publicResult?.kind !== 'post') throw new Error('Expected public post');
    for (const html of [
      saved.contentHtml,
      stored.contentHtml,
      publicResult.post.contentHtml,
    ]) {
      expect(
        [...html.matchAll(/ alt="([^"]*)"/g)].map((match) => match[1]),
      ).toEqual([
        'Texto corregido',
        'Otra imagen',
        'Texto corregido',
        'Texto correcto',
      ]);
    }
  });

  it('preserves the first publishedAt through unpublish, archive, restore and republish with a fixed clock', async () => {
    const row = await ready();
    const fixed = testDeps({ now: () => new Date(0) });
    for (const transition of [
      'publish',
      'unpublish',
      'publish',
      'archive',
      'restore',
      'publish',
    ] as const) {
      const result = await transitionPost(
        fixed,
        editor.user!,
        row.id,
        transition,
      );
      expect(result.publishedAt).toBe(isoDate(0));
    }
  });

  it('corrects publishedAt in every previously published state, validates dates and requires a current token', async () => {
    const never = await ready();
    await expectCode(
      await editor.request(
        `/api/admin/posts/${never.id}`,
        json('PATCH', { publishedAt: isoDate(0), updatedAt: never.updatedAt }),
      ),
      400,
      'VALIDATION_ERROR',
    );
    const first = (await (
      await action(never.id, 'publish')
    ).json()) as PostDetail;
    for (const fields of [
      { publishedAt: isoDate(0) },
      { publishedAt: isoDate(0), updatedAt: never.updatedAt },
    ])
      await expectCode(
        await editor.request(
          `/api/admin/posts/${never.id}`,
          json('PATCH', fields),
        ),
        409,
        'EDIT_CONFLICT',
      );
    for (const value of [
      null,
      '',
      'ayer',
      '1970-01-01',
      '1970-01-01T00:00:00+00:00',
    ]) {
      await expectCode(
        await editor.request(
          `/api/admin/posts/${never.id}`,
          json('PATCH', { publishedAt: value, updatedAt: first.updatedAt }),
        ),
        400,
        'VALIDATION_ERROR',
      );
    }
    for (const status of ['published', 'draft', 'archived'] as const) {
      await deps.db.update(post).set({ status }).where(eq(post.id, never.id));
      const current = (await repository.get(deps, never.id))!;
      const response = await editor.request(
        `/api/admin/posts/${never.id}`,
        json('PATCH', {
          publishedAt: isoDate(42),
          updatedAt: isoDate(current.updatedAt),
        }),
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        status,
        publishedAt: isoDate(42),
      });
    }
    await action(never.id, 'restore');
    const republished = await action(never.id, 'publish');
    expect(await republished.json()).toMatchObject({
      publishedAt: isoDate(42),
    });
    const log = (await entries(never.id)).find(
      (e) =>
        e.action === 'update' &&
        JSON.parse(e.metadata!).fields?.includes('publishedAt'),
    );
    expect(log).toBeDefined();
  });

  it('allows only one simultaneous publication and audits only the winner', async () => {
    const row = await ready();
    const results = await Promise.allSettled([
      transitionPost(deps, editor.user!, row.id, 'publish'),
      transitionPost(deps, admin.user!, row.id, 'publish'),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((r) => r.status === 'rejected');
    expect(rejected?.status === 'rejected' && rejected.reason).toMatchObject({
      code: 'INVALID_TRANSITION',
    });
    expect(
      (await entries(row.id)).filter((e) => e.action === 'publish'),
    ).toHaveLength(1);
  });

  it('atomically checks state even if the timestamp is equal, and checks content snapshot when state is unchanged', async () => {
    const row = await ready();
    const stale = (await repository.get(deps, row.id))!;
    await deps.db
      .update(post)
      .set({ status: 'archived', updatedAt: stale.updatedAt })
      .where(eq(post.id, row.id));
    expect(
      await repository.transition(deps, stale, {
        status: 'published',
        publishedAt: new Date(0),
      }),
    ).toEqual([]);
    await deps.db
      .update(post)
      .set({
        status: 'draft',
        title: '',
        updatedAt: new Date(stale.updatedAt.getTime() + 1),
      })
      .where(eq(post.id, row.id));
    expect(
      await repository.transition(deps, stale, {
        status: 'published',
        publishedAt: new Date(0),
      }),
    ).toEqual([]);
    expect((await repository.get(deps, row.id))!.status).toBe('draft');
  });
});

describe('posts-state deletion, validation and T10 slug regression', () => {
  it('rejects explicit slugs of 201 characters on POST and PATCH, and publicly reads a published slug of 200', async () => {
    const tooLong = 's'.repeat(201);
    await expectCode(
      await editor.request('/api/admin/posts', json('POST', { slug: tooLong })),
      400,
      'VALIDATION_ERROR',
    );
    const row = await create({
      title: 'Slug de longitud máxima',
      slug: 's'.repeat(200),
      excerpt: 'Resumen',
      coverMediaId: coverId,
    });
    await expectCode(
      await editor.request(
        `/api/admin/posts/${row.id}`,
        json('PATCH', { slug: tooLong, updatedAt: row.updatedAt }),
      ),
      400,
      'VALIDATION_ERROR',
    );
    expect((await action(row.id, 'publish')).status).toBe(200);
    expect(await getPostBySlug(deps, row.slug)).toMatchObject({
      kind: 'post',
      post: { slug: row.slug, title: row.title },
    });
  });

  it('permanently deletes posts and redirects, preserves audit entries, media rows and R2', async () => {
    const image = await insertMedia({ altText: 'Conservar' });
    await deps.media.put(image.r2Key, 'test image');
    await deps.media.put(image.thumbR2Key, 'test thumbnail');
    const row = await create({
      title: 'Borrar',
      excerpt: 'Resumen',
      coverMediaId: image.id,
      contentJson: {
        type: 'doc',
        content: [{ type: 'image', attrs: { mediaId: image.id } }],
      },
    });
    await action(row.id, 'publish');
    const current = (await repository.get(deps, row.id))!;
    const changed = await editor.request(
      `/api/admin/posts/${row.id}`,
      json('PATCH', {
        slug: `${row.slug}-nuevo`,
        updatedAt: isoDate(current.updatedAt),
      }),
    );
    expect(changed.status).toBe(200);
    expect(
      await deps.db
        .select()
        .from(postSlugRedirect)
        .where(eq(postSlugRedirect.postId, row.id)),
    ).toHaveLength(1);
    const removed = await admin.request(`/api/admin/posts/${row.id}`, {
      method: 'DELETE',
    });
    expect(removed.status).toBe(204);
    expect(await removed.text()).toBe('');
    expect(await repository.get(deps, row.id)).toBeNull();
    expect(
      await deps.db
        .select()
        .from(postSlugRedirect)
        .where(eq(postSlugRedirect.postId, row.id)),
    ).toEqual([]);
    expect(
      await deps.db.select().from(media).where(eq(media.id, image.id)),
    ).toHaveLength(1);
    expect(await deps.media.get(image.r2Key)).not.toBeNull();
    expect(await deps.media.get(image.thumbR2Key)).not.toBeNull();
    const logs = await entries(row.id);
    expect(logs.map((e) => e.action).sort()).toEqual([
      'create',
      'delete',
      'publish',
      'update',
    ]);
    expect(logs.find((e) => e.action === 'delete')).toMatchObject({
      userId: admin.user!.id,
      userEmail: admin.email,
      entityType: 'post',
    });
    await expectCode(
      await admin.request(`/api/admin/posts/${row.id}`, { method: 'DELETE' }),
      404,
      'NOT_FOUND',
    );
    await expectCode(
      await editor.request(`/api/admin/posts/${row.id}`),
      404,
      'NOT_FOUND',
    );
  });

  it('validates params, query and transition bodies and handles missing resources', async () => {
    for (const transition of [
      'publish',
      'unpublish',
      'archive',
      'restore',
    ] as const) {
      await expectCode(
        await action('invalid', transition),
        400,
        'VALIDATION_ERROR',
      );
      await expectCode(await action(uuidv7(), transition), 404, 'NOT_FOUND');
      await expectCode(
        await editor.request(
          `/api/admin/posts/${uuidv7()}/${transition}?unknown=1`,
          json('POST', {}),
        ),
        400,
        'VALIDATION_ERROR',
      );
      for (const body of [{ status: 'published' }, null, []])
        await expectCode(
          await editor.request(
            `/api/admin/posts/${uuidv7()}/${transition}`,
            json('POST', body),
          ),
          400,
          'VALIDATION_ERROR',
        );
    }
    await expectCode(
      await admin.request('/api/admin/posts/invalid', { method: 'DELETE' }),
      400,
      'VALIDATION_ERROR',
    );
    await expectCode(
      await admin.request(`/api/admin/posts/${uuidv7()}?unknown=1`, {
        method: 'DELETE',
      }),
      400,
      'VALIDATION_ERROR',
    );
    await expectCode(
      await admin.request(`/api/admin/posts/${uuidv7()}`, { method: 'DELETE' }),
      404,
      'NOT_FOUND',
    );
  });

  it('keeps generated slugs within 200 characters including suffixes, and accepts them on PATCH', async () => {
    for (const title of [
      'a'.repeat(300),
      `${'b'.repeat(197)} ${'c'.repeat(102)}`,
      `${'d'.repeat(199)} e`,
    ]) {
      const first = await create({ title });
      const second = await create({ title });
      const third = await create({ title });
      for (const slug of [first.slug, second.slug, third.slug]) {
        expect(slug.length).toBeLessThanOrEqual(200);
        expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      }
      if (title.startsWith('a')) expect(first.slug).toHaveLength(200);
      expect(second.slug.endsWith('-2')).toBe(true);
      expect(third.slug.endsWith('-3')).toBe(true);
      expect(new Set([first.slug, second.slug, third.slug]).size).toBe(3);
      expect(
        updatePostSchema.safeParse({
          slug: second.slug,
          updatedAt: second.updatedAt,
        }).success,
      ).toBe(true);
      expect(
        (
          await editor.request(
            `/api/admin/posts/${second.id}`,
            json('PATCH', { slug: second.slug, updatedAt: second.updatedAt }),
          )
        ).status,
      ).toBe(200);
    }
  });
});
