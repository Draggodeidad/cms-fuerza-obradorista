import { auditLog, siteSettings } from '@fo/db';
import { isoDateSchema } from '@fo/shared/dto';
import { uuidv7 } from '@fo/shared/ids';
import type {
  SiteSettingsDetail,
  UpdateSettingsInput,
} from '@fo/shared/schemas/settings';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  asAnon,
  asEditor,
  asAdmin,
  asAdminWithout2FA,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia, testDeps } from '../helpers/db';
import { updateSettings } from '../../src/modules/settings/service';

const path = '/api/admin/settings';
const deps = testDeps();
const anon = asAnon();
let editor: AuthFixture;
let admin: AuthFixture;
let without2FA: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
const json = (body: unknown): RequestInit => ({
  method: 'PUT',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
const emptyDoc = { type: 'doc' as const, content: [] };

async function read(): Promise<SiteSettingsDetail> {
  const response = await admin.request(path);
  expect(response.status).toBe(200);
  return (await response.json()) as SiteSettingsDetail;
}
function input(row: SiteSettingsDetail): UpdateSettingsInput {
  return {
    siteName: row.siteName,
    tagline: row.tagline,
    hero: {
      title: row.hero.title,
      subtitle: row.hero.subtitle,
      mediaId: row.hero.mediaId,
      ctaLabel: row.hero.ctaLabel,
      ctaUrl: row.hero.ctaUrl,
    },
    about: {
      title: row.about.title,
      contentJson: row.about.contentJson,
      mediaId: row.about.mediaId,
    },
    contact: row.contact,
    privacy: { contentJson: row.privacy.contentJson },
    seo: {
      title: row.seo.title,
      description: row.seo.description,
      ogMediaId: row.seo.ogMediaId,
    },
    updatedAt: row.updatedAt,
  };
}
async function write(body: unknown): Promise<SiteSettingsDetail> {
  const response = await admin.request(path, json(body));
  expect(response.status).toBe(200);
  return (await response.json()) as SiteSettingsDetail;
}
async function expectCode(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toMatchObject({ error: { code } });
}
function entries() {
  return deps.db
    .select()
    .from(auditLog)
    .where(
      and(eq(auditLog.entityType, 'site_settings'), eq(auditLog.entityId, '1')),
    );
}

beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
  without2FA = await asAdminWithout2FA();
}, 120_000);
afterAll(() => mock.mockRestore());

