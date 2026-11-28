import type { PublicMedia } from '@fo/shared/schemas/public';
import type { Deps } from '../env';
import { getMediaByIds } from '../modules/media/service';

export async function getPublicMediaByIds(
  deps: Deps,
  ids: (string | null)[],
): Promise<Map<string, PublicMedia>> {
  const rows = await getMediaByIds(
    deps,
    ids.filter((id): id is string => id !== null),
  );
  return new Map(
    rows.map((row) => [
      row.id,
      {
        id: row.id,
        url: row.url,
        thumbUrl: row.thumbUrl,
        width: row.width,
        height: row.height,
        altText: row.altText,
        credit: row.credit,
      },
    ]),
  );
}
