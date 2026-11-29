import type { AuthUser } from '@fo/shared/auth';
import { isoDate } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import type { PaginatedResponse } from '@fo/shared/pagination';
import type {
  AlbumDetail,
  AlbumSummary,
  AlbumsQuery,
  AlbumTransition,
  CreateAlbumInput,
  UpdateAlbumInput,
} from '@fo/shared/schemas/albums';
import { slugify } from '@fo/shared/slug';
import type { Deps } from '../../env';
import { AppError } from '../../http/errors';
import { auditInsert } from '../audit/service';
import { getMediaByIds } from '../media/service';
import * as repository from './repository';

async function requireAlbum(deps: Deps, id: string) {
  const row = await repository.get(deps, id);
  if (!row) throw new AppError('NOT_FOUND', 'No encontramos este álbum.');
  return row;
}
async function toSummary(
  deps: Deps,
  row: repository.AlbumRow,
): Promise<AlbumSummary> {
  const covers = await getMediaByIds(
    deps,
    row.coverMediaId ? [row.coverMediaId] : [],
  );
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    status: row.status,
    cover: covers[0] ?? null,
    eventDate: row.eventDate ? isoDate(row.eventDate) : null,
    location: row.location,
    publishedAt: row.publishedAt ? isoDate(row.publishedAt) : null,
    createdAt: isoDate(row.createdAt),
    updatedAt: isoDate(row.updatedAt),
  };
}
async function toDetail(
  deps: Deps,
  row: repository.AlbumRow,
): Promise<AlbumDetail> {
  const photos = await repository.photos(deps, row.id);
  const media = new Map(
    (
      await getMediaByIds(
        deps,
        photos.map((p) => p.mediaId),
      )
    ).map((item) => [item.id, item]),
  );
  return {
    ...(await toSummary(deps, row)),
    coverMediaId: row.coverMediaId,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
    photos: photos.map((photo) => {
      const item = media.get(photo.mediaId);
      if (!item)
        throw new AppError(
          'NOT_FOUND',
          'Una imagen de este álbum ya no existe.',
        );
      return { ...item, caption: photo.caption, sortOrder: photo.sortOrder };
    }),
  };
}
function nextVersion(deps: Deps, row: repository.AlbumRow, actor: AuthUser) {
  return {
    updatedAt: new Date(
      Math.max(deps.now().getTime(), row.updatedAt.getTime() + 1),
    ),
    updatedBy: actor.id,
  };
}
function audit(
  deps: Deps,
  actor: AuthUser,
  id: string,
  action: 'create' | 'update' | 'delete' | 'publish' | 'unpublish' | 'archive',
  summary: string,
  metadata?: Record<string, unknown>,
) {
  return auditInsert(
    deps,
    {
      userId: actor.id,
      userEmail: actor.email,
      entityType: 'album',
      entityId: id,
      action,
      summary,
      ...(metadata ? { metadata } : {}),
    },
    { onlyIfChanged: true },
  );
}
/** Photos keep the old version until the final album UPDATE. Audit observes
 * that UPDATE, and the returned album precedes audit's non-returning result. */
