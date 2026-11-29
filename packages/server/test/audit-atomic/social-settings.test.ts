import { auditLog, media, siteSettings, socialLink } from '@fo/db';
import type { ContentDocument } from '@fo/shared/content/schema';
import { uuidSchema, uuidv7 } from '@fo/shared/ids';
import type {
  SiteSettingsDetail,
  UpdateSettingsInput,
} from '@fo/shared/schemas/settings';
import type { SocialLinkItem } from '@fo/shared/schemas/social';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import type { Deps } from '../../src/env';
import * as socialRepository from '../../src/modules/social/repository';
import * as settingsRepository from '../../src/modules/settings/repository';
import {
  asAdmin,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia, testDeps } from '../helpers/db';

const deps = testDeps();
const socialPath = '/api/admin/social-links';
const settingsPath = '/api/admin/settings';
let admin: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;
const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
const textDoc = (text: string): ContentDocument => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

beforeAll(async () => {
  turnstile = installTurnstileMock();
  // Authentication and its own audit events are prepared before any trigger.
  admin = await asAdmin();
}, 120_000);
afterAll(() => turnstile.mockRestore());
beforeEach(async () => {
  await deps.db.delete(socialLink);
  await deps.db.delete(auditLog);
});

async function snapshot() {
  // Full module rows include HTML, versions, actor and every order/visibility.
  return {
    social: await deps.db.select().from(socialLink).orderBy(socialLink.id),
    settings: await deps.db.select().from(siteSettings),
    media: await deps.db.select().from(media).orderBy(media.id),
    audit: await deps.db.select().from(auditLog).orderBy(auditLog.id),
  };
}

async function expectCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}

async function createLink(label = 'Original') {
  const response = await admin.request(
    socialPath,
    json('POST', {
      platform: 'website',
      url: 'https://example.test',
      label,
    }),
  );
  expect(response.status).toBe(201);
  return (await response.json()) as SocialLinkItem;
}

async function settingsInput(): Promise<UpdateSettingsInput> {
  const response = await admin.request(settingsPath);
  expect(response.status).toBe(200);
  const row = (await response.json()) as SiteSettingsDetail;
  const image = await insertMedia({ altText: 'Comunidad & reunión' });
  return {
    siteName: 'Cambio auditado',
    tagline: 'Juntas y juntos',
    hero: {
      title: 'Portada',
      subtitle: 'Nueva',
      mediaId: image.id,
      ctaLabel: 'Leer',
      ctaUrl: '/noticias',
    },
    about: {
      title: 'Nuestra comunidad',
      mediaId: image.id,
      contentJson: {
        type: 'doc',
        content: [
          ...textDoc('Quiénes & somos').content,
          { type: 'image', attrs: { mediaId: image.id } },
        ],
      },
    },
    contact: {
      email: 'contacto@example.test',
      phone: '5555555555',
      address: 'México',
      mapUrl: 'https://example.test/mapa',
    },
    privacy: { contentJson: textDoc('Privacidad <protegida>') },
    seo: { title: 'SEO', description: 'Descripción', ogMediaId: image.id },
    updatedAt: row.updatedAt,
  };
}

async function failAudit() {
  await deps.env.DB.exec(
    "CREATE TRIGGER TEST_ONLY_social_settings_audit BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'TEST_ONLY_audit_failure'); END;",
  );
}
async function dropTrigger() {
  await deps.env.DB.exec('DROP TRIGGER TEST_ONLY_social_settings_audit');
}

// The builder is still synchronous. Only the request's batch is intercepted,
// after route authorization, input validation, rendering and all preflight reads.
function beforeBatch(requestDeps: Deps, before: () => Promise<void>) {
  const batch = requestDeps.db.batch.bind(requestDeps.db);
  requestDeps.db.batch = async (statements) => {
    await before();
    return batch(statements);
  };
}

