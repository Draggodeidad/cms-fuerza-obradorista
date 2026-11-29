import * as content from '../../src/content/render';
import { getSiteSettings } from '../../src/modules/settings/public-service';
import { album, albumPhoto, auditLog, media, post, siteSettings } from '@fo/db';
import type { MediaPatchResult } from '@fo/shared/schemas/media';
import { uuidv7 } from '@fo/shared/ids';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import * as repository from '../../src/modules/media/repository';
import { patchMedia } from '../../src/modules/media/service';
import { getPostBySlug } from '../../src/modules/posts/public-service';
import {
  asEditor,
  asAdmin,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { insertMedia } from '../helpers/db';
import { deps, json, imageDoc, seedPost, snapshot } from './helpers';

let editor: AuthFixture;
let admin: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  mock = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
});
afterAll(() => mock.mockRestore());
it('reports each published body and both settings documents, excluding other media uses and preserving HTML until the button', async () => {
  const image = await insertMedia({ altText: 'Original' });
  const first = await seedPost(imageDoc(image.id));
  const second = await seedPost(imageDoc(image.id));
  await seedPost(imageDoc(image.id), 'draft');
  await seedPost(imageDoc(image.id), 'archived');
  const cover = await seedPost({ type: 'doc', content: [] });
  await deps.db
    .update(post)
    .set({ coverMediaId: image.id })
    .where(eq(post.id, cover.id));
  const albumId = uuidv7();
  await deps.db.insert(album).values({
    id: albumId,
    slug: albumId,
    title: 'Álbum',
    coverMediaId: image.id,
  });
  await deps.db
    .insert(albumPhoto)
    .values({ albumId, mediaId: image.id, sortOrder: 0 });
  await deps.db
    .update(siteSettings)
    .set({
      aboutTitle: 'La comunidad',
      aboutContentJson: JSON.stringify(imageDoc(image.id)),
      privacyContentJson: JSON.stringify(imageDoc(image.id)),
      aboutContentHtml: 'About viejo',
      privacyContentHtml: 'Privacy viejo',
      heroMediaId: image.id,
      aboutMediaId: image.id,
      defaultOgMediaId: image.id,
    })
    .where(eq(siteSettings.id, 1));
  const before = await snapshot();
  const response = await editor.request(
    `/api/admin/media/${image.id}`,
    json({ altText: 'Nuevo & alt' }, 'PATCH'),
  );
  expect(response.status).toBe(200);
  const result = (await response.json()) as MediaPatchResult;
  expect(result).toMatchObject({
    id: image.id,
    altText: 'Nuevo & alt',
    r2Key: image.r2Key,
  });
  expect(result.staleContent).toEqual([
    ...[first, second]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((row) => ({ type: 'post_content', id: row.id, title: row.title })),
    { type: 'settings_about_content', id: '1', title: 'La comunidad' },
    { type: 'settings_privacy_content', id: '1', title: 'Aviso de privacidad' },
  ]);
  const after = await snapshot();
  expect(after.posts).toEqual(before.posts);
  expect(after.settings).toEqual(before.settings);
  const render = vi.spyOn(content, 'renderContent');
  try {
    const publicRead = await getPostBySlug(deps, first.slug);
    if (publicRead?.kind === 'post')
      expect(publicRead.post.contentHtml).toBe(first.contentHtml);
    else throw new Error('Expected published post');
    expect((await getSiteSettings(deps)).privacyContentHtml).toBe(
      'Privacy viejo',
    );
    expect(render).not.toHaveBeenCalled();
    const postsResponse = await editor.request(
      '/api/admin/posts/rerender',
      json({ ids: [first.id, second.id] }),
    );
    expect(postsResponse.status).toBe(200);
    const settingsResponse = await admin.request(
      '/api/admin/settings/rerender',
      json({}),
    );
    expect(settingsResponse.status).toBe(200);
    const renderCount = render.mock.calls.length;
    expect(renderCount).toBe(4);
    const newPublic = await getPostBySlug(deps, first.slug);
    if (newPublic?.kind === 'post')
      expect(newPublic.post.contentHtml).toContain('Nuevo &amp; alt');
    else throw new Error('Expected published post');
    expect((await getSiteSettings(deps)).privacyContentHtml).toContain(
      'Nuevo &amp; alt',
    );
    expect(render).toHaveBeenCalledTimes(renderCount);
  } finally {
    render.mockRestore();
  }
});
it('always returns [] for credit only, identical alt, unused media and cover-only uses, querying only when alt actually changed', async () => {
  const image = await insertMedia({ altText: 'Igual' });
  await seedPost(imageDoc(image.id));
  const spy = vi.spyOn(repository, 'staleContentForMedia');
  try {
    for (const patch of [{ credit: 'Crédito' }, { altText: 'Igual' }]) {
      const result = await patchMedia(deps, editor.user!, image.id, patch);
      expect(result.staleContent).toEqual([]);
    }
    expect(spy).not.toHaveBeenCalled();
    const unused = await insertMedia();
    expect(
      (await patchMedia(deps, editor.user!, unused.id, { altText: 'Nuevo' }))
        .staleContent,
    ).toEqual([]);
    const cover = await insertMedia();
    const row = await seedPost({ type: 'doc', content: [] });
    await deps.db
      .update(post)
      .set({ coverMediaId: cover.id })
      .where(eq(post.id, row.id));
    expect(
      (await patchMedia(deps, editor.user!, cover.id, { altText: 'Portada' }))
        .staleContent,
    ).toEqual([]);
    expect(spy).toHaveBeenCalledTimes(2);
  } finally {
    spy.mockRestore();
  }
});
it('uses a complete, case-sensitive canonical mediaId match without LIKE wildcard or prefix matches', async () => {
  const image = await insertMedia();
  // Direct fixtures model legacy or foreign JSON without invoking the validator.
  const row = await seedPost({ type: 'doc', content: [] });
  for (const contentJson of [
    `{"mediaId":"${image.id}suffix"}`,
    `{"mediaId":"${image.id.toUpperCase()}"}`,
    `{"other":"${image.id}"}`,
    `{"mediaId": "${image.id}"}`,
  ]) {
    await deps.db.update(post).set({ contentJson }).where(eq(post.id, row.id));
    expect(await repository.staleContentForMedia(deps, image.id)).toEqual([]);
  }
  await deps.db
    .update(post)
    .set({ contentJson: '{"mediaId":"prefix_anything"}' })
    .where(eq(post.id, row.id));
  expect(await repository.staleContentForMedia(deps, '%')).toEqual([]);
  expect(await repository.staleContentForMedia(deps, 'prefix_')).toEqual([]);
});
it('does not query stale content or audit a media CAS loser', async () => {
  const image = await insertMedia({ altText: 'Viejo' });
  const original = repository.update;
  const update = vi
    .spyOn(repository, 'update')
    .mockImplementation((deps, id, _version, patch) =>
      original(deps, id, new Date(0), patch),
    );
  const stale = vi.spyOn(repository, 'staleContentForMedia');
  const before = await snapshot();
  try {
    await expect(
      patchMedia(deps, editor.user!, image.id, { altText: 'Nuevo' }),
    ).rejects.toMatchObject({ code: 'EDIT_CONFLICT' });
    expect(stale).not.toHaveBeenCalled();
    expect(await snapshot()).toEqual(before);
  } finally {
    update.mockRestore();
    stale.mockRestore();
  }
});
it('compares alt with the version actually replaced, including when an earlier caller read is obsolete', async () => {
  const image = await insertMedia({ altText: 'Primero' });
  await seedPost(imageDoc(image.id));
  await deps.db
    .update(media)
    .set({ altText: 'Segundo', updatedAt: new Date(4_000_000_000_000) })
    .where(eq(media.id, image.id));
  const before = await deps.db.select().from(auditLog);
  const result = await patchMedia(deps, editor.user!, image.id, {
    altText: 'Segundo',
  });
  expect(result.staleContent).toEqual([]);
  expect((await deps.db.select().from(auditLog)).length).toBe(
    before.length + 1,
  );
});
