import { auditLog, category, post, postSlugRedirect, user } from '@fo/db';
import { isoDate } from '@fo/shared/dto';
import { uuidv7, uuidSchema } from '@fo/shared/ids';
import type {
  PostDetail,
  CategoryItem,
  PostSummary,
} from '@fo/shared/schemas/posts';
import type { PaginatedResponse } from '@fo/shared/pagination';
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
import * as repository from '../../src/modules/posts/repository';
import { updatePost } from '../../src/modules/posts/service';

const deps = testDeps();
const anon = asAnon();
let editor: AuthFixture;
let admin: AuthFixture;
let unconfigured: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
const emptyDoc = { type: 'doc', content: [] };
const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

async function create(body: Record<string, unknown> = {}, actor = editor) {
  const response = await actor.request('/api/admin/posts', json('POST', body));
  expect(response.status).toBe(201);
  return (await response.json()) as PostDetail;
}
async function published(slug = `publicada-${uuidv7()}`) {
  const id = uuidv7();
  await deps.db.insert(post).values({
    id,
    slug,
    title: 'Publicada',
    categoryId: 'cat_noticia',
    status: 'published',
    publishedAt: new Date(0),
    contentJson: JSON.stringify(emptyDoc),
    authorId: editor.user!.id,
  });
  return (await repository.get(deps, id))!;
}
async function expectCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}

beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  unconfigured = await asAdminWithout2FA();
}, 120_000);
afterAll(() => mock.mockRestore());

describe('posts permissions, every endpoint', () => {
  for (const role of [
    'anonymous',
    'editor',
    'admin',
    'adminWithout2FA',
  ] as const) {
    it(`${role}: list/create/read/update posts and list/rename categories`, async () => {
      const actor = {
        anonymous: anon,
        editor,
        admin,
        adminWithout2FA: unconfigured,
      }[role];
      const row = await create({ title: `Permisos ${role}` });
      const categories = await deps.db.select().from(category);
      const cat = categories[0]!;
      const requests: [string, RequestInit | undefined, boolean][] = [
        ['/api/admin/posts', undefined, false],
        [
          '/api/admin/posts',
          json('POST', { title: `Creación ${role}` }),
          false,
        ],
        [`/api/admin/posts/${row.id}`, undefined, false],
        [
          `/api/admin/posts/${row.id}`,
          json('PATCH', { title: 'Editada', updatedAt: row.updatedAt }),
          false,
        ],
        ['/api/admin/categories', undefined, false],
        [
          `/api/admin/categories/${cat.id}`,
          json('PATCH', {
            name: 'Nombre autorizado',
            updatedAt: isoDate(cat.updatedAt),
          }),
          true,
        ],
      ];
      for (const [path, init, adminOnly] of requests) {
        const response = await actor.request(path, init);
        if (role === 'anonymous')
          await expectCode(response, 401, 'UNAUTHENTICATED');
        else if (role === 'adminWithout2FA')
          await expectCode(response, 403, 'TWO_FACTOR_REQUIRED');
        else if (role === 'editor' && adminOnly)
          await expectCode(response, 403, 'FORBIDDEN');
        else expect(response.ok).toBe(true);
      }
    });
  }
});

