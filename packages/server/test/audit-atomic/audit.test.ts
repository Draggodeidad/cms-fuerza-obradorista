import { auditLog, socialLink, user } from '@fo/db';
import { uuidv7 } from '@fo/shared/ids';
import { and, count, eq, sql } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { auditInsert, type AuditEntry } from '../../src/modules/audit/service';
import { insertUser, testDeps } from '../helpers/db';

const clock = new Date(1_700_000_000_123);
const deps = testDeps({ now: () => clock });

beforeEach(async () => {
  await deps.db.delete(auditLog);
  await deps.db.delete(socialLink);
  await deps.db.delete(user);
});

function linkValues(id = uuidv7()) {
  return {
    id,
    platform: 'website' as const,
    url: 'https://example.test',
    label: 'Original',
    createdAt: clock,
    updatedAt: clock,
  };
}

function entry(
  entityId: string,
  overrides: Partial<AuditEntry> = {},
): AuditEntry {
  return {
    userId: null,
    userEmail: 'admin@example.test',
    action: 'update',
    entityType: 'social_link',
    entityId,
    ...overrides,
  };
}

async function insertLink() {
  const [row] = await deps.db
    .insert(socialLink)
    .values(linkValues())
    .returning();
  return row!;
}

describe('auditInsert builders on migrated D1 tables (CA-19)', () => {
  it('builds synchronously without writing, then batches an unconditional insert', async () => {
    const audit = auditInsert(deps, entry(uuidv7()));
    expect(audit).not.toBeInstanceOf(Promise);
    expect(await deps.db.select().from(auditLog)).toEqual([]);
    await deps.db.batch([audit]);
    const [row] = await deps.db.select().from(auditLog);
    expect(row).toMatchObject({
      userId: null,
      userEmail: 'admin@example.test',
      action: 'update',
      entityType: 'social_link',
      summary: null,
      metadata: null,
      ipAddress: null,
      createdAt: clock,
    });
    expect(row?.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });

  it('audits the winning guarded UPDATE RETURNING with encoded date, JSON and email snapshot', async () => {
    const actor = await insertUser();
    const original = await insertLink();
    const summary = "Se cambió 'sitio'; DROP TABLE audit_log; --";
    const metadata = { fields: ['label'], note: "' ? ;" };
    const audit = auditInsert(
      deps,
      entry(original.id, {
        userId: actor.id,
        userEmail: actor.email,
        summary,
        metadata,
        ipAddress: '192.0.2.1',
      }),
      { onlyIfChanged: true },
    );
    expect(await deps.db.select().from(auditLog)).toEqual([]);
    const [rows] = await deps.db.batch([
      deps.db
        .update(socialLink)
        .set({ label: 'Nuevo', updatedAt: new Date(clock.getTime() + 1) })
        .where(
          and(
            eq(socialLink.id, original.id),
            eq(socialLink.updatedAt, original.updatedAt),
          ),
        )
        .returning(),
      audit,
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.label).toBe('Nuevo');
    const [row] = await deps.db.select().from(auditLog);
    expect(row).toMatchObject({
      userId: actor.id,
      userEmail: actor.email,
      action: 'update',
      entityType: 'social_link',
      entityId: original.id,
      summary,
      metadata: JSON.stringify(metadata),
      ipAddress: '192.0.2.1',
      createdAt: clock,
    });
    const stored = await deps.env.DB.prepare(
      'SELECT created_at FROM audit_log WHERE id = ?',
    )
      .bind(row!.id)
      .first('created_at');
    expect(stored).toBe(clock.getTime());
    expect(row?.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/);
    await deps.db.delete(user).where(eq(user.id, actor.id));
    expect(await deps.db.select().from(auditLog)).toMatchObject([
      { userId: null, userEmail: actor.email },
    ]);
  });

  it.each([false, true])(
    'zero-row UPDATE emits no audit (earlier batch INSERT: %s)',
    async (earlierInsert) => {
      const original = await insertLink();
      const mutation = deps.db
        .update(socialLink)
        .set({ label: 'Perdedor' })
        .where(
          and(
            eq(socialLink.id, original.id),
            eq(socialLink.updatedAt, new Date(0)),
          ),
        )
        .returning();
      const audit = auditInsert(deps, entry(original.id), {
        onlyIfChanged: true,
      });
      const unrelated = linkValues();
      const rows = earlierInsert
        ? (
            await deps.db.batch([
              deps.db.insert(socialLink).values(unrelated),
              mutation,
              audit,
            ])
          )[1]
        : (await deps.db.batch([mutation, audit]))[0];
      expect(rows).toEqual([]);
      expect(await deps.db.select().from(auditLog)).toEqual([]);
      expect(
        await deps.db
          .select()
          .from(socialLink)
          .where(eq(socialLink.id, original.id)),
      ).toEqual([original]);
      if (earlierInsert) {
        expect(
          await deps.db
            .select()
            .from(socialLink)
            .where(eq(socialLink.id, unrelated.id)),
        ).toHaveLength(1);
      }
    },
  );

  it('audits DELETE without selecting from the deleted entity; repeated DELETE emits nothing', async () => {
    const original = await insertLink();
    const remove = () =>
      deps.db.batch([
        deps.db
          .delete(socialLink)
          .where(eq(socialLink.id, original.id))
          .returning(),
        auditInsert(deps, entry(original.id, { action: 'delete' }), {
          onlyIfChanged: true,
        }),
      ]);
    expect((await remove())[0]).toEqual([original]);
    expect((await remove())[0]).toEqual([]);
    expect(await deps.db.select().from(socialLink)).toEqual([]);
    expect(await deps.db.select().from(auditLog)).toMatchObject([
      {
        entityId: original.id,
        action: 'delete',
        metadata: null,
        createdAt: clock,
      },
    ]);
    expect(await deps.db.select().from(auditLog)).toHaveLength(1);
  });

  it('an audit failure rolls back every D1 write in the batch', async () => {
    const original = await insertLink();
    const related = linkValues();
    await deps.env.DB.exec(
      "CREATE TRIGGER TEST_ONLY_fail_audit BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'TEST_ONLY_audit_failure'); END;",
    );
    try {
      await expect(
        deps.db.batch([
          deps.db.insert(socialLink).values(related),
          deps.db
            .update(socialLink)
            .set({
              label: 'Revertir',
              updatedAt: new Date(clock.getTime() + 1),
            })
            .where(eq(socialLink.id, original.id))
            .returning(),
          auditInsert(deps, entry(original.id), { onlyIfChanged: true }),
        ]),
      ).rejects.toThrow('TEST_ONLY_audit_failure');
      expect(await deps.db.select().from(socialLink)).toEqual([original]);
      expect(await deps.db.select().from(auditLog)).toEqual([]);
    } finally {
      await deps.env.DB.exec('DROP TRIGGER TEST_ONLY_fail_audit');
    }
  });

  it('documents the adjacency invariant: intervening DML creates a false positive', async () => {
    const original = await insertLink();
    // Intentionally invalid composition: changes() now observes the unrelated
    // INSERT, not the failed version guard. Domain services must never do this.
    const [rows] = await deps.db.batch([
      deps.db
        .update(socialLink)
        .set({ label: 'Perdedor' })
        .where(
          and(
            eq(socialLink.id, original.id),
            eq(socialLink.updatedAt, new Date(0)),
          ),
        )
        .returning(),
      deps.db.insert(socialLink).values(linkValues()),
      auditInsert(deps, entry(original.id), { onlyIfChanged: true }),
    ]);
    expect(rows).toEqual([]);
    expect(
      await deps.db
        .select()
        .from(socialLink)
        .where(eq(socialLink.id, original.id)),
    ).toEqual([original]);
    expect(await deps.db.select().from(auditLog)).toHaveLength(1);
  });

  it('competing last-admin-style SQL guards produce one winner and one audit', async () => {
    // Exercises the builder and SQL guard only; users remains on Better Auth
    // with record() under the accepted ADR-0024 boundary.
    const actors = [
      await insertUser({ role: 'admin' }),
      await insertUser({ role: 'admin' }),
    ];
    const batches = actors.map(
      (actor) =>
        [
          deps.db
            .update(user)
            .set({ role: 'editor', updatedAt: deps.now() })
            .where(
              and(
                eq(user.id, actor.id),
                eq(user.role, 'admin'),
                eq(user.banned, false),
                sql`(SELECT count(*) FROM ${user} WHERE ${user.role} = 'admin' AND ${user.banned} = 0) > 1`,
              ),
            )
            .returning({ id: user.id }),
          auditInsert(
            deps,
            entry(actor.id, { action: 'role_change', entityType: 'user' }),
            { onlyIfChanged: true },
          ),
        ] as const,
    );
    // Both builders are ready before either batch is submitted to D1.
    const results = await Promise.all(
      batches.map((batch) => deps.db.batch(batch)),
    );
    const winners = results.flatMap(([rows]) => rows);
    expect(results.map(([rows]) => rows.length).sort()).toEqual([0, 1]);
    const [remaining] = await deps.db
      .select({ total: count() })
      .from(user)
      .where(and(eq(user.role, 'admin'), eq(user.banned, false)));
    expect(remaining?.total).toBe(1);
    const audits = await deps.db.select().from(auditLog);
    expect(audits).toHaveLength(1);
    expect(audits[0]).toMatchObject({
      entityId: winners[0]!.id,
      action: 'role_change',
    });
  });
});
