import { isoDate, type MediaItem } from '@fo/shared/dto';
import { mediaUrl } from '@fo/shared/media';
import type { Deps } from '../../env';
import * as repository from './repository';

export async function getMediaByIds(
  deps: Deps,
  ids: string[],
): Promise<MediaItem[]> {
  const rows = await repository.getMediaByIds(deps, ids);
  return rows.map((row) => ({
    ...row,
    url: mediaUrl(row.r2Key, deps.env.MEDIA_BASE_URL),
    thumbUrl: mediaUrl(row.thumbR2Key, deps.env.MEDIA_BASE_URL),
    createdAt: isoDate(row.createdAt),
    updatedAt: isoDate(row.updatedAt),
  }));
}