function expectAudit(
  row: typeof auditLog.$inferSelect | undefined,
  expected: Pick<
    typeof auditLog.$inferSelect,
    'action' | 'entityType' | 'entityId' | 'summary' | 'metadata'
  >,
  started: number,
) {
  expect(row).toEqual({
    id: expect.any(String),
    userId: admin.user!.id,
    userEmail: admin.email,
    ...expected,
    ipAddress: null,
    createdAt: expect.any(Date),
  });
  expect(uuidSchema.safeParse(row?.id).success).toBe(true);
  expect(row!.createdAt.getTime()).toBeGreaterThanOrEqual(started);
  expect(row!.createdAt.getTime()).toBeLessThanOrEqual(Date.now());
}

const actions = ['create', 'update', 'delete', 'reorder', 'settings'] as const;
type Action = (typeof actions)[number];
async function prepare(action: Action) {
  // All fixtures (including referenced media) are committed before failAudit().
  const first = await createLink('Primera');
  const second = await createLink('Segunda');
  const input = action === 'settings' ? await settingsInput() : undefined;
  const ids = [second.id, first.id];
  const invoke = () => {
    switch (action) {
      case 'create':
        return admin.request(
          socialPath,
          json('POST', { platform: 'x', url: 'https://x.com/fuerza' }),
        );
      case 'update':
        return admin.request(
          `${socialPath}/${first.id}`,
          json('PATCH', { label: 'Editada', visible: false }),
        );
      case 'delete':
        return admin.request(`${socialPath}/${first.id}`, { method: 'DELETE' });
      case 'reorder':
        return admin.request(`${socialPath}/order`, json('PUT', { ids }));
      case 'settings':
        return admin.request(settingsPath, json('PUT', input));
    }
  };
  return { first, second, input, ids, invoke };
}