describe('posts CA-12', () => {
  it('creates incomplete drafts with UUID v7, default category, ISO dates and author summary', async () => {
    const row = await create({ title: 'Sólo un título' });
    expect(uuidSchema.safeParse(row.id).success).toBe(true);
    expect(row).toMatchObject({
      title: 'Sólo un título',
      slug: 'solo-un-titulo',
      status: 'draft',
      excerpt: '',
      contentJson: emptyDoc,
      contentHtml: '',
      cover: null,
      publishedAt: null,
      category: { id: 'cat_noticia' },
      author: { id: editor.user!.id, email: editor.email, role: 'editor' },
    });
    expect(row.updatedAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
    const blank = await create();
    expect(blank.title).toBe('');
    expect(blank.slug).toMatch(/^nota(?:-\d+)?$/);
    expect((await editor.request(`/api/admin/posts/${row.id}`)).status).toBe(
      200,
    );
  });

  it('generates accent-free slugs with successive suffixes and rejects explicit duplicates', async () => {
    const title = `Árbol, México y reunión ${uuidv7()}`;
    const first = await create({ title });
    expect(first.slug).toMatch(/^arbol-mexico-y-reunion-/);
    expect((await create({ title })).slug).toBe(`${first.slug}-2`);
    expect((await create({ title })).slug).toBe(`${first.slug}-3`);
    await expectCode(
      await editor.request(
        '/api/admin/posts',
        json('POST', { slug: first.slug }),
      ),
      409,
      'SLUG_TAKEN',
    );
    const other = await create({ title: 'Otro título' });
    await expectCode(
      await editor.request(
        `/api/admin/posts/${other.id}`,
        json('PATCH', { slug: first.slug, updatedAt: other.updatedAt }),
      ),
      409,
      'SLUG_TAKEN',
    );
  });

  it('supports simultaneous generated slugs without exposing database conflicts', async () => {
    const title = `Concurrente ${uuidv7()}`;
    const responses = await Promise.all(
      Array.from({ length: 3 }, () =>
        editor.request('/api/admin/posts', json('POST', { title })),
      ),
    );
    expect(responses.map((r) => r.status)).toEqual([201, 201, 201]);
    const rows = await Promise.all(
      responses.map((r) => r.json() as Promise<PostDetail>),
    );
    expect(new Set(rows.map((r) => r.slug)).size).toBe(3);
  });

  it('filters q, status and category together, paginates up to 50 and counts all matches', async () => {
    const token = `Filtro-${uuidv7()}`;
    for (let i = 0; i < 3; i++)
      await create({ title: `${token} ${i}`, categoryId: 'cat_comunicado' });
    await create({ title: token, categoryId: 'cat_noticia' });
    const live = await published();
    await deps.db
      .update(post)
      .set({ title: token, categoryId: 'cat_comunicado' })
      .where(eq(post.id, live.id));
    const path = `/api/admin/posts?q=${token}&status=draft&category=cat_comunicado&page=2&pageSize=2`;
    const page = (await (
      await editor.request(path)
    ).json()) as PaginatedResponse<PostSummary>;
    expect(page).toMatchObject({ total: 3, page: 2, pageSize: 2 });
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({
      status: 'draft',
      category: { id: 'cat_comunicado' },
    });
    const full = (await (
      await editor.request(`/api/admin/posts?q=${token}&pageSize=50`)
    ).json()) as PaginatedResponse<PostSummary>;
    expect(full.items).toHaveLength(5);
    const beyond = (await (
      await editor.request(`/api/admin/posts?q=${token}&page=99`)
    ).json()) as PaginatedResponse<PostSummary>;
    expect(beyond.items).toEqual([]);
    for (const query of [
      'pageSize=51',
      'page=0',
      'status=invalid',
      'pageSize=1.5',
    ])
      await expectCode(
        await editor.request(`/api/admin/posts?${query}`),
        400,
        'VALIDATION_ERROR',
      );
  });

  it('rejects missing/stale tokens and atomically permits only one writer, even with a fixed clock', async () => {
    const row = await create({ title: 'Concurrencia' });
    const path = `/api/admin/posts/${row.id}`;
    await expectCode(
      await editor.request(path, json('PATCH', { title: 'Sin token' })),
      409,
      'EDIT_CONFLICT',
    );
    const fixed = testDeps({ now: () => new Date(row.updatedAt) });
    const results = await Promise.allSettled([
      updatePost(fixed, editor.user!, row.id, {
        title: 'Ganadora A',
        updatedAt: row.updatedAt,
      }),
      updatePost(fixed, editor.user!, row.id, {
        title: 'Ganadora B',
        updatedAt: row.updatedAt,
      }),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((r) => r.status === 'rejected');
    expect(rejected?.status === 'rejected' && rejected.reason).toMatchObject({
      code: 'EDIT_CONFLICT',
    });
    const saved = await repository.get(deps, row.id);
    expect(saved!.updatedAt.getTime()).toBe(
      new Date(row.updatedAt).getTime() + 1,
    );
    await expectCode(
      await editor.request(
        path,
        json('PATCH', { title: 'Vieja', updatedAt: row.updatedAt }),
      ),
      409,
      'EDIT_CONFLICT',
    );
  });

  it('creates redirects for published slug changes, keeps them reserved, and does not redirect drafts', async () => {
    const live = await published();
    const slug = `${live.slug}-nuevo`;
    const response = await editor.request(
      `/api/admin/posts/${live.id}`,
      json('PATCH', { slug, updatedAt: isoDate(live.updatedAt) }),
    );
    expect(response.status).toBe(200);
    const [redirect] = await deps.db
      .select()
      .from(postSlugRedirect)
      .where(eq(postSlugRedirect.oldSlug, live.slug));
    expect(redirect).toMatchObject({ oldSlug: live.slug, postId: live.id });
    await expectCode(
      await editor.request(
        '/api/admin/posts',
        json('POST', { slug: live.slug }),
      ),
      409,
      'SLUG_TAKEN',
    );
    const draft = await create({ title: 'Sin redirección' });
    expect(
      (
        await editor.request(
          `/api/admin/posts/${draft.id}`,
          json('PATCH', {
            slug: `${draft.slug}-nuevo`,
            updatedAt: draft.updatedAt,
          }),
        )
      ).status,
    ).toBe(200);
    expect(
      await deps.db
        .select()
        .from(postSlugRedirect)
        .where(eq(postSlugRedirect.postId, draft.id)),
    ).toEqual([]);
  });

  it('a stale published writer adds no redirect and cannot overwrite the winner', async () => {
    const live = await published();
    const expected = isoDate(live.updatedAt);
    const results = await Promise.allSettled(
      ['a', 'b'].map((suffix) =>
        updatePost(deps, editor.user!, live.id, {
          slug: `${live.slug}-${suffix}`,
          updatedAt: expected,
        }),
      ),
    );
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(
      await deps.db
        .select()
        .from(postSlugRedirect)
        .where(eq(postSlugRedirect.postId, live.id)),
    ).toHaveLength(1);
  });

  it('validates and renders content, serializes media IDs compactly and returns a full cover', async () => {
    const media = await insertMedia({ altText: 'Reunión & comunidad' });
    const contentJson = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: '<script>alert(1)</script>' }],
        },
        {
          type: 'image',
          attrs: { mediaId: media.id, caption: 'Pie <seguro>' },
        },
      ],
    };
    const row = await create({
      title: 'Contenido',
      contentJson,
      coverMediaId: media.id,
    });
    expect(row.contentJson).toEqual(contentJson);
    expect(row.contentHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(row.contentHtml).toContain('Pie &lt;seguro&gt;');
    expect(row.contentHtml).toContain('Reunión &amp; comunidad');
    expect(row.cover).toMatchObject({ id: media.id, width: 100, height: 80 });
    expect((await repository.get(deps, row.id))!.contentJson).toContain(
      `"mediaId":"${media.id}"`,
    );
    const updated = await editor.request(
      `/api/admin/posts/${row.id}`,
      json('PATCH', {
        contentJson: emptyDoc,
        coverMediaId: null,
        updatedAt: row.updatedAt,
      }),
    );
    expect(updated.status).toBe(200);
    expect(await updated.json()).toMatchObject({
      contentJson: emptyDoc,
      contentHtml: '',
      cover: null,
    });
    for (const body of [
      { contentHtml: '<b>no</b>' },
      { contentJson: '<p>no</p>' },
      { contentJson: { type: 'doc', content: [{ type: 'script' }] } },
      { status: 'published' },
      { publishedAt: isoDate(0) },
    ])
      await expectCode(
        await editor.request('/api/admin/posts', json('POST', body)),
        400,
        'VALIDATION_ERROR',
      );
  });

  it('rejects missing cover and body media on create and patch with details, without mutations', async () => {
    const missing = uuidv7();
    const row = await create({ title: 'Medios faltantes' });
    for (const fields of [
      { coverMediaId: missing },
      {
        contentJson: {
          type: 'doc',
          content: [{ type: 'image', attrs: { mediaId: missing } }],
        },
      },
    ]) {
      for (const [path, init] of [
        ['/api/admin/posts', json('POST', fields)],
        [
          `/api/admin/posts/${row.id}`,
          json('PATCH', { ...fields, updatedAt: row.updatedAt }),
        ],
      ] as const) {
        const response = await editor.request(path, init);
        expect(response.status).toBe(400);
        expect(await response.json()).toMatchObject({
          error: { code: 'VALIDATION_ERROR', details: { mediaIds: [missing] } },
        });
      }
    }
    expect(isoDate((await repository.get(deps, row.id))!.updatedAt)).toBe(
      row.updatedAt,
    );
    await expectCode(
      await editor.request(
        '/api/admin/posts',
        json('POST', { categoryId: 'missing' }),
      ),
      400,
      'VALIDATION_ERROR',
    );
  });

  it('lists the three fixed categories, only renames, detects stale/missing tokens and audits changes', async () => {
    const items = (await (
      await editor.request('/api/admin/categories')
    ).json()) as CategoryItem[];
    expect(items.map((r) => r.id)).toEqual([
      'cat_noticia',
      'cat_comunicado',
      'cat_actualizacion',
    ]);
    const cat = items[1]!;
    const path = `/api/admin/categories/${cat.id}`;
    await expectCode(
      await admin.request(path, json('PATCH', { name: 'Sin token' })),
      409,
      'EDIT_CONFLICT',
    );
    const updated = await admin.request(
      path,
      json('PATCH', {
        name: 'Comunicados oficiales',
        updatedAt: cat.updatedAt,
      }),
    );
    expect(updated.status).toBe(200);
    expect(await updated.json()).toMatchObject({
      id: cat.id,
      name: 'Comunicados oficiales',
      slug: cat.slug,
      sortOrder: cat.sortOrder,
    });
    await expectCode(
      await admin.request(
        path,
        json('PATCH', { name: 'Vieja', updatedAt: cat.updatedAt }),
      ),
      409,
      'EDIT_CONFLICT',
    );
    await expectCode(
      await admin.request(
        path,
        json('PATCH', {
          name: 'Otra',
          slug: 'nuevo',
          updatedAt: cat.updatedAt,
        }),
      ),
      400,
      'VALIDATION_ERROR',
    );
    const entries = await deps.db
      .select()
      .from(auditLog)
      .where(
        and(eq(auditLog.entityType, 'category'), eq(auditLog.entityId, cat.id)),
      );
    expect(
      entries.some((e) => e.action === 'update' && e.userId === admin.user!.id),
    ).toBe(true);
    expect(
      (
        await admin.request(
          '/api/admin/categories',
          json('POST', { name: 'Nueva' }),
        )
      ).status,
    ).toBe(404);
  });

  it('audits successful create/update with actor snapshot, without auditing rejected edits', async () => {
    const row = await create({ title: 'Auditoría' });
    expect(
      (
        await editor.request(
          `/api/admin/posts/${row.id}`,
          json('PATCH', { title: 'Auditada', updatedAt: row.updatedAt }),
        )
      ).status,
    ).toBe(200);
    await expectCode(
      await editor.request(
        `/api/admin/posts/${row.id}`,
        json('PATCH', { title: 'Rechazada', updatedAt: row.updatedAt }),
      ),
      409,
      'EDIT_CONFLICT',
    );
    const entries = await deps.db
      .select()
      .from(auditLog)
      .where(eq(auditLog.entityId, row.id));
    expect(entries.map((e) => e.action).sort()).toEqual(['create', 'update']);
    expect(
      entries.every(
        (e) =>
          e.userId === editor.user!.id &&
          e.userEmail === editor.email &&
          e.entityType === 'post',
      ),
    ).toBe(true);
  });

  it('returns null authors after removal and never exposes private user fields', async () => {
    const live = await published();
    await deps.db
      .update(post)
      .set({ authorId: null })
      .where(eq(post.id, live.id));
    const response = await editor.request(`/api/admin/posts/${live.id}`);
    expect(((await response.json()) as PostDetail).author).toBeNull();
    const row = await create();
    expect(Object.keys(row.author!).sort()).toEqual([
      'email',
      'id',
      'name',
      'role',
    ]);
    expect(
      (
        await deps.db.select().from(user).where(eq(user.id, editor.user!.id))
      )[0],
    ).toBeDefined();
  });

  it('validates params/query/body and returns NOT_FOUND for missing valid IDs', async () => {
    await expectCode(
      await editor.request('/api/admin/posts/not-a-uuid'),
      400,
      'VALIDATION_ERROR',
    );
    await expectCode(
      await editor.request(`/api/admin/posts/${uuidv7()}`),
      404,
      'NOT_FOUND',
    );
    await expectCode(
      await editor.request(
        `/api/admin/posts/${uuidv7()}`,
        json('PATCH', { updatedAt: isoDate(0) }),
      ),
      404,
      'NOT_FOUND',
    );
    await expectCode(
      await admin.request(
        '/api/admin/categories/missing',
        json('PATCH', { name: 'Nueva', updatedAt: isoDate(0) }),
      ),
      404,
      'NOT_FOUND',
    );
    await expectCode(
      await editor.request('/api/admin/posts?unknown=yes'),
      400,
      'VALIDATION_ERROR',
    );
    await expectCode(
      await editor.request('/api/admin/posts', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{',
      }),
      400,
      'VALIDATION_ERROR',
    );
  });
});
