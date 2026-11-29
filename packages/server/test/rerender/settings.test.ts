import { auditLog, siteSettings } from '@fo/db';
import { ERROR_MESSAGES } from '@fo/shared/errors';
import { isoDate } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import type { SiteSettingsDetail } from '@fo/shared/schemas/settings';
import { eq } from 'drizzle-orm';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import * as repository from '../../src/modules/settings/repository';
import { rerenderSettings } from '../../src/modules/settings/service';
import {
  getSiteSettings,
  getPrivacyNotice,
} from '../../src/modules/settings/public-service';
import {
  asAdmin,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia } from '../helpers/db';
import {
  deps,
  json,
  imageDoc,
  settingsInput,
  snapshot,
  expectError,
} from './helpers';

const path = '/api/admin/settings/rerender';
let admin: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  mock = installTurnstileMock();
  admin = await asAdmin();
});
afterAll(() => mock.mockRestore());
beforeEach(async () => {
  await deps.db.delete(auditLog);
});
async function seed() {
  const image = await insertMedia({ altText: 'Comunidad "<&>' });
  await deps.db
    .update(siteSettings)
    .set({
      aboutTitle: 'Nosotras',
      aboutContentJson: JSON.stringify(imageDoc(image.id)),
      privacyContentJson: JSON.stringify(imageDoc(image.id)),
      aboutContentHtml: '<p>Anterior about</p>',
      privacyContentHtml: '<p>Anterior privacy</p>',
      updatedAt: new Date(4_000_000_000_000),
    })
    .where(eq(siteSettings.id, 1));
  return (await repository.get(deps))!;
}
it('rerenders both saved documents, preserves all other fields and rejects an old PUT with the shared conflict message', async () => {
  const before = await seed();
  const opened = await admin.request('/api/admin/settings');
  const oldInput = settingsInput((await opened.json()) as SiteSettingsDetail);
  const publicBefore = await getSiteSettings(deps);
  expect(publicBefore.aboutContentHtml).toBe(before.aboutContentHtml);
  expect(getPrivacyNotice(publicBefore).contentHtml).toBe(
    before.privacyContentHtml,
  );
  const response = await admin.request(path, json({}));
  expect(response.status).toBe(200);
  const result = (await response.json()) as SiteSettingsDetail;
  expect(result.about.contentHtml).toContain(
    'alt="Comunidad &quot;&lt;&amp;&gt;"',
  );
  expect(result.privacy.contentHtml).toBe(result.about.contentHtml);
  expect(result.updatedAt).toBe(
    isoDate(new Date(before.updatedAt.getTime() + 1)),
  );
  const current = (await repository.get(deps))!;
  expect(current).toEqual({
    ...before,
    aboutContentHtml: result.about.contentHtml,
    privacyContentHtml: result.privacy.contentHtml,
    updatedBy: admin.user!.id,
    updatedAt: new Date(before.updatedAt.getTime() + 1),
  });
  const publicAfter = await getSiteSettings(deps);
  expect(publicAfter.aboutContentHtml).toBe(result.about.contentHtml);
  expect(getPrivacyNotice(publicAfter).contentHtml).toBe(
    result.privacy.contentHtml,
  );
  expect(await deps.db.select().from(auditLog)).toMatchObject([
    {
      userId: admin.user!.id,
      userEmail: admin.email,
      action: 'update',
      entityType: 'site_settings',
      entityId: '1',
      metadata: JSON.stringify({ change: 'content_rerendered' }),
    },
  ]);
  const stale = await admin.request(
    '/api/admin/settings',
    json(oldInput, 'PUT'),
  );
  expect(stale.status).toBe(409);
  expect(await stale.json()).toEqual({
    error: { code: 'EDIT_CONFLICT', message: ERROR_MESSAGES.EDIT_CONFLICT },
  });
  expect(await deps.db.select().from(auditLog)).toHaveLength(1);
});
it('normalizes the seed {} without changing its JSON and advances with a fixed earlier clock', async () => {
  await deps.db
    .update(siteSettings)
    .set({
      aboutContentJson: '{}',
      privacyContentJson: '{}',
      updatedAt: new Date(100),
    })
    .where(eq(siteSettings.id, 1));
  const result = await rerenderSettings(
    { ...deps, now: () => new Date(0) },
    admin.user!,
  );
  expect(result.about.contentJson).toEqual({ type: 'doc', content: [] });
  expect(result.about.contentHtml).toBe('');
  expect(result.privacy.contentHtml).toBe('');
  expect(result.updatedAt).toBe(isoDate(new Date(101)));
  expect(await repository.get(deps)).toMatchObject({
    aboutContentJson: '{}',
    privacyContentJson: '{}',
  });
});
it.each([
  { updatedAt: 'old' },
  { contentHtml: '<p>client</p>' },
  { about: {} },
])('rejects extra body fields %j', async (body) => {
  await expectError(
    await admin.request(path, json(body)),
    400,
    'VALIDATION_ERROR',
  );
});
it('rejects extra query fields and missing JSON bodies', async () => {
  await expectError(
    await admin.request(`${path}?extra=1`, json({})),
    400,
    'VALIDATION_ERROR',
  );
  await expectError(
    await admin.request(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
    }),
    400,
    'VALIDATION_ERROR',
  );
});
it('fails missing body media without changing either document', async () => {
  await seed();
  await deps.db
    .update(siteSettings)
    .set({ privacyContentJson: JSON.stringify(imageDoc(uuidv7())) })
    .where(eq(siteSettings.id, 1));
  const before = await snapshot();
  await expectError(
    await admin.request(path, json({})),
    400,
    'VALIDATION_ERROR',
  );
  expect(await snapshot()).toEqual(before);
});
it('returns 404 for an absent singleton', async () => {
  const original = (await repository.get(deps))!;
  await deps.db.delete(siteSettings);
  try {
    await expectError(await admin.request(path, json({})), 404, 'NOT_FOUND');
  } finally {
    await deps.db.insert(siteSettings).values(original);
  }
  expect(await deps.db.select().from(auditLog)).toEqual([]);
});
it('returns 409 for a lost CAS without overwriting the competitor or adding a loser event', async () => {
  const row = await seed();
  const get = repository.get;
  let competitor: Awaited<ReturnType<typeof snapshot>> | undefined;
  const spy = vi
    .spyOn(repository, 'get')
    .mockImplementation(async (...args) => {
      const current = await get(...args);
      await deps.db
        .update(siteSettings)
        .set({
          aboutContentHtml: 'Competidor about',
          privacyContentHtml: 'Competidor privacy',
          updatedAt: new Date(row.updatedAt.getTime() + 1),
        })
        .where(eq(siteSettings.id, 1));
      competitor = await snapshot();
      return current;
    });
  try {
    await expectError(
      await admin.request(path, json({})),
      409,
      'EDIT_CONFLICT',
    );
    expect(competitor).toBeDefined();
    expect(await snapshot()).toEqual(competitor);
  } finally {
    spy.mockRestore();
  }
});
const operations = ['rerender-settings'];
describe('rerender settings atomic HTTP audit (CA-19)', () => {
  it.each(operations)(
    '%s: audit failure rolls back settings rerender',
    async () => {
      await seed();
      const before = await snapshot();
      await deps.env.DB.exec(
        "CREATE TRIGGER rerender_settings_failure BEFORE INSERT ON audit_log BEGIN SELECT RAISE(ABORT,'TEST_ONLY_audit_failure'); END",
      );
      try {
        await expectError(
          await admin.request(path, json({})),
          500,
          'INTERNAL_ERROR',
        );
        expect(await snapshot()).toEqual(before);
      } finally {
        await deps.env.DB.exec('DROP TRIGGER rerender_settings_failure');
      }
    },
  );
});
