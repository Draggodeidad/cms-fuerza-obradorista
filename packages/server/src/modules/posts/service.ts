import type { AuthUser } from '@fo/shared/auth';
import {
  collectMediaIds,
  contentDocumentSchema,
  type ContentDocument,
} from '@fo/shared/content/schema';
import { isoDate } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import type { PaginatedResponse } from '@fo/shared/pagination';
import type {
  CreatePostInput,
  RerenderPostsInput,
  RerenderPostsResult,
  UpdatePostInput,
  PostsQuery,
  PostDetail,
  PostSummary,
  PostTransition,
  PublishRequirement,
} from '@fo/shared/schemas/posts';
import { slugify } from '@fo/shared/slug';
import type { Deps } from '../../env';
import { AppError } from '../../http/errors';
import { renderContent } from '../../content/render';
import { auditInsert } from '../audit/service';
import { getMediaByIds } from '../media/service';
import { toCategory } from './categories.service';
import * as repository from './repository';

async function toSummary(
  deps: Deps,
  row: repository.PostRow,
): Promise<PostSummary> {
  const [category, author, covers] = await Promise.all([
    repository.getCategory(deps, row.categoryId),
    row.authorId ? repository.getAuthor(deps, row.authorId) : null,
    getMediaByIds(deps, row.coverMediaId ? [row.coverMediaId] : []),
  ]);
  if (!category)
    throw new AppError(
      'NOT_FOUND',
      'No encontramos la categoría de esta nota.',
    );
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    status: row.status,
    isFeatured: row.isFeatured,
    cover: covers[0] ?? null,
    category: toCategory(category),
    author,
    publishedAt: row.publishedAt ? isoDate(row.publishedAt) : null,
    createdAt: isoDate(row.createdAt),
    updatedAt: isoDate(row.updatedAt),
  };
}
async function toDetail(
  deps: Deps,
  row: repository.PostRow,
): Promise<PostDetail> {
  return {
    ...(await toSummary(deps, row)),
    contentJson: contentDocumentSchema.parse(
      JSON.parse(row.contentJson) as unknown,
    ),
    contentHtml: row.contentHtml,
    coverMediaId: row.coverMediaId,
    categoryId: row.categoryId,
    authorId: row.authorId,
    updatedBy: row.updatedBy,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
  };
}
export async function getPost(
  deps: Deps,
  actor: AuthUser,
  id: string,
): Promise<PostDetail> {
  void actor;
  const row = await repository.get(deps, id);
  if (!row) throw new AppError('NOT_FOUND', 'No encontramos esta nota.');
  return toDetail(deps, row);
}
export async function listPosts(
  deps: Deps,
  actor: AuthUser,
  query: PostsQuery,
): Promise<PaginatedResponse<PostSummary>> {
  void actor;
  const [rows, total] = await Promise.all([
    repository.list(deps, query),
    repository.total(deps, query),
  ]);
  return {
    items: await Promise.all(rows.map((row) => toSummary(deps, row))),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}
async function prepareContent(
  deps: Deps,
  doc: ContentDocument,
  coverMediaId: string | null,
) {
  const ids = [
    ...new Set([
      ...collectMediaIds(doc),
      ...(coverMediaId ? [coverMediaId] : []),
    ]),
  ];
  const media = new Map(
    (await getMediaByIds(deps, ids)).map((item) => [item.id, item]),
  );
  const missing = ids.filter((id) => !media.has(id));
  if (missing.length)
    throw new AppError(
      'VALIDATION_ERROR',
      'Una o más imágenes ya no existen en la biblioteca.',
      { mediaIds: missing },
    );
  return {
    contentJson: JSON.stringify(doc),
    contentHtml: await renderContent(doc, {
      resolveMedia: (id) => media.get(id),
    }),
  };
}
async function requireCategory(deps: Deps, id: string) {
  if (!(await repository.getCategory(deps, id)))
    throw new AppError(
      'VALIDATION_ERROR',
      'Selecciona una categoría existente.',
      { fields: ['categoryId'] },
    );
}
async function availableSlug(deps: Deps, base: string) {
  let candidate = base.slice(0, 200).replace(/-+$/, '');
  for (let suffix = 2; await repository.slugExists(deps, candidate); suffix++) {
    const ending = `-${suffix}`;
    candidate = `${base.slice(0, 200 - ending.length).replace(/-+$/, '')}${ending}`;
  }
  return candidate;
}
export async function createPost(
  deps: Deps,
  actor: AuthUser,
  input: CreatePostInput,
): Promise<PostDetail> {
  const categoryId = input.categoryId ?? 'cat_noticia';
  await requireCategory(deps, categoryId);
  const content = await prepareContent(
    deps,
    input.contentJson ?? { type: 'doc', content: [] },
    input.coverMediaId ?? null,
  );
  const base = slugify(input.title ?? '') || 'nota';
  // A competing create may win between lookup and insert; retry only generated
  // slugs. The unique database constraint remains the final authority.
  for (;;) {
    const slug = input.slug ?? (await availableSlug(deps, base));
    if (input.slug && (await repository.slugExists(deps, slug)))
      throw new AppError('SLUG_TAKEN');
    const now = deps.now();
    const id = uuidv7();
    let row: repository.PostRow;
    try {
      const [rows] = await deps.db.batch([
        repository.insert(deps, {
          ...input,
          ...content,
          id,
          slug,
          title: input.title ?? '',
          categoryId,
          status: 'draft',
          authorId: actor.id,
          updatedBy: actor.id,
          createdAt: now,
          updatedAt: now,
        }),
        auditInsert(
          deps,
          {
            userId: actor.id,
            userEmail: actor.email,
            action: 'create',
            entityType: 'post',
            entityId: id,
            summary: 'Borrador de nota creado.',
          },
          { onlyIfChanged: true },
        ),
      ]);
      row = rows[0]!;
    } catch (error) {
      if (!repository.isSlugConstraint(error)) throw error;
      if (input.slug) throw new AppError('SLUG_TAKEN');
      continue;
    }
    return toDetail(deps, row);
  }
}
export async function updatePost(
  deps: Deps,
  actor: AuthUser,
  id: string,
  input: UpdatePostInput,
): Promise<PostDetail> {
  const current = await repository.get(deps, id);
  if (!current) throw new AppError('NOT_FOUND', 'No encontramos esta nota.');
  if (input.updatedAt !== isoDate(current.updatedAt))
    throw new AppError('EDIT_CONFLICT');
  const { updatedAt: expected, publishedAt, contentJson, ...fields } = input;
  void expected;
  if (publishedAt !== undefined && current.publishedAt === null)
    throw new AppError(
      'VALIDATION_ERROR',
      'La fecha solo puede corregirse después de la primera publicación.',
      { fields: ['publishedAt'] },
    );
  if (fields.categoryId !== undefined)
    await requireCategory(deps, fields.categoryId);
  if (
    fields.slug !== undefined &&
    fields.slug !== current.slug &&
    (await repository.slugExists(deps, fields.slug, id))
  )
    throw new AppError('SLUG_TAKEN');
  // Revalidate all existing media as well, even when only the title changes.
  const doc =
    contentJson ??
    contentDocumentSchema.parse(JSON.parse(current.contentJson) as unknown);
  const content = await prepareContent(
    deps,
    doc,
    fields.coverMediaId === undefined
      ? current.coverMediaId
      : fields.coverMediaId,
  );
  let row: repository.PostRow | null;
  try {
    const updatedAt = new Date(
      Math.max(deps.now().getTime(), current.updatedAt.getTime() + 1),
    );
    const mutation = repository.update(deps, current, {
      ...fields,
      ...(publishedAt === undefined
        ? {}
        : { publishedAt: new Date(publishedAt) }),
      ...content,
      updatedBy: actor.id,
      updatedAt,
    });
    const audit = auditInsert(
      deps,
      {
        userId: actor.id,
        userEmail: actor.email,
        action: 'update',
        entityType: 'post',
        entityId: id,
        summary: 'Nota actualizada.',
        metadata: {
          fields: Object.keys(input).filter((key) => key !== 'updatedAt'),
        },
      },
      { onlyIfChanged: true },
    );
    // changes() must observe the CAS UPDATE, including when it affects no rows.
    const rows =
      current.status === 'published' &&
      fields.slug !== undefined &&
      fields.slug !== current.slug
        ? (
            await deps.db.batch([
              repository.insertSlugRedirect(deps, current, updatedAt),
              mutation,
              audit,
            ])
          )[1]
        : (await deps.db.batch([mutation, audit]))[0];
    row = rows[0] ?? null;
  } catch (error) {
    if (repository.isSlugConstraint(error)) throw new AppError('SLUG_TAKEN');
    throw error;
  }
  if (!row) throw new AppError('EDIT_CONFLICT');
  return toDetail(deps, row);
}

async function requirePublishable(deps: Deps, row: repository.PostRow) {
  const missing: PublishRequirement[] = [];
  if (!row.title.trim()) missing.push({ field: 'title' });
  if (!row.excerpt.trim()) missing.push({ field: 'excerpt' });
  if (!(await repository.getCategory(deps, row.categoryId)))
    missing.push({ field: 'categoryId' });
  const doc = contentDocumentSchema.parse(
    JSON.parse(row.contentJson) as unknown,
  );
  const bodyIds = collectMediaIds(doc);
  const media = new Map(
    (
      await getMediaByIds(deps, [
        ...new Set([
          ...(row.coverMediaId ? [row.coverMediaId] : []),
          ...bodyIds,
        ]),
      ])
    ).map((item) => [item.id, item]),
  );
  if (!row.coverMediaId) missing.push({ field: 'coverMediaId' });
  else if (!media.get(row.coverMediaId)?.altText?.trim())
    missing.push({ field: 'cover.altText', mediaId: row.coverMediaId });
  for (const mediaId of bodyIds)
    if (!media.get(mediaId)?.altText?.trim())
      missing.push({ field: 'contentJson.images.altText', mediaId });
  if (missing.length)
    throw new AppError(
      'PUBLISH_REQUIREMENTS',
      'Completa los requisitos de la nota antes de publicarla.',
      { missing },
    );
  return renderContent(doc, { resolveMedia: (id) => media.get(id) });
}

export async function transitionPost(
  deps: Deps,
  actor: AuthUser,
  id: string,
  transition: PostTransition,
): Promise<PostDetail> {
  const current = await repository.get(deps, id);
  if (!current) throw new AppError('NOT_FOUND', 'No encontramos esta nota.');
  const allowed = {
    publish: current.status === 'draft',
    unpublish: current.status === 'published',
    archive: current.status === 'draft' || current.status === 'published',
    restore: current.status === 'archived',
  };
  if (!allowed[transition]) throw new AppError('INVALID_TRANSITION');
  const contentHtml =
    transition === 'publish'
      ? await requirePublishable(deps, current)
      : undefined;
  const now = deps.now();
  const status =
    transition === 'publish'
      ? 'published'
      : transition === 'archive'
        ? 'archived'
        : 'draft';
  const summaries = {
    publish: 'Nota publicada.',
    unpublish: 'Nota devuelta a borrador.',
    archive: 'Nota archivada.',
    restore: 'Nota restaurada como borrador.',
  };
  const [rows] = await deps.db.batch([
    repository.transition(deps, current, {
      ...(contentHtml === undefined ? {} : { contentHtml }),
      status,
      publishedAt:
        transition === 'publish'
          ? (current.publishedAt ?? now)
          : current.publishedAt,
      updatedBy: actor.id,
      updatedAt: new Date(
        Math.max(now.getTime(), current.updatedAt.getTime() + 1),
      ),
    }),
    auditInsert(
      deps,
      {
        userId: actor.id,
        userEmail: actor.email,
        action: transition === 'restore' ? 'update' : transition,
        entityType: 'post',
        entityId: id,
        summary: summaries[transition],
        metadata: { transition, from: current.status, to: status },
      },
      { onlyIfChanged: true },
    ),
  ]);
  const row = rows[0];
  if (!row)
    throw new AppError(
      'INVALID_TRANSITION',
      'La nota cambió durante la operación. Recarga e inténtalo de nuevo.',
    );
  return toDetail(deps, row);
}

export async function deletePost(
  deps: Deps,
  actor: AuthUser,
  id: string,
): Promise<void> {
  const [rows] = await deps.db.batch([
    repository.remove(deps, id),
    auditInsert(
      deps,
      {
        userId: actor.id,
        userEmail: actor.email,
        action: 'delete',
        entityType: 'post',
        entityId: id,
        summary: 'Nota eliminada definitivamente.',
      },
      { onlyIfChanged: true },
    ),
  ]);
  if (!rows[0]) throw new AppError('NOT_FOUND', 'No encontramos esta nota.');
}

/** Each post commits independently; an error can follow earlier committed IDs. */
export async function rerenderPosts(
  deps: Deps,
  actor: AuthUser,
  input: RerenderPostsInput,
): Promise<RerenderPostsResult> {
  const result: RerenderPostsResult = { updated: [], skipped: [] };
  for (const id of input.ids) {
    let current = await repository.get(deps, id);
    for (let attempt = 0; ; attempt++) {
      if (!current || current.status !== 'published') {
        result.skipped.push(id);
        break;
      }
      const doc = contentDocumentSchema.parse(
        JSON.parse(current.contentJson) as unknown,
      );
      const { contentHtml } = await prepareContent(deps, doc, null);
      const [rows] = await deps.db.batch([
        repository.rerender(deps, current, {
          contentHtml,
          updatedBy: actor.id,
          updatedAt: new Date(
            Math.max(deps.now().getTime(), current.updatedAt.getTime() + 1),
          ),
        }),
        auditInsert(
          deps,
          {
            userId: actor.id,
            userEmail: actor.email,
            action: 'update',
            entityType: 'post',
            entityId: id,
            summary: 'HTML de la nota actualizado.',
            metadata: { change: 'content_rerendered' },
          },
          { onlyIfChanged: true },
        ),
      ]);
      const row = rows[0];
      if (row) {
        result.updated.push({ id: row.id, updatedAt: isoDate(row.updatedAt) });
        break;
      }
      current = await repository.get(deps, id);
      if (current?.status === 'published' && attempt >= 1)
        throw new AppError('EDIT_CONFLICT');
    }
  }
  return result;
}
