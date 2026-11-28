import type { AuthUser } from '@fo/shared/auth';
import { isoDate, type MediaItem } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import { mediaUrl } from '@fo/shared/media';
import type {
  MediaPatch,
  MediaQuery,
  MediaUpload,
} from '@fo/shared/schemas/media';
import type { Deps } from '../../env';
import { AppError } from '../../http/errors';
import { record } from '../audit/service';
import { inspectImage, imageExtension } from './images';
import * as repository from './repository';

type MediaRow = Awaited<ReturnType<typeof repository.getMediaByIds>>[number];
function toItem(deps: Deps, row: MediaRow): MediaItem {
  return {
    ...row,
    url: mediaUrl(row.r2Key, deps.env.MEDIA_BASE_URL),
    thumbUrl: mediaUrl(row.thumbR2Key, deps.env.MEDIA_BASE_URL),
    createdAt: isoDate(row.createdAt),
    updatedAt: isoDate(row.updatedAt),
  };
}

export async function getMediaByIds(
  deps: Deps,
  ids: string[],
): Promise<MediaItem[]> {
  return (await repository.getMediaByIds(deps, ids)).map((row) =>
    toItem(deps, row),
  );
}

async function find(deps: Deps, id: string) {
  const [row] = await repository.getMediaByIds(deps, [id]);
  if (!row) throw new AppError('NOT_FOUND');
  return row;
}

export async function getMedia(deps: Deps, _actor: AuthUser, id: string) {
  return toItem(deps, await find(deps, id));
}

export async function listMedia(
  deps: Deps,
  _actor: AuthUser,
  query: MediaQuery,
) {
  const { items, total } = await repository.list(deps, query);
  return {
    items: items.map((row) => toItem(deps, row)),
    page: query.page,
    pageSize: query.pageSize,
    total,
  };
}

export async function uploadMedia(
  deps: Deps,
  actor: AuthUser,
  input: MediaUpload,
) {
  // Validate both before writing either object.
  const image = await inspectImage(input.image);
  const thumbnail = await inspectImage(input.thumbnail);
  const width = input.width ?? image.dimensions?.width;
  const height = input.height ?? image.dimensions?.height;
  if (!width || !height) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Indica el ancho y el alto de la imagen; no pudimos leerlos de su cabecera.',
    );
  }
  const id = uuidv7();
  const now = deps.now();
  const prefix = `media/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${id}`;
  const r2Key = `${prefix}.${imageExtension[image.mime]}`;
  const thumbR2Key = `${prefix}_thumb.${imageExtension[thumbnail.mime]}`;
  let created: MediaRow | undefined;
  try {
    await deps.media.put(r2Key, input.image, {
      httpMetadata: { contentType: image.mime },
    });
    await deps.media.put(thumbR2Key, input.thumbnail, {
      httpMetadata: { contentType: thumbnail.mime },
    });
    created = await repository.insert(deps, {
      id,
      r2Key,
      thumbR2Key,
      originalName: input.image.name,
      mimeType: image.mime,
      sizeBytes: input.image.size,
      width,
      height,
      altText: input.altText ?? '',
      credit: input.credit ?? null,
      uploadedBy: actor.id,
      createdAt: now,
      updatedAt: now,
    });
    await record(deps, {
      userId: actor.id,
      userEmail: actor.email,
      action: 'create',
      entityType: 'media',
      entityId: id,
      summary: 'Se subió una imagen a la biblioteca.',
    });
  } catch (error) {
    // Also compensate a failed audit write and a partially completed R2 upload.
    try {
      if (created) await repository.remove(deps, id);
    } finally {
      await deps.media.delete([r2Key, thumbR2Key]);
    }
    throw error;
  }
  return toItem(deps, created);
}

export async function patchMedia(
  deps: Deps,
  actor: AuthUser,
  id: string,
  patch: MediaPatch,
) {
  const row = await repository.update(deps, id, patch);
  if (!row) throw new AppError('NOT_FOUND');
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'update',
    entityType: 'media',
    entityId: id,
    summary: 'Se actualizaron los datos de una imagen.',
    metadata: { fields: Object.keys(patch) },
  });
  return toItem(deps, row);
}

export async function getMediaUsage(deps: Deps, _actor: AuthUser, id: string) {
  await find(deps, id);
  return repository.usage(deps, id);
}

export async function deleteMedia(deps: Deps, actor: AuthUser, id: string) {
  if (actor.role !== 'admin') throw new AppError('FORBIDDEN');
  const row = await find(deps, id);
  const uses = await repository.usage(deps, id);
  if (uses.length) throw new AppError('MEDIA_IN_USE', undefined, uses);
  await repository.remove(deps, id);
  await deps.media.delete([row.r2Key, row.thumbR2Key]);
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'delete',
    entityType: 'media',
    entityId: id,
    summary: 'Se eliminó una imagen de la biblioteca.',
  });
}

export async function getPublicMedia(deps: Deps, key: string) {
  // The mounted /media prefix is already the first segment of the full R2 key.
  const object = await deps.media.get(`media/${key}`);
  if (!object) throw new AppError('NOT_FOUND');
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return { body: object.body, headers };
}