describe('settings CA-16', () => {
  it('reads the seeded singleton as grouped editable content with UTC dates', async () => {
    const row = await read();
    expect(row).toMatchObject({
      id: 1,
      siteName: 'Fuerza Obradorista',
      tagline: '',
      hero: {
        title: '',
        subtitle: '',
        mediaId: null,
        media: null,
        ctaLabel: null,
        ctaUrl: null,
      },
      about: {
        title: 'Quiénes somos',
        contentJson: emptyDoc,
        contentHtml: '',
        mediaId: null,
        media: null,
      },
      contact: { email: null, phone: null, address: null, mapUrl: null },
      privacy: { contentJson: emptyDoc, contentHtml: '' },
      seo: {
        title: 'Fuerza Obradorista',
        description: '',
        ogMediaId: null,
        ogMedia: null,
      },
      updatedBy: null,
    });
    expect(isoDateSchema.safeParse(row.updatedAt).success).toBe(true);
    expect(await entries()).toEqual([]);
  });

  for (const role of [
    'anonymous',
    'editor',
    'admin',
    'adminWithout2FA',
  ] as const) {
    it(`permissions ${role}: GET and PUT`, async () => {
      const actor = {
        anonymous: anon,
        editor,
        admin,
        adminWithout2FA: without2FA,
      }[role];
      const body = input(await read());
      const before = (await entries()).length;
      for (const init of [undefined, json(body)]) {
        const response = await actor.request(path, init);
        if (role === 'admin') expect(response.status).toBe(200);
        else
          await expectCode(
            response,
            role === 'anonymous' ? 401 : 403,
            role === 'anonymous'
              ? 'UNAUTHENTICATED'
              : role === 'editor'
                ? 'FORBIDDEN'
                : 'TWO_FACTOR_REQUIRED',
          );
      }
      expect((await entries()).length).toBe(
        before + (role === 'admin' ? 1 : 0),
      );
    });
  }

  it('updates every editable field, resolves MediaItem DTOs, renders both contents and audits once', async () => {
    const hero = await insertMedia({ altText: 'Portada' });
    const about = await insertMedia({ altText: 'Comunidad & reunión' });
    const og = await insertMedia({ altText: 'Compartir' });
    const row = await read();
    const body: UpdateSettingsInput = {
      siteName: 'Organización',
      tagline: 'Participa con tu comunidad',
      hero: {
        title: 'Bienvenidas y bienvenidos',
        subtitle: 'Nos organizamos',
        mediaId: hero.id,
        ctaLabel: 'Conócenos',
        ctaUrl: '/quienes-somos',
      },
      about: {
        title: 'Nuestra historia',
        mediaId: about.id,
        contentJson: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: '<script>alert(1)</script> & comunidad' },
              ],
            },
            {
              type: 'image',
              attrs: { mediaId: about.id, caption: '<Encuentro>' },
            },
          ],
        },
      },
      contact: {
        email: 'contacto@example.test',
        phone: '+52 55 1234 5678',
        address: 'Ciudad de México',
        mapUrl: 'https://maps.example.test/ubicacion',
      },
      privacy: {
        contentJson: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Tus datos <protegidos>' }],
            },
            { type: 'image', attrs: { mediaId: og.id } },
            {
              type: 'embed',
              attrs: {
                provider: 'youtube',
                id: 'dQw4w9WgXcQ',
                url: 'https://youtu.be/dQw4w9WgXcQ',
              },
            },
          ],
        },
      },
      seo: {
        title: 'Fuerza',
        description: 'Organización y comunidad',
        ogMediaId: og.id,
      },
      updatedAt: row.updatedAt,
    };
    const before = (await entries()).length;
    const saved = await write(body);
    expect(input(saved)).toEqual({ ...body, updatedAt: saved.updatedAt });
    expect(saved.updatedAt > row.updatedAt).toBe(true);
    expect(saved.updatedBy).toBe(admin.user!.id);
    for (const [item, id] of [
      [saved.hero.media, hero.id],
      [saved.about.media, about.id],
      [saved.seo.ogMedia, og.id],
    ] as const) {
      expect(item).toMatchObject({
        id,
        width: 100,
        height: 80,
        mimeType: 'image/webp',
        sizeBytes: 12,
      });
      expect(item!.url).toContain(item!.r2Key);
      expect(item!.thumbUrl).toContain(item!.thumbR2Key);
      expect(isoDateSchema.safeParse(item!.createdAt).success).toBe(true);
      expect(isoDateSchema.safeParse(item!.updatedAt).success).toBe(true);
    }
    expect(saved.about.contentHtml).toContain(
      '&lt;script&gt;alert(1)&lt;/script&gt; &amp; comunidad',
    );
    expect(saved.about.contentHtml).toContain('Comunidad &amp; reunión');
    expect(saved.about.contentHtml).toContain('&lt;Encuentro&gt;');
    expect(saved.privacy.contentHtml).toContain('Tus datos &lt;protegidos&gt;');
    expect(saved.privacy.contentHtml).toContain('embed-facade');
    expect(saved.privacy.contentHtml).toContain(og.r2Key);
    expect(saved.about.contentHtml + saved.privacy.contentHtml).not.toMatch(
      /<script|<iframe|onerror=/,
    );
    const [stored] = await deps.db.select().from(siteSettings);
    expect(stored!.aboutContentJson).toBe(
      JSON.stringify(body.about.contentJson),
    );
    expect(stored!.privacyContentJson).toBe(
      JSON.stringify(body.privacy.contentJson),
    );
    expect(stored!.aboutContentJson).toContain(`"mediaId":"${about.id}"`);
    expect(stored!.aboutContentHtml).toBe(saved.about.contentHtml);
    expect(stored!.privacyContentHtml).toBe(saved.privacy.contentHtml);
    const audit = await entries();
    expect(audit).toHaveLength(before + 1);
    expect(
      audit.every(
        (item) =>
          item.action === 'update' &&
          item.userId === admin.user!.id &&
          item.userEmail === admin.email,
      ),
    ).toBe(true);
    expect(await read()).toEqual(saved);
  });

  it('accepts HTTPS and local CTA paths and rejects unsafe URLs without changes', async () => {
    let body = input(await read());
    for (const ctaUrl of [
      'https://example.test/participa?q=1#registro',
      '/',
      '/notas?categoria=1#lista',
    ]) {
      const saved = await write({ ...body, hero: { ...body.hero, ctaUrl } });
      expect(saved.hero.ctaUrl).toBe(ctaUrl);
      body = input(saved);
    }
    const before = await read();
    const auditCount = (await entries()).length;
    for (const ctaUrl of [
      'http://example.test',
      '//example.test',
      'javascript:alert(1)',
      'mailto:a@example.test',
      'notas',
      '/\\example.test',
      '/\n/evil',
      ' https://example.test',
      'https://',
      'https://user:pass@example.test',
      '/ ruta',
    ]) {
      await expectCode(
        await admin.request(
          path,
          json({ ...body, hero: { ...body.hero, ctaUrl } }),
        ),
        400,
        'VALIDATION_ERROR',
      );
    }
    expect(await read()).toEqual(before);
    expect(await entries()).toHaveLength(auditCount);
  });

  it('validates all settings fields, rejects client HTML and unknown or missing fields', async () => {
    const body = input(await read());
    const bad: unknown[] = [
      {},
      { ...body, siteName: '' },
      { ...body, siteName: 'x'.repeat(301) },
      { ...body, tagline: 123 },
      { ...body, tagline: 'x'.repeat(2001) },
      { ...body, hero: { ...body.hero, title: false } },
      { ...body, hero: { ...body.hero, subtitle: null } },
      { ...body, hero: { ...body.hero, ctaLabel: 1 } },
      { ...body, about: { ...body.about, title: null } },
      { ...body, contact: { ...body.contact, email: 'bad' } },
      { ...body, contact: { ...body.contact, phone: 55 } },
      { ...body, contact: { ...body.contact, address: [] } },
      { ...body, contact: { ...body.contact, mapUrl: 'javascript:alert(1)' } },
      { ...body, contact: { ...body.contact, mapUrl: '//maps.example.test' } },
      { ...body, seo: { ...body.seo, title: 1 } },
      { ...body, seo: { ...body.seo, description: null } },
      { ...body, updatedAt: 'ayer' },
      { ...body, updatedAt: undefined },
      { ...body, updatedBy: editor.user!.id },
      { ...body, id: 2 },
      { ...body, about: { ...body.about, contentHtml: '<b>cliente</b>' } },
      { ...body, privacy: { ...body.privacy, contentHtml: '<b>cliente</b>' } },
    ];
    for (const group of ['hero', 'about', 'contact', 'privacy', 'seo'] as const)
      bad.push({ ...body, [group]: undefined });
    for (const group of ['about', 'privacy'] as const) {
      for (const contentJson of [
        '<p>HTML</p>',
        {},
        { type: 'doc', content: [{ type: 'script' }] },
        {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'XSS',
                  marks: [
                    { type: 'link', attrs: { href: 'javascript:alert(1)' } },
                  ],
                },
              ],
            },
          ],
        },
      ])
        bad.push({ ...body, [group]: { ...body[group], contentJson } });
    }
    for (const group of ['hero', 'about', 'seo'] as const)
      bad.push({
        ...body,
        [group]: {
          ...body[group],
          [group === 'seo' ? 'ogMediaId' : 'mediaId']: 'invalid',
        },
      });
    const auditCount = (await entries()).length;
    for (const value of bad)
      await expectCode(
        await admin.request(path, json(value)),
        400,
        'VALIDATION_ERROR',
      );
    await expectCode(
      await admin.request(path, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: '{',
      }),
      400,
      'VALIDATION_ERROR',
    );
    for (const init of [undefined, json(body)])
      await expectCode(
        await admin.request(`${path}?unknown=yes`, init),
        400,
        'VALIDATION_ERROR',
      );
    expect(input(await read())).toEqual(body);
    expect(await entries()).toHaveLength(auditCount);
  });

  it('requires every referenced media, including images in either document', async () => {
    const body = input(await read());
    const missing = uuidv7();
    const imageDoc = {
      type: 'doc',
      content: [{ type: 'image', attrs: { mediaId: missing } }],
    };
    const bad = [
      { ...body, hero: { ...body.hero, mediaId: missing } },
      { ...body, about: { ...body.about, mediaId: missing } },
      { ...body, seo: { ...body.seo, ogMediaId: missing } },
      { ...body, about: { ...body.about, contentJson: imageDoc } },
      { ...body, privacy: { contentJson: imageDoc } },
    ];
    const auditCount = (await entries()).length;
    for (const value of bad) {
      const response = await admin.request(path, json(value));
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: { code: 'VALIDATION_ERROR', details: { mediaIds: [missing] } },
      });
    }
    expect(input(await read())).toEqual(body);
    expect(await entries()).toHaveLength(auditCount);
  });

  it('rejects a stale token and admits exactly one concurrent writer even with a fixed clock', async () => {
    const body = input(await read());
    const auditCount = (await entries()).length;
    const fixed = testDeps({ now: () => new Date(body.updatedAt) });
    const results = await Promise.allSettled(
      ['A', 'B'].map((name) =>
        updateSettings(fixed, admin.user!, { ...body, siteName: name }),
      ),
    );
    expect(
      results.filter((result) => result.status === 'fulfilled'),
    ).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected');
    expect(rejected?.status === 'rejected' && rejected.reason).toMatchObject({
      code: 'EDIT_CONFLICT',
    });
    const saved = await read();
    expect(new Date(saved.updatedAt).getTime()).toBe(
      new Date(body.updatedAt).getTime() + 1,
    );
    await expectCode(
      await admin.request(path, json(body)),
      409,
      'EDIT_CONFLICT',
    );
    expect(await read()).toEqual(saved);
    expect(await entries()).toHaveLength(auditCount + 1);
  });

  it('clears optional fields and rich content on a complete replacement', async () => {
    const body = input(await read());
    const cleared = await write({
      ...body,
      hero: {
        title: '',
        subtitle: '',
        mediaId: null,
        ctaLabel: null,
        ctaUrl: null,
      },
      about: { title: '', contentJson: emptyDoc, mediaId: null },
      contact: { email: null, phone: null, address: null, mapUrl: null },
      privacy: { contentJson: emptyDoc },
      seo: { title: '', description: '', ogMediaId: null },
    });
    expect(cleared).toMatchObject({
      hero: { media: null, mediaId: null, ctaUrl: null },
      about: {
        media: null,
        mediaId: null,
        contentJson: emptyDoc,
        contentHtml: '',
      },
      contact: { email: null, phone: null, address: null, mapUrl: null },
      privacy: { contentJson: emptyDoc, contentHtml: '' },
      seo: { ogMedia: null, ogMediaId: null },
    });
    expect(await deps.db.select().from(siteSettings)).toHaveLength(1);
  });

  it('returns NOT_FOUND when the singleton is absent without creating it implicitly', async () => {
    const body = input(await read());
    const [stored] = await deps.db.select().from(siteSettings);
    const auditCount = (await entries()).length;
    await deps.db.delete(siteSettings).where(eq(siteSettings.id, 1));
    try {
      await expectCode(await admin.request(path), 404, 'NOT_FOUND');
      await expectCode(await admin.request(path, json(body)), 404, 'NOT_FOUND');
      expect(await deps.db.select().from(siteSettings)).toEqual([]);
      expect(await entries()).toHaveLength(auditCount);
    } finally {
      await deps.db.insert(siteSettings).values(stored!);
    }
  });
});