describe('social and settings HTTP atomic audit (CA-19)', () => {
  it.each(actions)(
    '%s: audit failure returns 500 and rolls back every D1 change',
    async (action) => {
      const { invoke } = await prepare(action);
      const before = await snapshot();
      await failAudit();
      try {
        await expectCode(await invoke(), 500, 'INTERNAL_ERROR');
        expect(await snapshot()).toEqual(before);
      } finally {
        await dropTrigger();
      }
    },
  );

  it.each(actions)(
    '%s: success commits the mutation and exactly one complete audit row',
    async (action) => {
      const { first, second, input, ids, invoke } = await prepare(action);
      const before = await snapshot();
      const started = Date.now();
      const response = await invoke();
      expect(response.status).toBe(
        action === 'create' ? 201 : action === 'delete' ? 204 : 200,
      );
      const after = await snapshot();
      const previous = new Set(before.audit.map((row) => row.id));
      const added = after.audit.filter((row) => !previous.has(row.id));
      expect(added).toHaveLength(1);
      expect(after.audit).toHaveLength(before.audit.length + 1);
      let entityId: string | null = first.id;
      if (action === 'create') {
        const row = (await response.json()) as SocialLinkItem;
        entityId = row.id;
        expect(after.social).toHaveLength(3);
        expect(after.social.find((item) => item.id === row.id)).toMatchObject({
          platform: 'x',
          url: 'https://x.com/fuerza',
          sortOrder: 2,
        });
      } else if (action === 'update') {
        expect(after.social.find((row) => row.id === first.id)).toMatchObject({
          label: 'Editada',
          isVisible: false,
        });
      } else if (action === 'delete') {
        expect(after.social.map((row) => row.id)).toEqual([second.id]);
      } else if (action === 'reorder') {
        entityId = null;
        expect(await response.json()).toEqual({ ids });
        expect(after.social.find((row) => row.id === first.id)?.sortOrder).toBe(
          1,
        );
        expect(
          after.social.find((row) => row.id === second.id)?.sortOrder,
        ).toBe(0);
      } else {
        entityId = '1';
        const [row] = after.settings;
        expect(row).toMatchObject({
          siteName: input!.siteName,
          updatedBy: admin.user!.id,
          aboutContentJson: JSON.stringify(input!.about.contentJson),
          privacyContentJson: JSON.stringify(input!.privacy.contentJson),
        });
        expect(row!.aboutContentHtml).toContain('Quiénes &amp; somos');
        expect(row!.aboutContentHtml).toContain('Comunidad &amp; reunión');
        expect(row!.privacyContentHtml).toBe(
          '<p>Privacidad &lt;protegida&gt;</p>',
        );
        expect(row!.updatedAt.getTime()).toBeGreaterThan(
          before.settings[0]!.updatedAt.getTime(),
        );
      }
      const summaries = {
        create: 'Creó una red social.',
        update: 'Actualizó una red social.',
        delete: 'Eliminó una red social.',
        reorder: 'Reordenó las redes sociales.',
        settings: 'Datos del sitio actualizados.',
      };
      expectAudit(
        added[0],
        {
          action:
            action === 'create' || action === 'delete' ? action : 'update',
          entityType: action === 'settings' ? 'site_settings' : 'social_link',
          entityId,
          summary: summaries[action],
          metadata:
            action === 'update'
              ? JSON.stringify({ fields: ['label', 'visible'] })
              : action === 'reorder'
                ? JSON.stringify({ change: 'order', ids })
                : null,
        },
        started,
      );
    },
  );

  it('settings: a winning HTTP write after validation makes the losing CAS return 409 without an audit', async () => {
    const input = await settingsInput();
    let winnerSnapshot: Awaited<ReturnType<typeof snapshot>> | undefined;
    const update = settingsRepository.update;
    const builder = vi
      .spyOn(settingsRepository, 'update')
      .mockImplementationOnce((requestDeps, ...args) => {
        beforeBatch(requestDeps, async () => {
          const winner = await admin.request(
            settingsPath,
            json('PUT', { ...input, siteName: 'Ganadora' }),
          );
          expect(winner.status).toBe(200);
          winnerSnapshot = await snapshot();
        });
        return update(requestDeps, ...args);
      });
    try {
      const before = await snapshot();
      await expectCode(
        await admin.request(settingsPath, json('PUT', input)),
        409,
        'EDIT_CONFLICT',
      );
      expect(builder).toHaveBeenCalledTimes(2);
      expect(winnerSnapshot).toBeDefined();
      expect(await snapshot()).toEqual(winnerSnapshot);
      expect(winnerSnapshot!.audit).toHaveLength(before.audit.length + 1);
      expect(winnerSnapshot!.settings[0]?.siteName).toBe('Ganadora');
    } finally {
      builder.mockRestore();
    }
  });

  it.each(['update', 'remove'] as const)(
    'social %s: a concurrent HTTP deletion makes RETURNING empty and returns 404 without a second event',
    async (operation) => {
      const first = await createLink();
      let winnerSnapshot: Awaited<ReturnType<typeof snapshot>> | undefined;
      const update = socialRepository.update;
      const remove = socialRepository.remove;
      const onBuild = (requestDeps: Deps) =>
        beforeBatch(requestDeps, async () => {
          const winner = await admin.request(`${socialPath}/${first.id}`, {
            method: 'DELETE',
          });
          expect(winner.status).toBe(204);
          winnerSnapshot = await snapshot();
        });
      const builder =
        operation === 'update'
          ? vi
              .spyOn(socialRepository, 'update')
              .mockImplementationOnce((requestDeps, ...args) => {
                onBuild(requestDeps);
                return update(requestDeps, ...args);
              })
          : vi
              .spyOn(socialRepository, 'remove')
              .mockImplementationOnce((requestDeps, ...args) => {
                onBuild(requestDeps);
                return remove(requestDeps, ...args);
              });
      try {
        const before = await snapshot();
        const response = await admin.request(
          `${socialPath}/${first.id}`,
          operation === 'update'
            ? json('PATCH', { label: 'Perdedora' })
            : { method: 'DELETE' },
        );
        await expectCode(response, 404, 'NOT_FOUND');
        expect(winnerSnapshot).toBeDefined();
        expect(await snapshot()).toEqual(winnerSnapshot);
        expect(winnerSnapshot!.audit).toHaveLength(before.audit.length + 1);
        expect(winnerSnapshot!.audit.at(-1)?.action).toBe('delete');
      } finally {
        builder.mockRestore();
      }
    },
  );

  it('empty social order does no writes and never attempts an audit, even with an abort trigger installed', async () => {
    const before = await snapshot();
    const reorder = vi.spyOn(socialRepository, 'reorder');
    await failAudit();
    try {
      const response = await admin.request(
        `${socialPath}/order`,
        json('PUT', { ids: [] }),
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ ids: [] });
      expect(reorder).not.toHaveBeenCalled();
      expect(await snapshot()).toEqual(before);
    } finally {
      await dropTrigger();
      reorder.mockRestore();
    }
  });

  it.each([false, true])(
    'reorder after validation and concurrent deletion (all rows deleted: %s) audits only when a row changes',
    async (allDeleted) => {
      const first = await createLink('Primera');
      const second = await createLink('Segunda');
      const ids = [second.id, first.id];
      const reorder = socialRepository.reorder;
      let winnerSnapshot: Awaited<ReturnType<typeof snapshot>> | undefined;
      const builder = vi
        .spyOn(socialRepository, 'reorder')
        .mockImplementationOnce((requestDeps, ...args) => {
          beforeBatch(requestDeps, async () => {
            for (const id of allDeleted ? ids : [first.id]) {
              const response = await admin.request(`${socialPath}/${id}`, {
                method: 'DELETE',
              });
              expect(response.status).toBe(204);
            }
            winnerSnapshot = await snapshot();
          });
          return reorder(requestDeps, ...args);
        });
      try {
        const response = await admin.request(
          `${socialPath}/order`,
          json('PUT', { ids }),
        );
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ ids });
        expect(builder).toHaveBeenCalledTimes(1);
        expect(winnerSnapshot).toBeDefined();
        const after = await snapshot();
        if (allDeleted) expect(after).toEqual(winnerSnapshot);
        else {
          expect(after.social).toHaveLength(1);
          expect(after.social[0]).toMatchObject({
            id: second.id,
            sortOrder: 0,
          });
          const oldIds = new Set(winnerSnapshot!.audit.map((row) => row.id));
          const added = after.audit.filter((row) => !oldIds.has(row.id));
          expect(added).toHaveLength(1);
          expect(added[0]).toMatchObject({
            action: 'update',
            entityType: 'social_link',
            entityId: null,
            metadata: JSON.stringify({ change: 'order', ids }),
          });
        }
      } finally {
        builder.mockRestore();
      }
    },
  );

  it('reorder uses one JSON parameter for a collection larger than the D1 per-statement ID-parameter budget', async () => {
    const rows = Array.from({ length: 110 }, (_, sortOrder) => ({
      id: uuidv7(),
      platform: 'website' as const,
      url: 'https://example.test',
      sortOrder,
    }));
    for (const row of rows) await deps.db.insert(socialLink).values(row);
    const ids = rows.map((row) => row.id).reverse();
    const builder = socialRepository.reorder(deps, ids, deps.now());
    expect(builder).not.toBeInstanceOf(Promise);
    expect(builder.toSQL().params).toHaveLength(2);
    expect(builder.toSQL().params).toContain(JSON.stringify(ids));
    const response = await admin.request(
      `${socialPath}/order`,
      json('PUT', { ids }),
    );
    expect(response.status).toBe(200);
    expect(
      (
        await deps.db.select().from(socialLink).orderBy(socialLink.sortOrder)
      ).map((row) => row.id),
    ).toEqual(ids);
    expect(await deps.db.select().from(auditLog)).toHaveLength(1);
  });
});
