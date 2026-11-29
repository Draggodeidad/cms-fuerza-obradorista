import { env } from 'cloudflare:workers';
import { auditLog, media } from '@fo/db';
import type { MediaItem } from '@fo/shared/dto';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import * as repository from '../../src/modules/media/repository';
import {
  deleteMedia,
  patchMedia,
  uploadMedia,
} from '../../src/modules/media/service';
import {
  asAdmin,
  asEditor,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia, testDeps } from '../helpers/db';
import { file, png, uploadForm } from '../media/fixtures';

const base = '/api/admin/media';
const deps = testDeps();
let editor: AuthFixture;
let admin: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;

beforeAll(async () => {
  turnstile = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
});
afterAll(() => turnstile.mockRestore());
beforeEach(async () => {
  await deps.db.delete(auditLog);
  await deps.db.delete(media);
  const objects = (await env.MEDIA.list()).objects;
  if (objects.length) await env.MEDIA.delete(objects.map(({ key }) => key));
});

const patch = (body: unknown): RequestInit => ({
  method: 'PATCH',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

async function snapshot() {
  return {
    media: await deps.db.select().from(media).orderBy(media.id),
    audit: await deps.db.select().from(auditLog).orderBy(auditLog.id),
  };
}
async function storedMedia() {
  const row = await insertMedia({
    altText: 'Original',
    credit: 'Crédito original',
  });
  await env.MEDIA.put(row.r2Key, png());
  await env.MEDIA.put(row.thumbR2Key, png());
  return row;
}
async function errorCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({
    error: { code, message: expect.any(String) },
  });
}
async function assertAudit(
  actor: AuthFixture,
  entityId: string,
  action: 'create' | 'update' | 'delete',
  summary: string,
  metadata: string | null = null,
) {
  const rows = await deps.db.select().from(auditLog);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toEqual({
    id: expect.stringMatching(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    ),
    userId: actor.user!.id,
    userEmail: actor.email,
    action,
    entityType: 'media',
    entityId,
    summary,
    metadata,
    ipAddress: null,
    createdAt: expect.any(Date),
  });
}

// Sessions and domain fixtures exist before the temporary audit failure trigger.
for (const operation of ['upload', 'patch', 'delete'] as const) {
  it(`${operation}: HTTP audit failure rolls back D1 and emits no event (CA-19)`, async () => {
    const row = await storedMedia();
    const before = await snapshot();
    const objectsBefore = (await env.MEDIA.list()).objects.map(
      ({ key }) => key,
    );
    await env.DB.exec(
      "CREATE TRIGGER TEST_ONLY_fail_media_audit BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'TEST_ONLY_audit_failure'); END;",
    );
    try {
      const response =
        operation === 'upload'
          ? await editor.request(base, { method: 'POST', body: uploadForm() })
          : operation === 'patch'
            ? await editor.request(
                `${base}/${row.id}`,
                patch({ altText: 'Revertir', credit: null }),
              )
            : await admin.request(`${base}/${row.id}`, { method: 'DELETE' });
      await errorCode(response, 500, 'INTERNAL_ERROR');
      expect(await snapshot()).toEqual(before);
      const keys = (await env.MEDIA.list()).objects.map(({ key }) => key);
      expect(keys).toEqual(operation === 'delete' ? [] : objectsBefore);
    } finally {
      await env.DB.exec('DROP TRIGGER TEST_ONLY_fail_media_audit');
    }
    if (operation === 'delete') {
      const retry = await admin.request(`${base}/${row.id}`, {
        method: 'DELETE',
      });
      expect(retry.status).toBe(204);
      expect(await retry.text()).toBe('');
      expect(await deps.db.select().from(media)).toEqual([]);
      expect((await env.MEDIA.list()).objects).toEqual([]);
      await assertAudit(
        admin,
        row.id,
        'delete',
        'Se eliminó una imagen de la biblioteca.',
      );
    }
  });
}

describe('media audited winners and forced races', () => {
  it('uploads both objects then commits the row and complete create event', async () => {
    const response = await editor.request(base, {
      method: 'POST',
      body: uploadForm(),
    });
    expect(response.status).toBe(201);
    const item = (await response.json()) as MediaItem;
    const [stored] = await deps.db.select().from(media);
    expect(stored).toMatchObject({ id: item.id, uploadedBy: editor.user!.id });
    expect(await env.MEDIA.head(item.r2Key)).not.toBeNull();
    expect(await env.MEDIA.head(item.thumbR2Key)).not.toBeNull();
    await assertAudit(
      editor,
      item.id,
      'create',
      'Se subió una imagen a la biblioteca.',
    );
  });

  it('patches without a client version and audits all event fields and metadata', async () => {
    const row = await storedMedia();
    const response = await editor.request(
      `${base}/${row.id}`,
      patch({ altText: 'Asamblea', credit: null }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      altText: 'Asamblea',
      credit: null,
    });
    await assertAudit(
      editor,
      row.id,
      'update',
      'Se actualizaron los datos de una imagen.',
      JSON.stringify({ fields: ['altText', 'credit'] }),
    );
  });

  it('keeps versions monotonic even when the clock is behind or unchanged', async () => {
    const clock = new Date(1_700_000_000_123);
    const row = await insertMedia({
      updatedAt: new Date(clock.getTime() + 1000),
    });
    const fixedDeps = testDeps({ now: () => clock });
    const first = await patchMedia(fixedDeps, editor.user!, row.id, {
      altText: 'Uno',
    });
    const second = await patchMedia(fixedDeps, editor.user!, row.id, {
      altText: 'Dos',
    });
    expect(Date.parse(first.updatedAt)).toBe(clock.getTime() + 1001);
    expect(Date.parse(second.updatedAt)).toBe(clock.getTime() + 1002);
    expect(await deps.db.select().from(auditLog)).toHaveLength(2);
  });

  it('returns 409 with no loser event when a competing PATCH wins after the read', async () => {
    const row = await storedMedia();
    const read = repository.getMediaByIds;
    let winner: MediaItem | undefined;
    const barrier = vi
      .spyOn(repository, 'getMediaByIds')
      .mockImplementationOnce(async (...args) => {
        const stale = await read(...args);
        winner = await patchMedia(deps, admin.user!, row.id, {
          altText: 'Ganadora',
        });
        return stale;
      });
    try {
      await errorCode(
        await editor.request(
          `${base}/${row.id}`,
          patch({ altText: 'Perdedora' }),
        ),
        409,
        'EDIT_CONFLICT',
      );
      expect(await deps.db.select().from(media)).toMatchObject([
        { altText: 'Ganadora', updatedAt: new Date(winner!.updatedAt) },
      ]);
      await assertAudit(
        admin,
        row.id,
        'update',
        'Se actualizaron los datos de una imagen.',
        JSON.stringify({ fields: ['altText'] }),
      );
    } finally {
      barrier.mockRestore();
    }
  });

  it('returns 409 with only the winning DELETE event when media disappears after the PATCH read', async () => {
    const row = await storedMedia();
    const read = repository.getMediaByIds;
    const barrier = vi
      .spyOn(repository, 'getMediaByIds')
      .mockImplementationOnce(async (...args) => {
        const stale = await read(...args);
        await deleteMedia(deps, admin.user!, row.id);
        return stale;
      });
    try {
      await errorCode(
        await editor.request(
          `${base}/${row.id}`,
          patch({ altText: 'Perdedora' }),
        ),
        409,
        'EDIT_CONFLICT',
      );
      expect(await deps.db.select().from(media)).toEqual([]);
      expect((await env.MEDIA.list()).objects).toEqual([]);
      await assertAudit(
        admin,
        row.id,
        'delete',
        'Se eliminó una imagen de la biblioteca.',
      );
    } finally {
      barrier.mockRestore();
    }
  });

  it('returns 404 with no loser event when DELETE loses after usage validation', async () => {
    const row = await storedMedia();
    const usage = repository.usage;
    const barrier = vi
      .spyOn(repository, 'usage')
      .mockImplementationOnce(async (...args) => {
        const uses = await usage(...args);
        await deleteMedia(deps, admin.user!, row.id);
        return uses;
      });
    try {
      await errorCode(
        await admin.request(`${base}/${row.id}`, { method: 'DELETE' }),
        404,
        'NOT_FOUND',
      );
      expect(await deps.db.select().from(media)).toEqual([]);
      await assertAudit(
        admin,
        row.id,
        'delete',
        'Se eliminó una imagen de la biblioteca.',
      );
    } finally {
      barrier.mockRestore();
    }
  });
});

describe('R2 failures and awaited upload compensation', () => {
  it.each([1, 2])(
    'compensates both keys after put %s fails and preserves the original error',
    async (failedPut) => {
      const originalError = new Error('TEST_ONLY_put_failure');
      const put = env.MEDIA.put.bind(env.MEDIA);
      let calls = 0;
      const puts = vi
        .spyOn(env.MEDIA, 'put')
        .mockImplementation(async (...args) => {
          if (++calls === failedPut) throw originalError;
          return put(...args);
        });
      const remove = env.MEDIA.delete.bind(env.MEDIA);
      let cleaned = false;
      const cleanup = vi
        .spyOn(env.MEDIA, 'delete')
        .mockImplementationOnce(async (keys) => {
          await remove(keys);
          cleaned = true;
        });
      const before = await snapshot();
      try {
        await expect(
          uploadMedia(deps, editor.user!, { image: file(), thumbnail: file() }),
        ).rejects.toBe(originalError);
        expect(cleaned).toBe(true);
        expect(puts).toHaveBeenCalledTimes(failedPut);
        expect(cleanup).toHaveBeenCalledExactlyOnceWith([
          puts.mock.calls[0]![0],
          String(puts.mock.calls[0]![0]).replace('.png', '_thumb.png'),
        ]);
        expect((await env.MEDIA.list()).objects).toEqual([]);
        expect(await snapshot()).toEqual(before);
      } finally {
        puts.mockRestore();
        cleanup.mockRestore();
      }
    },
  );

  it.each([undefined, 'media-cleanup-test'])(
    'logs a sanitized cleanup failure preserving the upload error (requestId: %s)',
    async (requestId) => {
      const originalError = new Error('TEST_ONLY_original_failure');
      const puts = vi
        .spyOn(env.MEDIA, 'put')
        .mockRejectedValueOnce(originalError);
      let cleanupFinished = false;
      const cleanup = vi
        .spyOn(env.MEDIA, 'delete')
        .mockImplementationOnce(async () => {
          await Promise.resolve();
          cleanupFinished = true;
          throw new Error('TEST_ONLY_sensitive_cleanup_message');
        });
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        await expect(
          uploadMedia(testDeps(requestId ? { requestId } : {}), editor.user!, {
            image: file(),
            thumbnail: file(),
          }),
        ).rejects.toBe(originalError);
        expect(cleanupFinished).toBe(true);
        expect(log).toHaveBeenCalledTimes(1);
        expect(JSON.parse(log.mock.calls[0]![0] as string)).toEqual({
          event: 'media_upload_cleanup_failed',
          entityId: expect.any(String),
          ...(requestId ? { requestId } : {}),
          error: { code: 'INTERNAL_ERROR' },
        });
        expect(log.mock.calls.flat().join(' ')).not.toContain(
          'TEST_ONLY_sensitive_cleanup_message',
        );
        expect(await deps.db.select().from(auditLog)).toEqual([]);
      } finally {
        puts.mockRestore();
        cleanup.mockRestore();
        log.mockRestore();
      }
    },
  );

  it('correlates an HTTP upload cleanup failure with the response requestId', async () => {
    const puts = vi
      .spyOn(env.MEDIA, 'put')
      .mockRejectedValueOnce(new Error('TEST_ONLY_private_put_error'));
    const cleanup = vi
      .spyOn(env.MEDIA, 'delete')
      .mockRejectedValueOnce(new Error('TEST_ONLY_private_cleanup_error'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const before = await snapshot();
    try {
      const response = await editor.request(base, {
        method: 'POST',
        headers: { 'x-request-id': 'http-media-cleanup-test' },
        body: uploadForm(),
      });
      await errorCode(response, 500, 'INTERNAL_ERROR');
      expect(response.headers.get('x-request-id')).toBe(
        'http-media-cleanup-test',
      );
      expect(log).toHaveBeenCalledTimes(1);
      expect(log.mock.calls[0]).toHaveLength(1);
      expect(JSON.parse(String(log.mock.calls[0]![0]))).toEqual({
        event: 'media_upload_cleanup_failed',
        entityId: expect.any(String),
        requestId: response.headers.get('x-request-id'),
        error: { code: 'INTERNAL_ERROR' },
      });
      expect(await snapshot()).toEqual(before);
    } finally {
      puts.mockRestore();
      cleanup.mockRestore();
      log.mockRestore();
    }
  });

  it.each([false, true])(
    'keeps the full D1 snapshot on R2 DELETE failure (partial: %s)',
    async (partial) => {
      const row = await storedMedia();
      const before = await snapshot();
      const remove = env.MEDIA.delete.bind(env.MEDIA);
      const deletion = vi
        .spyOn(env.MEDIA, 'delete')
        .mockImplementationOnce(async () => {
          if (partial) await remove(row.r2Key);
          throw new Error('TEST_ONLY_R2_failure');
        });
      try {
        await errorCode(
          await admin.request(`${base}/${row.id}`, { method: 'DELETE' }),
          500,
          'INTERNAL_ERROR',
        );
        expect(await snapshot()).toEqual(before);
        expect(await env.MEDIA.head(row.thumbR2Key)).not.toBeNull();
        expect(Boolean(await env.MEDIA.head(row.r2Key))).toBe(!partial);
        expect(
          (await admin.request(`${base}/${row.id}`, { method: 'DELETE' }))
            .status,
        ).toBe(204);
        await assertAudit(
          admin,
          row.id,
          'delete',
          'Se eliminó una imagen de la biblioteca.',
        );
      } finally {
        deletion.mockRestore();
      }
    },
  );

  it('validates both files before any R2 or D1 mutation', async () => {
    const before = await snapshot();
    const puts = vi.spyOn(env.MEDIA, 'put');
    try {
      await errorCode(
        await editor.request(base, {
          method: 'POST',
          body: uploadForm(file(), file(new Uint8Array([1, 2, 3]))),
        }),
        415,
        'UNSUPPORTED_MEDIA_TYPE',
      );
      expect(puts).not.toHaveBeenCalled();
      expect(await snapshot()).toEqual(before);
    } finally {
      puts.mockRestore();
    }
  });
});
