import type { AuthUser } from '@fo/shared/auth';
import { isoDate } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import type { PaginatedResponse } from '@fo/shared/pagination';
import type {
  CreateSocialLinkInput,
  SocialLinkItem,
  SocialQuery,
  UpdateSocialLinkInput,
} from '@fo/shared/schemas/social';
import type { Deps } from '../../env';
import { AppError } from '../../http/errors';
import { record } from '../audit/service';
import * as repository from './repository';

function toItem(row: repository.SocialLinkRow): SocialLinkItem {
  const { isVisible, createdAt, updatedAt, ...fields } = row;
  return {
    ...fields,
    visible: isVisible,
    createdAt: isoDate(createdAt),
    updatedAt: isoDate(updatedAt),
  };
}

export async function listSocialLinks(
  deps: Deps,
  actor: AuthUser,
  query: SocialQuery,
): Promise<PaginatedResponse<SocialLinkItem>> {
  void actor;
  const [rows, total] = await Promise.all([
    repository.list(deps, query),
    repository.total(deps),
  ]);
  return {
    items: rows.map(toItem),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}

export async function createSocialLink(
  deps: Deps,
  actor: AuthUser,
  input: CreateSocialLinkInput,
) {
  const now = deps.now();
  const row = await repository.insert(deps, {
    id: uuidv7(),
    platform: input.platform,
    url: input.url,
    label: input.label ?? null,
    handle: input.handle ?? null,
    isVisible: input.visible,
    sortOrder: await repository.nextOrder(deps),
    createdAt: now,
    updatedAt: now,
  });
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'create',
    entityType: 'social_link',
    entityId: row.id,
    summary: 'Creó una red social.',
  });
  return toItem(row);
}

export async function updateSocialLink(
  deps: Deps,
  actor: AuthUser,
  id: string,
  input: UpdateSocialLinkInput,
) {
  const row = await repository.update(deps, id, {
    ...(input.platform === undefined ? {} : { platform: input.platform }),
    ...(input.url === undefined ? {} : { url: input.url }),
    ...(input.label === undefined ? {} : { label: input.label }),
    ...(input.handle === undefined ? {} : { handle: input.handle }),
    ...(input.visible === undefined ? {} : { isVisible: input.visible }),
    updatedAt: deps.now(),
  });
  if (!row) throw new AppError('NOT_FOUND', 'No encontramos esta red social.');
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'update',
    entityType: 'social_link',
    entityId: id,
    summary: 'Actualizó una red social.',
    metadata: { fields: Object.keys(input) },
  });
  return toItem(row);
}

export async function deleteSocialLink(
  deps: Deps,
  actor: AuthUser,
  id: string,
) {
  const row = await repository.remove(deps, id);
  if (!row) throw new AppError('NOT_FOUND', 'No encontramos esta red social.');
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'delete',
    entityType: 'social_link',
    entityId: id,
    summary: 'Eliminó una red social.',
  });
}

export async function reorderSocialLinks(
  deps: Deps,
  actor: AuthUser,
  ids: string[],
) {
  const existing = await repository.listIds(deps);
  const requested = new Set(ids);
  if (
    requested.size !== ids.length ||
    existing.length !== ids.length ||
    existing.some((id) => !requested.has(id))
  ) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Incluye todas las redes sociales una sola vez para reordenarlas.',
    );
  }
  await repository.reorder(deps, ids, deps.now());
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'update',
    entityType: 'social_link',
    summary: 'Reordenó las redes sociales.',
    metadata: { change: 'order', ids },
  });
  return { ids };
}
