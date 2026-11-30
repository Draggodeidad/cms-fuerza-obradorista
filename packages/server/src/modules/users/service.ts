import type { AuthUser } from '@fo/shared/auth';
import { isoDate } from '@fo/shared/dto';
import type { PaginatedResponse } from '@fo/shared/pagination';
import type {
  ChangeUserRoleInput,
  CreateUserInput,
  ResetUserPasswordInput,
  UserItem,
  UsersQuery,
} from '@fo/shared/schemas/users';
import { APIError } from 'better-auth/api';
import { createAuth } from '../../auth/better-auth';
import type { Deps } from '../../env';
import { AppError } from '../../http/errors';
import { record } from '../audit/service';
import * as repository from './repository';

function requireAdmin(actor: AuthUser) {
  if (actor.role !== 'admin') throw new AppError('FORBIDDEN');
}
function toItem(row: repository.UserRow): UserItem {
  // Explicit allowlist: never return account/session/2FA data from auth APIs.
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    banned: row.banned,
    twoFactorEnabled: row.twoFactorEnabled,
    mustChangePassword: row.mustChangePassword,
    createdAt: isoDate(row.createdAt),
    updatedAt: isoDate(row.updatedAt),
  };
}
async function requireUser(deps: Deps, id: string) {
  const row = await repository.get(deps, id);
  if (!row) throw new AppError('NOT_FOUND', 'No encontramos esta cuenta.');
  return row;
}
async function protectActiveAdmin(deps: Deps, row: repository.UserRow) {
  if (
    row.role === 'admin' &&
    !row.banned &&
    (await repository.activeAdminCount(deps)) <= 1
  )
    throw new AppError('LAST_ADMIN');
}
function forbidSelf(actor: AuthUser, id: string) {
  if (actor.id === id) throw new AppError('SELF_ACTION_FORBIDDEN');
}
async function callAuth<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof APIError) {
      if (error.statusCode === 404) throw new AppError('NOT_FOUND');
      if (error.statusCode === 401) throw new AppError('UNAUTHENTICATED');
      if (error.statusCode === 403) throw new AppError('FORBIDDEN');
      if (error.body?.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL')
        throw new AppError('CONFLICT', 'Ya existe una cuenta con este correo.');
      if (error.statusCode === 400)
        throw new AppError(
          'VALIDATION_ERROR',
          'No se pudo actualizar la cuenta con estos datos.',
        );
    }
    throw error;
  }
}
export async function listUsers(
  deps: Deps,
  actor: AuthUser,
  query: UsersQuery,
): Promise<PaginatedResponse<UserItem>> {
  requireAdmin(actor);
  const [rows, total] = await Promise.all([
    repository.list(deps, query),
    repository.total(deps, query),
  ]);
  return {
    items: rows.map(toItem),
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}
export async function createUser(
  deps: Deps,
  actor: AuthUser,
  input: CreateUserInput,
  headers: Headers,
): Promise<UserItem> {
  requireAdmin(actor);
  const created = await callAuth(() =>
    deps.getAuth().api.createUser({
      headers,
      body: {
        ...input,
        data: { mustChangePassword: true },
      },
    }),
  );
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'create',
    entityType: 'user',
    entityId: created.user.id,
    summary: 'Cuenta creada con contraseña temporal.',
  });
  return toItem(await requireUser(deps, created.user.id));
}
/**
 * Isolated adapter guard used only for role/ban operations; the shared auth
 * instance stays unchanged. Better Auth
 * still checks the actor, runs its user hooks and revokes sessions. Its final
 * user UPDATE is delegated to our repository to enforce the invariant in SQL.
 */
async function removalAuth(
  deps: Deps,
  id: string,
  changes: Parameters<typeof repository.guardedRemoval>[2],
) {
  const auth = createAuth(deps);
  const context = await auth.$context;
  const update = context.adapter.update.bind(context.adapter);
  context.adapter.update = async <T>(
    input: Parameters<typeof update>[0],
  ): Promise<T | null> => {
    if (input.model !== 'user') return update<T>(input);
    // These internal endpoints update only their validated target's user row.
    const row = await repository.guardedRemoval(deps, id, changes);
    if (!row) throw new AppError('LAST_ADMIN');
    return row as T;
  };
  return auth;
}
export async function changeUserRole(
  deps: Deps,
  actor: AuthUser,
  id: string,
  input: ChangeUserRoleInput,
  headers: Headers,
): Promise<UserItem> {
  requireAdmin(actor);
  forbidSelf(actor, id);
  const current = await requireUser(deps, id);
  if (input.role !== 'admin') await protectActiveAdmin(deps, current);
  const auth =
    input.role === 'admin'
      ? deps.getAuth()
      : await removalAuth(deps, id, {
          role: input.role,
          updatedAt: deps.now(),
        });
  await callAuth(() =>
    auth.api.setRole({
      headers,
      body: { userId: id, role: input.role },
    }),
  );
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'role_change',
    entityType: 'user',
    entityId: id,
    summary: 'Rol de cuenta actualizado.',
    metadata: { from: current.role, to: input.role },
  });
  return toItem(await requireUser(deps, id));
}
export async function banUser(
  deps: Deps,
  actor: AuthUser,
  id: string,
  headers: Headers,
): Promise<UserItem> {
  requireAdmin(actor);
  forbidSelf(actor, id);
  await protectActiveAdmin(deps, await requireUser(deps, id));
  const auth = await removalAuth(deps, id, {
    banned: true,
    banReason: 'Cuenta bloqueada por administración.',
    banExpires: null,
    updatedAt: deps.now(),
  });
  await callAuth(() =>
    auth.api.banUser({
      headers,
      body: { userId: id, banReason: 'Cuenta bloqueada por administración.' },
    }),
  );
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'ban',
    entityType: 'user',
    entityId: id,
    summary: 'Cuenta bloqueada; sesiones revocadas.',
  });
  return toItem(await requireUser(deps, id));
}
export async function unbanUser(
  deps: Deps,
  actor: AuthUser,
  id: string,
  headers: Headers,
): Promise<UserItem> {
  requireAdmin(actor);
  await requireUser(deps, id);
  await callAuth(() =>
    deps.getAuth().api.unbanUser({ headers, body: { userId: id } }),
  );
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'unban',
    entityType: 'user',
    entityId: id,
    summary: 'Cuenta desbloqueada.',
  });
  return toItem(await requireUser(deps, id));
}
export async function resetUserPassword(
  deps: Deps,
  actor: AuthUser,
  id: string,
  input: ResetUserPasswordInput,
  headers: Headers,
): Promise<UserItem> {
  requireAdmin(actor);
  await requireUser(deps, id);
  const auth = deps.getAuth();
  // Mark the gate before changing credentials: a partial failure stays closed.
  await callAuth(() =>
    auth.api.adminUpdateUser({
      headers,
      body: { userId: id, data: { mustChangePassword: true } },
    }),
  );
  await callAuth(() =>
    auth.api.setUserPassword({
      headers,
      body: { userId: id, newPassword: input.password },
    }),
  );
  await callAuth(() =>
    auth.api.revokeUserSessions({ headers, body: { userId: id } }),
  );
  await record(deps, {
    userId: actor.id,
    userEmail: actor.email,
    action: 'update',
    entityType: 'user',
    entityId: id,
    summary: 'Contraseña temporal restablecida; sesiones revocadas.',
    metadata: { change: 'password_reset' },
  });
  return toItem(await requireUser(deps, id));
}