async function mutatePhotos(
  deps: Deps,
  statements: ReturnType<typeof repository.mutatePhotos>,
  auditStatement: ReturnType<typeof audit>,
) {
  const [first, ...rest] = statements;
  if (!first) throw new Error('Missing album mutation');
  const results = await deps.db.batch([first, ...rest, auditStatement]);
  const rows = results[statements.length - 1];
  // Only the album UPDATE uses RETURNING; photo and audit builders do not.
  if (!Array.isArray(rows)) throw new Error('Missing album RETURNING result');
  const row = rows[0];
  if (!row) throw new AppError('EDIT_CONFLICT');
  return row;
}
export async function listAlbums(
  deps: Deps,
  actor: AuthUser,
  query: AlbumsQuery,
): Promise<PaginatedResponse<AlbumSummary>> {
  void actor;
  const [rows, total] = await Promise.all([
    repository.list(deps, query),
    repository.total(deps, query),
  ]);
  return {
    items: await Promise.all(rows.map((r) => toSummary(deps, r))),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}
export async function getAlbum(deps: Deps, actor: AuthUser, id: string) {
  void actor;
  return toDetail(deps, await requireAlbum(deps, id));
}
async function availableSlug(deps: Deps, base: string) {
  let candidate = base;
  for (let suffix = 2; await repository.slugExists(deps, candidate); suffix++) {
    const ending = `-${suffix}`;
    candidate = `${base.slice(0, 200 - ending.length).replace(/-+$/, '')}${ending}`;
  }
  return candidate;
}
export async function createAlbum(
  deps: Deps,
  actor: AuthUser,
  input: CreateAlbumInput,
) {
  if (input.coverMediaId)
    throw new AppError(
      'VALIDATION_ERROR',
      'Primero agrega la portada a las fotos del álbum.',
      { fields: ['coverMediaId'] },
    );
  const base =
    slugify(input.title ?? '')
      .slice(0, 200)
      .replace(/-+$/, '') || 'album';
  for (;;) {
    const slug = input.slug ?? (await availableSlug(deps, base));
    if (input.slug && (await repository.slugExists(deps, slug)))
      throw new AppError('SLUG_TAKEN');
    const now = deps.now();
    const id = uuidv7();
    let row: repository.AlbumRow;
    try {
      const [rows] = await deps.db.batch([
        repository.insert(deps, {
          ...input,
          id,
          slug,
          title: input.title ?? '',
          status: 'draft',
          eventDate: input.eventDate ? new Date(input.eventDate) : null,
          createdBy: actor.id,
          updatedBy: actor.id,
          createdAt: now,
          updatedAt: now,
        }),
        audit(deps, actor, id, 'create', 'Borrador de álbum creado.'),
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
export async function updateAlbum(
  deps: Deps,
  actor: AuthUser,
  id: string,
  input: UpdateAlbumInput,
) {
  const current = await requireAlbum(deps, id);
  if (input.updatedAt !== isoDate(current.updatedAt))
    throw new AppError('EDIT_CONFLICT');
  const { updatedAt, eventDate, ...fields } = input;
  void updatedAt;
  if (
    fields.slug !== undefined &&
    fields.slug !== current.slug &&
    (await repository.slugExists(deps, fields.slug, id))
  )
    throw new AppError('SLUG_TAKEN');
  if (
    fields.coverMediaId &&
    !(await repository.photos(deps, id)).some(
      (p) => p.mediaId === fields.coverMediaId,
    )
  ) {
    throw new AppError(
      'VALIDATION_ERROR',
      'La portada debe ser una de las fotos del álbum.',
      { fields: ['coverMediaId'] },
    );
  }
  let row: repository.AlbumRow | null;
  try {
    const [rows] = await deps.db.batch([
      repository.update(deps, current, {
        ...fields,
        ...(eventDate === undefined
          ? {}
          : { eventDate: eventDate ? new Date(eventDate) : null }),
        ...nextVersion(deps, current, actor),
      }),
      audit(deps, actor, id, 'update', 'Álbum actualizado.', {
        fields: Object.keys(input).filter((key) => key !== 'updatedAt'),
      }),
    ]);
    row = rows[0] ?? null;
  } catch (error) {
    if (repository.isSlugConstraint(error)) throw new AppError('SLUG_TAKEN');
    throw error;
  }
  if (!row) throw new AppError('EDIT_CONFLICT');
  return toDetail(deps, row);
}
export async function transitionAlbum(
  deps: Deps,
  actor: AuthUser,
  id: string,
  transition: AlbumTransition,
) {
  const current = await requireAlbum(deps, id);
  const allowed = {
    publish: current.status === 'draft',
    unpublish: current.status === 'published',
    archive: current.status === 'draft' || current.status === 'published',
    restore: current.status === 'archived',
  };
  if (!allowed[transition]) throw new AppError('INVALID_TRANSITION');
  if (transition === 'publish') {
    const photos = await repository.photos(deps, id);
    const media = await getMediaByIds(
      deps,
      photos.map((p) => p.mediaId),
    );
    const missing: { field: string; mediaId?: string }[] = [];
    if (!photos.length) missing.push({ field: 'photos' });
    for (const photo of photos) {
      const item = media.find((m) => m.id === photo.mediaId);
      if (!item?.altText.trim())
        missing.push({ field: 'altText', mediaId: photo.mediaId });
    }
    if (missing.length)
      throw new AppError(
        'PUBLISH_REQUIREMENTS',
        'Agrega al menos una foto y texto alternativo en todas las imágenes.',
        { missing },
      );
  }
  const status =
    transition === 'publish'
      ? 'published'
      : transition === 'archive'
        ? 'archived'
        : 'draft';
  const summaries = {
    publish: 'Álbum publicado.',
    unpublish: 'Álbum devuelto a borrador.',
    archive: 'Álbum archivado.',
    restore: 'Álbum restaurado como borrador.',
  };
  const [rows] = await deps.db.batch([
    repository.update(
      deps,
      current,
      {
        status,
        publishedAt:
          transition === 'publish'
            ? (current.publishedAt ?? deps.now())
            : current.publishedAt,
        ...nextVersion(deps, current, actor),
      },
      current.status,
    ),
    audit(
      deps,
      actor,
      id,
      transition === 'restore' ? 'update' : transition,
      summaries[transition],
      { transition },
    ),
  ]);
  const row = rows[0];
  if (!row) throw new AppError('EDIT_CONFLICT');
  return toDetail(deps, row);
}
export async function deleteAlbum(deps: Deps, actor: AuthUser, id: string) {
  const current = await requireAlbum(deps, id);
  const [rows] = await deps.db.batch([
    repository.remove(deps, current),
    audit(deps, actor, id, 'delete', 'Álbum eliminado definitivamente.'),
  ]);
  if (!rows[0]) throw new AppError('EDIT_CONFLICT');
}
export async function addPhotos(
  deps: Deps,
  actor: AuthUser,
  id: string,
  mediaIds: string[],
) {
  const current = await requireAlbum(deps, id);
  const photos = await repository.photos(deps, id);
  const media = await getMediaByIds(deps, mediaIds);
  const missing = mediaIds.filter(
    (mediaId) => !media.some((m) => m.id === mediaId),
  );
  if (missing.length)
    throw new AppError(
      'VALIDATION_ERROR',
      'Una o más imágenes ya no existen en la biblioteca.',
      { mediaIds: missing },
    );
  if (mediaIds.some((mediaId) => photos.some((p) => p.mediaId === mediaId)))
    throw new AppError(
      'VALIDATION_ERROR',
      'Una imagen seleccionada ya está en el álbum.',
    );
  const row = await mutatePhotos(
    deps,
    repository.mutatePhotos(deps, current, nextVersion(deps, current, actor), {
      kind: 'add',
      mediaIds,
      startOrder: Math.max(-1, ...photos.map((p) => p.sortOrder)) + 1,
      createdAt: deps.now(),
    }),
    audit(deps, actor, id, 'update', 'Fotos agregadas al álbum.', {
      change: 'photos_add',
      mediaIds,
    }),
  );
  return toDetail(deps, row);
}
export async function orderPhotos(
  deps: Deps,
  actor: AuthUser,
  id: string,
  mediaIds: string[],
) {
  const current = await requireAlbum(deps, id);
  const photos = await repository.photos(deps, id);
  if (
    new Set(mediaIds).size !== mediaIds.length ||
    mediaIds.length !== photos.length ||
    photos.some((p) => !mediaIds.includes(p.mediaId))
  ) {
    throw new AppError(
      'VALIDATION_ERROR',
      'El orden debe incluir exactamente todas las fotos del álbum.',
    );
  }
  const row = await mutatePhotos(
    deps,
    repository.mutatePhotos(deps, current, nextVersion(deps, current, actor), {
      kind: 'order',
      mediaIds,
    }),
    audit(deps, actor, id, 'update', 'Fotos del álbum reordenadas.', {
      change: 'photos_order',
      mediaIds,
    }),
  );
  return toDetail(deps, row);
}
export async function updatePhoto(
  deps: Deps,
  actor: AuthUser,
  id: string,
  mediaId: string,
  caption: string,
) {
  const current = await requireAlbum(deps, id);
  if (!(await repository.photos(deps, id)).some((p) => p.mediaId === mediaId))
    throw new AppError('NOT_FOUND', 'Esta foto no está en el álbum.');
  const row = await mutatePhotos(
    deps,
    repository.mutatePhotos(deps, current, nextVersion(deps, current, actor), {
      kind: 'caption',
      mediaId,
      caption,
    }),
    audit(deps, actor, id, 'update', 'Pie de foto actualizado.', {
      change: 'photo_caption',
      mediaId,
    }),
  );
  return toDetail(deps, row);
}
export async function removePhoto(
  deps: Deps,
  actor: AuthUser,
  id: string,
  mediaId: string,
) {
  const current = await requireAlbum(deps, id);
  if (!(await repository.photos(deps, id)).some((p) => p.mediaId === mediaId))
    throw new AppError('NOT_FOUND', 'Esta foto no está en el álbum.');
  const row = await mutatePhotos(
    deps,
    repository.mutatePhotos(
      deps,
      current,
      {
        ...nextVersion(deps, current, actor),
        ...(current.coverMediaId === mediaId ? { coverMediaId: null } : {}),
      },
      { kind: 'remove', mediaId },
    ),
    audit(deps, actor, id, 'update', 'Foto quitada del álbum.', {
      change: 'photo_remove',
      mediaId,
    }),
  );
  return toDetail(deps, row);
}
