import { user } from '@fo/db';
import { and, eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import * as repository from '../../src/modules/users/repository';
import { asAdmin, installTurnstileMock } from '../helpers/auth';
import { testDeps } from '../helpers/db';

const deps = testDeps();
let mock: ReturnType<typeof installTurnstileMock>;
beforeAll(() => {
  mock = installTurnstileMock();
});
afterAll(() => mock.mockRestore());

it.each(['role', 'ban'] as const)(
  'carrera HTTP de dos admins: %s devuelve un éxito y un 409 LAST_ADMIN',
  async (operation) => {
    const actors = [await asAdmin(), await asAdmin()];
    const ids = actors.map((actor) => actor.user!.id);
    const guardedRemoval = repository.guardedRemoval;
    let arrivals = 0;
    let release!: () => void;
    let reject!: (error: Error) => void;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const bothAuthorized = new Promise<void>((resolve, rejectPromise) => {
      release = resolve;
      reject = rejectPromise;
    });
    const guard = vi
      .spyOn(repository, 'guardedRemoval')
      .mockImplementation(async (...args) => {
        // Better Auth has authorized the actor before calling this adapter
        // method. Hold both requests immediately before the real SQL UPDATE.
        if (++arrivals === 1) {
          timeout = setTimeout(
            () => reject(new Error('Both requests must reach the SQL guard')),
            2_000,
          );
        }
        if (arrivals === 2) {
          clearTimeout(timeout);
          release();
        }
        await bothAuthorized;
        return guardedRemoval(...args);
      });
    try {
      expect(await repository.activeAdminCount(deps)).toBe(2);
      expect(actors.every((actor) => actor.user!.twoFactorEnabled)).toBe(true);
      const responses = await Promise.all(
        actors.map((actor, index) =>
          actor.request(`/api/admin/users/${ids[1 - index]}/${operation}`, {
            method: operation === 'role' ? 'PUT' : 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(
              operation === 'role' ? { role: 'editor' } : {},
            ),
          }),
        ),
      );
      expect(arrivals).toBe(2);
      expect(guard).toHaveBeenCalledTimes(2);
      expect(guard.mock.calls.map(([, id]) => id).sort()).toEqual(
        [...ids].sort(),
      );
      expect(responses.map((response) => response.status).sort()).toEqual([
        200, 409,
      ]);
      const loser = responses.find((response) => response.status === 409)!;
      expect(await loser.json()).toMatchObject({
        error: { code: 'LAST_ADMIN' },
      });
      const winner = responses.find((response) => response.status === 200)!;
      expect(await winner.json()).toMatchObject(
        operation === 'role' ? { role: 'editor' } : { banned: true },
      );
      const remaining = await deps.db
        .select()
        .from(user)
        .where(and(eq(user.role, 'admin'), eq(user.banned, false)));
      expect(remaining).toHaveLength(1);
      expect(ids).toContain(remaining[0]!.id);
    } finally {
      clearTimeout(timeout);
      release();
      guard.mockRestore();
      await deps.db.delete(user).where(inArray(user.id, ids));
    }
  },
  15_000,
);
