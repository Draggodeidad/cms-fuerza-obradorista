import { auditLog, user } from '@fo/db';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { record } from '../../src/modules/audit/service';
import { getMediaByIds } from '../../src/modules/media/service';
import { insertMedia, insertUser, testDeps } from '../helpers/db';

describe('core audit service', () => {
  it('appends an entry with JSON metadata, clock and a durable email snapshot', async () => {
    const actor = await insertUser();
    const clock = new Date(1_700_000_000_123);
    const deps = testDeps({ now: () => clock });
    await record(deps, {
      userId: actor.id,
      userEmail: actor.email,
      action: 'update',
      entityType: 'user',
      entityId: actor.id,
      summary: 'Se actualizó la cuenta',
      metadata: { change: 'password_reset', fields: ['name'] },
      ipAddress: '192.0.2.1',
    });
    await deps.db
      .update(user)
      .set({ email: `changed-${actor.email}` })
      .where(eq(user.id, actor.id));
    const [row] = await deps.db
      .select()
      .from(auditLog)
      .where(eq(auditLog.entityId, actor.id));
    expect(row).toMatchObject({
      userId: actor.id,
      userEmail: actor.email,
      action: 'update',
      entityType: 'user',
      entityId: actor.id,
      summary: 'Se actualizó la cuenta',
      ipAddress: '192.0.2.1',
      createdAt: clock,
    });
    expect(row?.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(JSON.parse(row?.metadata ?? '')).toEqual({
      change: 'password_reset',
      fields: ['name'],
    });
    await deps.db.delete(user).where(eq(user.id, actor.id));
    const [surviving] = await deps.db
      .select()
      .from(auditLog)
      .where(eq(auditLog.id, row!.id));
    expect(surviving).toMatchObject({ userId: null, userEmail: actor.email });
  });

  it('supports failed logins without a user and nullable optional fields', async () => {
    const deps = testDeps();
    const email = `${crypto.randomUUID()}@example.test`;
    await record(deps, {
      userId: null,
      userEmail: email,
      action: 'login_failed',
      entityType: 'session',
    });
    const [row] = await deps.db
      .select()
      .from(auditLog)
      .where(eq(auditLog.userEmail, email));
    expect(row).toMatchObject({
      userId: null,
      userEmail: email,
      metadata: null,
      entityId: null,
      summary: null,
      ipAddress: null,
      action: 'login_failed',
    });
  });
});

describe('core media service', () => {
  it('returns DTOs with configured full-key URLs and ISO dates, omitting missing IDs and duplicates', async () => {
    const uploaded = await insertMedia({
      r2Key: `media/${crypto.randomUUID()}/foto con espacio.webp`,
      altText: 'Asamblea',
      credit: 'Equipo',
      createdAt: new Date(0),
      updatedAt: new Date(1000),
    });
    const deps = testDeps();
    const items = await getMediaByIds(deps, [
      uploaded.id,
      'missing',
      uploaded.id,
    ]);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: uploaded.id,
      altText: 'Asamblea',
      credit: 'Equipo',
      originalName: null,
      uploadedBy: null,
      mimeType: 'image/webp',
      url: `${deps.env.MEDIA_BASE_URL}/${uploaded.r2Key.replaceAll(' ', '%20')}`,
      thumbUrl: `${deps.env.MEDIA_BASE_URL}/${uploaded.thumbR2Key}`,
      createdAt: '1970-01-01T00:00:00.000Z',
      updatedAt: '1970-01-01T00:00:01.000Z',
    });
    expect(await getMediaByIds(deps, [])).toEqual([]);
    expect(await getMediaByIds(deps, ['missing'])).toEqual([]);
    const relative = testDeps({ env: { ...deps.env, MEDIA_BASE_URL: '' } });
    expect((await getMediaByIds(relative, [uploaded.id]))[0]?.thumbUrl).toBe(
      `/${uploaded.thumbR2Key}`,
    );
  });

  it('handles more than a D1 query parameter batch', async () => {
    const uploaded = await insertMedia();
    const ids = Array.from({ length: 205 }, (_, i) => `missing-${i}`);
    ids.push(uploaded.id);
    expect(
      (await getMediaByIds(testDeps(), ids)).map((item) => item.id),
    ).toEqual([uploaded.id]);
  });
});
