import type { AuthUser } from '@fo/shared/auth';
import { isoDate } from '@fo/shared/dto';
import type {
  CategoryItem,
  RenameCategoryInput,
} from '@fo/shared/schemas/posts';
import type { Deps } from '../../env';
import { AppError } from '../../http/errors';
import { auditInsert } from '../audit/service';
import * as repository from './categories.repository';

export function toCategory(
  row: NonNullable<Awaited<ReturnType<typeof repository.get>>>,
): CategoryItem {
  return {
    ...row,
    createdAt: isoDate(row.createdAt),
    updatedAt: isoDate(row.updatedAt),
  };
}
export async function listCategories(deps: Deps, _actor: AuthUser) {
  void _actor;
  return (await repository.list(deps)).map(toCategory);
}
export async function renameCategory(
  deps: Deps,
  actor: AuthUser,
  id: string,
  input: RenameCategoryInput,
) {
  const current = await repository.get(deps, id);
  if (!current)
    throw new AppError('NOT_FOUND', 'No encontramos esta categoría.');
  if (input.updatedAt !== isoDate(current.updatedAt))
    throw new AppError('EDIT_CONFLICT');
  const [rows] = await deps.db.batch([
    repository.rename(
      deps,
      id,
      current.updatedAt,
      input.name,
      new Date(Math.max(deps.now().getTime(), current.updatedAt.getTime() + 1)),
    ),
    auditInsert(
      deps,
      {
        userId: actor.id,
        userEmail: actor.email,
        action: 'update',
        entityType: 'category',
        entityId: id,
        summary: 'Categoría renombrada.',
        metadata: { fields: ['name'] },
      },
      { onlyIfChanged: true },
    ),
  ]);
  const row = rows[0];
  if (!row) throw new AppError('EDIT_CONFLICT');
  return toCategory(row);
}
